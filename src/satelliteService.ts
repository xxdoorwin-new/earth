import * as satellite from 'satellite.js';

export type SatelliteGroup = 'beidou' | 'weather' | 'gps' | 'starlink';

export interface TrackedSatellite {
  name: string;
  group: SatelliteGroup;
  satrec: satellite.SatRec;
  lat: number;
  lon: number;
  altitudeKm: number;
  valid: boolean;
}

interface StoredGroupTLE {
  fetchedAt: number;
  items: Array<{ name: string; line1: string; line2: string }>;
}

const SAT_CACHE_TTL_MS = 6 * 3600 * 1000; // 6 hours

function parseTLEText(text: string, maxItems?: number): Array<{ name: string; line1: string; line2: string }> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const raw: Array<{ name: string; line1: string; line2: string }> = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].startsWith('1 ') && lines[i + 1].startsWith('2 ')) {
      const name = i > 0 && !lines[i - 1].startsWith('1 ') && !lines[i - 1].startsWith('2 ')
        ? lines[i - 1]
        : `SAT-${lines[i].slice(2, 7).trim()}`;
      raw.push({ name, line1: lines[i], line2: lines[i + 1] });
      i++;
    }
  }

  if (maxItems && raw.length > maxItems) {
    const step = raw.length / maxItems;
    const sampled: Array<{ name: string; line1: string; line2: string }> = [];
    for (let i = 0; i < maxItems; i++) {
      sampled.push(raw[Math.floor(i * step)]);
    }
    return sampled;
  }
  return raw;
}

async function fetchGroupTLE(
  celestrakGroup: string,
  cacheKey: string,
  maxItems?: number
): Promise<Array<{ name: string; line1: string; line2: string }>> {
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredGroupTLE;
      if (Date.now() - parsed.fetchedAt < SAT_CACHE_TTL_MS && Array.isArray(parsed.items)) {
        return parsed.items;
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const resp = await fetch(
      `https://celestrak.org/NORAD/elements/gp.php?GROUP=${celestrakGroup}&FORMAT=TLE`,
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const text = await resp.text();
      const items = parseTLEText(text, maxItems);
      if (items.length > 0) {
        try {
          const payload: StoredGroupTLE = { fetchedAt: Date.now(), items };
          localStorage.setItem(cacheKey, JSON.stringify(payload));
        } catch {
          // Ignore quota errors
        }
        return items;
      }
    }
  } catch {
    // Network failure
  }

  return [];
}

function buildTrackedList(
  items: Array<{ name: string; line1: string; line2: string }>,
  group: SatelliteGroup
): TrackedSatellite[] {
  const out: TrackedSatellite[] = [];
  for (const item of items) {
    try {
      const satrec = satellite.twoline2satrec(item.line1, item.line2);
      out.push({
        name: item.name,
        group,
        satrec,
        lat: 0,
        lon: 0,
        altitudeKm: 500,
        valid: false
      });
    } catch {
      // Skip malformed TLE
    }
  }
  return out;
}

/**
 * Loads core fast constellations (BeiDou, Weather, GPS) immediately (<1s),
 * then invokes onUpdate again once the sampled Starlink batch finishes loading.
 */
export async function loadSatelliteConstellations(
  onUpdate: (satellites: TrackedSatellite[]) => void
): Promise<TrackedSatellite[]> {
  const [beidouItems, weatherItems, gpsItems] = await Promise.all([
    fetchGroupTLE('beidou', 'earth_sat_beidou_v1'),
    fetchGroupTLE('weather', 'earth_sat_weather_v1'),
    fetchGroupTLE('gps-ops', 'earth_sat_gps_v1')
  ]);

  const core: TrackedSatellite[] = [
    ...buildTrackedList(beidouItems, 'beidou'),
    ...buildTrackedList(weatherItems, 'weather'),
    ...buildTrackedList(gpsItems, 'gps')
  ];

  propagateSatellites(core, new Date());
  onUpdate(core);

  // Load a rich 600-satellite real-time SpaceX Starlink mesh asynchronously so core sats appear instantaneously
  const starlinkItems = await fetchGroupTLE('starlink', 'earth_sat_starlink_v2', 600);
  if (starlinkItems.length > 0) {
    const all = [...core, ...buildTrackedList(starlinkItems, 'starlink')];
    propagateSatellites(all, new Date());
    onUpdate(all);
    return all;
  }

  return core;
}

/**
 * Propagates all loaded satellites to exact real-time SGP4 geodetic coordinates.
 */
export function propagateSatellites(list: TrackedSatellite[], now: Date): void {
  if (list.length === 0) return;
  const gmst = satellite.gstime(now);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    try {
      const pv = satellite.propagate(s.satrec, now);
      if (!pv || !pv.position || typeof pv.position === 'boolean') {
        s.valid = false;
        continue;
      }
      const geo = satellite.eciToGeodetic(pv.position, gmst);
      const lat = satellite.degreesLat(geo.latitude);
      const lon = satellite.degreesLong(geo.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lon) || Number.isNaN(geo.height)) {
        s.valid = false;
        continue;
      }
      s.lat = lat;
      s.lon = lon;
      s.altitudeKm = Math.max(200, geo.height);
      s.valid = true;
    } catch {
      s.valid = false;
    }
  }
}

/**
 * Maps real orbital altitude (300km LEO -> 20,000km MEO -> 35,786km GEO)
 * into a visually pleasing compressed 3D orbital shell radius (1.07R .. 1.42R).
 */
export function altitudeKmToGlobeRadius(altKm: number, earthRadius = 1.0): number {
  const clamped = Math.max(250, Math.min(42000, altKm));
  const norm = Math.log10(clamped / 250) / Math.log10(42000 / 250); // 0..1
  return earthRadius * (1.07 + norm * 0.35);
}
