export interface FlightAircraft {
  icao24: string;
  callsign: string;
  country: string;
  lat: number;
  lon: number;
  altitudeM: number;
  velocityMs: number;
  headingDeg: number; // 0=North, 90=East, 180=South, 270=West
}

export interface FlightSnapshot {
  aircraft: FlightAircraft[];
  updatedAt: number;
  source: 'opensky' | 'adsb-lol' | 'cache';
}

export interface FlightRouteInfo {
  callsign: string;
  callsignIata: string;
  airlineName: string;
  originIata: string;
  originCity: string;
  originName: string;
  originCountry: string;
  destIata: string;
  destCity: string;
  destName: string;
  destCountry: string;
  found: boolean;
}

const FLIGHT_CACHE_KEY = 'earth_wallpaper_flights_v1';
const FLIGHT_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_AIRCRAFT = 4500;

const ROUTE_CACHE = new Map<string, FlightRouteInfo>();
const ROUTE_INFLIGHT = new Map<string, Promise<FlightRouteInfo>>();

/**
 * Queries real-time origin & destination airport info for a commercial callsign via ADSBDB (CORS *).
 * Results are cached in memory so repeated hovers are instant.
 */
export async function fetchFlightRoute(callsign: string): Promise<FlightRouteInfo> {
  const clean = callsign.trim().toUpperCase();
  const empty: FlightRouteInfo = {
    callsign: clean,
    callsignIata: '',
    airlineName: '',
    originIata: '',
    originCity: '',
    originName: '',
    originCountry: '',
    destIata: '',
    destCity: '',
    destName: '',
    destCountry: '',
    found: false
  };
  if (!clean || clean.length < 3) return empty;

  const cached = ROUTE_CACHE.get(clean);
  if (cached) return cached;

  const pending = ROUTE_INFLIGHT.get(clean);
  if (pending) return pending;

  const req = (async () => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const resp = await fetch(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(clean)}`, {
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (resp.ok) {
        const json = (await resp.json()) as {
          response?: {
            flightroute?: {
              callsign?: string;
              callsign_iata?: string;
              airline?: { name?: string };
              origin?: { iata_code?: string; icao_code?: string; municipality?: string; name?: string; country_iso_name?: string };
              destination?: { iata_code?: string; icao_code?: string; municipality?: string; name?: string; country_iso_name?: string };
            };
          };
        };
        const fr = json.response?.flightroute;
        if (fr && fr.origin && fr.destination) {
          const info: FlightRouteInfo = {
            callsign: clean,
            callsignIata: fr.callsign_iata || '',
            airlineName: fr.airline?.name || '',
            originIata: fr.origin.iata_code || fr.origin.icao_code || '',
            originCity: fr.origin.municipality || '',
            originName: fr.origin.name || '',
            originCountry: fr.origin.country_iso_name || '',
            destIata: fr.destination.iata_code || fr.destination.icao_code || '',
            destCity: fr.destination.municipality || '',
            destName: fr.destination.name || '',
            destCountry: fr.destination.country_iso_name || '',
            found: true
          };
          ROUTE_CACHE.set(clean, info);
          return info;
        }
      }
    } catch {
      // Ignore network errors
    } finally {
      ROUTE_INFLIGHT.delete(clean);
    }
    ROUTE_CACHE.set(clean, empty);
    return empty;
  })();

  ROUTE_INFLIGHT.set(clean, req);
  return req;
}

export function getCachedFlightRoute(callsign: string): FlightRouteInfo | undefined {
  return ROUTE_CACHE.get(callsign.trim().toUpperCase());
}

function loadCachedFlights(): FlightSnapshot | null {
  try {
    const raw = localStorage.getItem(FLIGHT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FlightSnapshot;
    if (Date.now() - parsed.updatedAt < FLIGHT_CACHE_TTL_MS && Array.isArray(parsed.aircraft)) {
      return { ...parsed, source: 'cache' };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveCachedFlights(snapshot: FlightSnapshot): void {
  try {
    localStorage.setItem(FLIGHT_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Fetches live global airborne commercial aircraft from OpenSky Network (primary)
 * with fallback to ADSB.lol (major global hubs) and local cache.
 */
export async function fetchLiveFlights(): Promise<FlightSnapshot> {
  // Primary: OpenSky Network global real-time ADS-B state vectors
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    const resp = await fetch('https://opensky-network.org/api/states/all', {
      signal: ctrl.signal
    });
    clearTimeout(timer);

    if (resp.ok) {
      const json = (await resp.json()) as { states?: unknown[][] };
      const states = json.states ?? [];
      const airborne: FlightAircraft[] = [];

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        const icao24 = String(s[0] ?? '').trim();
        const callsign = String(s[1] ?? '').trim();
        const country = String(s[2] ?? '').trim();
        const lon = typeof s[5] === 'number' ? s[5] : NaN;
        const lat = typeof s[6] === 'number' ? s[6] : NaN;
        const baroAlt = typeof s[7] === 'number' ? s[7] : typeof s[13] === 'number' ? s[13] : 0;
        const onGround = Boolean(s[8]);
        const velocity = typeof s[9] === 'number' ? s[9] : 0;
        const heading = typeof s[10] === 'number' ? s[10] : 0;

        // Filter to airborne commercial-speed flights with valid coordinates
        if (onGround || Number.isNaN(lat) || Number.isNaN(lon)) continue;
        if (baroAlt < 1200 || velocity < 95) continue;
        if (!callsign) continue;

        airborne.push({
          icao24,
          callsign,
          country,
          lat,
          lon,
          altitudeM: baroAlt,
          velocityMs: velocity,
          headingDeg: heading
        });
      }

      if (airborne.length > 0) {
        // Uniformly subsample if > MAX_AIRCRAFT so global density stays crisp & lightweight
        let selected = airborne;
        if (airborne.length > MAX_AIRCRAFT) {
          const step = airborne.length / MAX_AIRCRAFT;
          selected = [];
          for (let i = 0; i < MAX_AIRCRAFT; i++) {
            selected.push(airborne[Math.floor(i * step)]);
          }
        }
        const snap: FlightSnapshot = {
          aircraft: selected,
          updatedAt: Date.now(),
          source: 'opensky'
        };
        saveCachedFlights(snap);
        return snap;
      }
    }
  } catch {
    // Fall through to backup source
  }

  // Backup: ADSB.lol regional aviation hubs (East Asia, Europe, North America)
  try {
    const hubs: Array<[number, number]> = [
      [35, 116], // East China
      [23, 114], // South China / HK
      [36, 139], // Japan
      [50, 8],   // Central Europe
      [40, -74]  // US East Coast
    ];
    const results = await Promise.all(
      hubs.map(async ([lat, lon]) => {
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 8000);
          const resp = await fetch(`https://api.adsb.lol/v2/point/${lat}/${lon}/250`, {
            signal: ctrl.signal
          });
          clearTimeout(timer);
          if (!resp.ok) return [];
          const data = (await resp.json()) as {
            ac?: Array<{
              hex?: string;
              flight?: string;
              lat?: number;
              lon?: number;
              alt_baro?: number | string;
              gs?: number;
              track?: number;
            }>;
          };
          return data.ac ?? [];
        } catch {
          return [];
        }
      })
    );

    const seen = new Set<string>();
    const aircraft: FlightAircraft[] = [];
    for (const list of results) {
      for (const item of list) {
        if (!item.hex || seen.has(item.hex)) continue;
        if (typeof item.lat !== 'number' || typeof item.lon !== 'number') continue;
        const altFt = typeof item.alt_baro === 'number' ? item.alt_baro : 0;
        const gsKnots = typeof item.gs === 'number' ? item.gs : 0;
        const callsign = (item.flight ?? '').trim();
        if (altFt < 4000 || gsKnots < 180 || !callsign) continue;

        seen.add(item.hex);
        aircraft.push({
          icao24: item.hex,
          callsign,
          country: '',
          lat: item.lat,
          lon: item.lon,
          altitudeM: altFt * 0.3048,
          velocityMs: gsKnots * 0.514444,
          headingDeg: typeof item.track === 'number' ? item.track : 0
        });
      }
    }

    if (aircraft.length > 0) {
      const snap: FlightSnapshot = {
        aircraft: aircraft.slice(0, MAX_AIRCRAFT),
        updatedAt: Date.now(),
        source: 'adsb-lol'
      };
      saveCachedFlights(snap);
      return snap;
    }
  } catch {
    // Fall through to cache
  }

  return (
    loadCachedFlights() ?? {
      aircraft: [],
      updatedAt: Date.now(),
      source: 'cache'
    }
  );
}

/**
 * Smoothly advances each aircraft along its real heading & ground speed between API polls.
 */
export function advanceFlights(snapshot: FlightSnapshot, dtSec: number): void {
  if (dtSec <= 0 || dtSec > 10) return;
  const DEG2RAD = Math.PI / 180;
  const METERS_PER_DEG_LAT = 111320;

  for (let i = 0; i < snapshot.aircraft.length; i++) {
    const a = snapshot.aircraft[i];
    const distM = a.velocityMs * dtSec;
    const hdg = a.headingDeg * DEG2RAD;
    const dLat = (Math.cos(hdg) * distM) / METERS_PER_DEG_LAT;
    const cosLat = Math.max(0.2, Math.cos(a.lat * DEG2RAD));
    const dLon = (Math.sin(hdg) * distM) / (METERS_PER_DEG_LAT * cosLat);

    a.lat = Math.max(-84, Math.min(84, a.lat + dLat));
    a.lon += dLon;
    if (a.lon > 180) a.lon -= 360;
    else if (a.lon < -180) a.lon += 360;
  }
}
