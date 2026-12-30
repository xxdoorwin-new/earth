import { MAJOR_CITIES } from './geoData';

export interface EarthquakeEvent {
  id: string;
  lat: number;
  lon: number;
  mag: number;
  depthKm: number;
  place: string;
  timeMs: number;
}

export interface NaturalEvent {
  id: string;
  title: string;
  category: 'wildfires' | 'volcanoes' | 'severeStorms' | 'seaLakeIce' | 'other';
  lat: number;
  lon: number;
}

export interface CityAQI {
  name: string;
  lat: number;
  lon: number;
  tier: 1 | 2 | 3;
  aqi: number;
  pm25: number;
}

export interface SubseaCableFeature {
  name: string;
  color: string;
  lines: Array<Array<[number, number]>>; // each line is [lon, lat][]
}

export interface LandingPointFeature {
  name: string;
  lat: number;
  lon: number;
}

export interface SubseaNetworkData {
  cables: SubseaCableFeature[];
  landingPoints: LandingPointFeature[];
}

export interface OceanCurrentDef {
  name: string;
  type: 'warm' | 'cold';
  coords: Array<[number, number]>;
}

export interface RouteDef {
  name: string;
  kind: 'flyway' | 'shipping' | 'cable';
  coords: Array<[number, number]>;
}

// ================= 1. Global Tectonic Plate Boundaries =================
export const TECTONIC_PLATES: Array<Array<[number, number]>> = [
  // Western Pacific Ring of Fire (Kamchatka -> Japan -> Philippines -> Indonesia -> New Zealand)
  [
    [56, 163], [50, 156], [43, 147], [36, 142], [30, 140], [22, 122], [14, 126],
    [5, 127], [-4, 130], [-9, 120], [-8, 108], [0, 97], [10, 93]
  ],
  // Tonga-Kermadec to New Zealand
  [[-15, -173], [-24, -175], [-34, -179], [-42, 173], [-48, 166]],
  // Eastern Pacific Ring of Fire (Aleutians -> Alaska -> California -> Central America -> Andes)
  [
    [55, 166], [52, 178], [53, -166], [58, -150], [58, -138], [49, -129],
    [40, -125], [34, -118], [23, -108], [15, -94], [8, -83], [0, -81],
    [-12, -78], [-22, -71], [-35, -73], [-46, -76], [-55, -70]
  ],
  // Alpine-Himalayan Belt (Mediterranean -> Turkey -> Iran -> Himalayas -> Myanmar)
  [
    [36, -6], [38, 15], [37, 27], [39, 40], [34, 48], [28, 57], [29, 67],
    [34, 74], [30, 81], [28, 87], [28, 95], [22, 95], [14, 94]
  ],
  // Mid-Atlantic Ridge
  [
    [66, -18], [55, -35], [45, -28], [35, -36], [22, -45], [10, -41],
    [0, -25], [-15, -14], [-30, -13], [-45, -15], [-55, -5]
  ],
  // East African Rift & Red Sea
  [[30, 34], [20, 39], [12, 43], [8, 39], [0, 36], [-8, 34], [-18, 35]],
  // Indian Ocean Ridge
  [[12, 44], [12, 58], [4, 64], [-10, 67], [-25, 70], [-38, 78], [-48, 110], [-52, 140]]
];

// ================= 2. Major Global Ocean Surface Currents =================
export const OCEAN_CURRENTS: OceanCurrentDef[] = [
  // Warm Currents
  {
    name: '黑潮暖流',
    type: 'warm',
    coords: [[14, 125], [21, 122], [27, 126], [33, 134], [36, 142], [39, 155], [40, 172]]
  },
  {
    name: '北赤道暖流',
    type: 'warm',
    coords: [[13, -105], [14, -135], [14, -165], [14, 165], [14, 138]]
  },
  {
    name: '南赤道暖流',
    type: 'warm',
    coords: [[-8, -95], [-9, -130], [-10, -165], [-11, 165], [-14, 150]]
  },
  {
    name: '东澳大利亚暖流',
    type: 'warm',
    coords: [[-16, 150], [-24, 154], [-33, 153], [-40, 150]]
  },
  {
    name: '阿古拉斯暖流',
    type: 'warm',
    coords: [[-12, 45], [-20, 38], [-28, 33], [-35, 25], [-38, 19]]
  },
  {
    name: '墨西哥湾暖流',
    type: 'warm',
    coords: [[24, -82], [29, -79], [35, -74], [40, -64], [45, -45], [52, -25], [60, -5]]
  },
  {
    name: '巴西暖流',
    type: 'warm',
    coords: [[-8, -33], [-16, -37], [-25, -43], [-34, -50]]
  },
  {
    name: '北印度洋季风暖流',
    type: 'warm',
    coords: [[6, 52], [11, 62], [12, 73], [8, 84], [6, 95]]
  },
  // Cold Currents
  {
    name: '亲潮寒流',
    type: 'cold',
    coords: [[54, 162], [48, 155], [43, 148], [38, 144]]
  },
  {
    name: '加利福尼亚寒流',
    type: 'cold',
    coords: [[46, -128], [38, -125], [30, -120], [22, -114]]
  },
  {
    name: '秘鲁寒流',
    type: 'cold',
    coords: [[-45, -78], [-34, -74], [-22, -73], [-12, -79], [-4, -84]]
  },
  {
    name: '西澳大利亚寒流',
    type: 'cold',
    coords: [[-42, 108], [-33, 112], [-24, 110], [-16, 106]]
  },
  {
    name: '本格拉寒流',
    type: 'cold',
    coords: [[-35, 16], [-26, 13], [-16, 10], [-8, 8]]
  },
  {
    name: '加那利寒流',
    type: 'cold',
    coords: [[42, -12], [34, -14], [26, -17], [16, -20]]
  },
  {
    name: '拉布拉多寒流',
    type: 'cold',
    coords: [[62, -62], [54, -54], [46, -50], [41, -55]]
  },
  {
    name: '南极绕极寒流',
    type: 'cold',
    coords: [[-54, -65], [-52, -20], [-50, 25], [-51, 75], [-53, 125], [-55, 175]]
  }
];

// ================= 3. Bird Migration Flyways, Shipping & Subsea Cables =================
export const ECOLOGY_ROUTES: RouteDef[] = [
  // Major Global Bird Migration Flyways
  {
    name: '东亚-澳大利西亚候鸟通道',
    kind: 'flyway',
    coords: [[66, 162], [56, 140], [44, 126], [35, 121], [24, 116], [14, 109], [3, 105], [-8, 118], [-22, 134], [-36, 146]]
  },
  {
    name: '中亚候鸟迁徙通道',
    kind: 'flyway',
    coords: [[68, 88], [56, 82], [44, 78], [34, 76], [24, 76], [12, 78]]
  },
  {
    name: '东非-西亚候鸟通道',
    kind: 'flyway',
    coords: [[64, 48], [50, 42], [36, 36], [24, 35], [8, 37], [-12, 34], [-30, 26]]
  },
  {
    name: '东大西洋候鸟通道',
    kind: 'flyway',
    coords: [[68, 16], [56, 6], [44, -4], [32, -10], [18, -16], [6, -6]]
  },
  {
    name: '美洲太平洋候鸟通道',
    kind: 'flyway',
    coords: [[64, -152], [52, -128], [38, -122], [24, -108], [10, -84], [-10, -76], [-34, -71]]
  },
  // Major Global Maritime Shipping Lanes
  {
    name: '亚欧主干海运线 (马六甲-苏伊士)',
    kind: 'shipping',
    coords: [
      [31.2, 121.8], [22.3, 114.2], [11.0, 110.5], [1.3, 103.8], [6.0, 96.0],
      [6.5, 80.0], [12.5, 45.0], [29.9, 32.5], [35.5, 18.0], [36.0, -5.5], [50.5, -1.0], [51.9, 4.5]
    ]
  },
  {
    name: '跨太平洋海运主干线',
    kind: 'shipping',
    coords: [[31.2, 121.8], [35.5, 140.0], [42.0, 165.0], [43.0, -165.0], [38.0, -140.0], [33.8, -118.2]]
  },
  {
    name: '跨大西洋海运主干线',
    kind: 'shipping',
    coords: [[51.5, -1.0], [48.0, -15.0], [45.0, -35.0], [42.0, -55.0], [40.6, -74.0]]
  },
  {
    name: '好望角远洋航线',
    kind: 'shipping',
    coords: [[1.3, 103.8], [-10.0, 75.0], [-26.0, 45.0], [-34.5, 18.5], [-10.0, 0.0], [20.0, -18.0], [48.0, -8.0]]
  },
  // Major Intercontinental Subsea Fiber Optic Cable Backbones (fallback if GeoJSON unavailable)
  {
    name: '跨太平洋光缆骨干',
    kind: 'cable',
    coords: [[22.3, 114.2], [25.0, 121.6], [35.6, 139.8], [21.3, -157.8], [37.7, -122.4]]
  }
];

let cachedSubseaNetwork: SubseaNetworkData | null = null;

/**
 * Loads the complete TeleGeography global submarine fiber-optic cable network
 * (735 real subsea cables + 1,930 real landing station network nodes) from local bundled GeoJSON.
 */
export async function loadSubseaNetwork(): Promise<SubseaNetworkData> {
  if (cachedSubseaNetwork) return cachedSubseaNetwork;

  const [cablesResp, lpResp] = await Promise.all([
    fetch('./data/cables.json'),
    fetch('./data/landing-points.json')
  ]);

  const cables: SubseaCableFeature[] = [];
  if (cablesResp.ok) {
    const json = (await cablesResp.json()) as {
      features?: Array<{
        properties?: { name?: string; color?: string };
        geometry?: { type?: string; coordinates?: unknown };
      }>;
    };
    for (const f of json.features ?? []) {
      const name = f.properties?.name ?? 'Subsea Cable';
      const color = f.properties?.color ?? '#38bdf8';
      const geom = f.geometry;
      if (!geom || !Array.isArray(geom.coordinates)) continue;

      const lines: Array<Array<[number, number]>> = [];
      if (geom.type === 'MultiLineString') {
        for (const seg of geom.coordinates as Array<Array<[number, number]>>) {
          if (Array.isArray(seg) && seg.length >= 2) lines.push(seg);
        }
      } else if (geom.type === 'LineString') {
        lines.push(geom.coordinates as Array<[number, number]>);
      }
      if (lines.length > 0) {
        cables.push({ name, color, lines });
      }
    }
  }

  const landingPoints: LandingPointFeature[] = [];
  if (lpResp.ok) {
    const json = (await lpResp.json()) as {
      features?: Array<{
        properties?: { name?: string };
        geometry?: { coordinates?: [number, number] };
      }>;
    };
    for (const f of json.features ?? []) {
      const coords = f.geometry?.coordinates;
      if (!coords || typeof coords[0] !== 'number' || typeof coords[1] !== 'number') continue;
      landingPoints.push({
        name: f.properties?.name ?? 'Network Node',
        lon: coords[0],
        lat: coords[1]
      });
    }
  }

  cachedSubseaNetwork = { cables, landingPoints };
  return cachedSubseaNetwork;
}

// ================= 4. Real-time USGS Earthquakes =================
const EQ_CACHE_KEY = 'earth_wallpaper_eq_v1';
const EQ_TTL_MS = 10 * 60 * 1000;

export async function fetchEarthquakes(): Promise<EarthquakeEvent[]> {
  try {
    const raw = localStorage.getItem(EQ_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { ts: number; data: EarthquakeEvent[] };
      if (Date.now() - parsed.ts < EQ_TTL_MS && Array.isArray(parsed.data)) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const resp = await fetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson',
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const json = (await resp.json()) as {
        features?: Array<{
          id: string;
          properties: { mag?: number; place?: string; time?: number };
          geometry: { coordinates: [number, number, number] };
        }>;
      };
      const out: EarthquakeEvent[] = (json.features ?? [])
        .filter((f) => f.geometry?.coordinates && typeof f.properties?.mag === 'number')
        .slice(0, 120)
        .map((f) => ({
          id: f.id,
          lon: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
          depthKm: f.geometry.coordinates[2] ?? 10,
          mag: f.properties.mag ?? 4.5,
          place: f.properties.place ?? 'Earthquake',
          timeMs: f.properties.time ?? Date.now()
        }));
      try {
        localStorage.setItem(EQ_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: out }));
      } catch {
        // ignore
      }
      return out;
    }
  } catch {
    // ignore
  }
  return [];
}

// ================= 5. Real-time NASA EONET Natural Events =================
const EONET_CACHE_KEY = 'earth_wallpaper_eonet_v1';
const EONET_TTL_MS = 15 * 60 * 1000;

export async function fetchNaturalEvents(): Promise<NaturalEvent[]> {
  try {
    const raw = localStorage.getItem(EONET_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { ts: number; data: NaturalEvent[] };
      if (Date.now() - parsed.ts < EONET_TTL_MS && Array.isArray(parsed.data)) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const resp = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=55', {
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (resp.ok) {
      const json = (await resp.json()) as {
        events?: Array<{
          id: string;
          title: string;
          categories?: Array<{ id: string }>;
          geometry?: Array<{ coordinates: unknown }>;
        }>;
      };
      const out: NaturalEvent[] = [];
      for (const ev of json.events ?? []) {
        const g = ev.geometry?.[ev.geometry.length - 1];
        if (!g || !Array.isArray(g.coordinates)) continue;
        let lon: number | undefined;
        let lat: number | undefined;
        if (typeof g.coordinates[0] === 'number' && typeof g.coordinates[1] === 'number') {
          lon = g.coordinates[0];
          lat = g.coordinates[1];
        } else if (Array.isArray(g.coordinates[0]) && Array.isArray(g.coordinates[0][0])) {
          const pt = g.coordinates[0][0] as number[];
          lon = pt[0];
          lat = pt[1];
        }
        if (typeof lat !== 'number' || typeof lon !== 'number') continue;

        const catId = ev.categories?.[0]?.id ?? 'other';
        const category: NaturalEvent['category'] =
          catId === 'wildfires' || catId === 'volcanoes' || catId === 'severeStorms' || catId === 'seaLakeIce'
            ? catId
            : 'other';

        out.push({ id: ev.id, title: ev.title, category, lat, lon });
      }
      try {
        localStorage.setItem(EONET_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: out }));
      } catch {
        // ignore
      }
      return out;
    }
  } catch {
    // ignore
  }
  return [];
}

// ================= 6. Real-time Open-Meteo Global Air Quality (ALL 140+ Cities) =================
const AQI_CACHE_KEY = 'earth_wallpaper_aqi_v2';
const AQI_TTL_MS = 30 * 60 * 1000;

export async function fetchAirQuality(): Promise<CityAQI[]> {
  try {
    const raw = localStorage.getItem(AQI_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { ts: number; data: CityAQI[] };
      if (Date.now() - parsed.ts < AQI_TTL_MS && Array.isArray(parsed.data) && parsed.data.length > 0) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  try {
    // Split all 140+ MAJOR_CITIES into 2 parallel batches (~75 cities each) for fast Open-Meteo response
    const mid = Math.ceil(MAJOR_CITIES.length / 2);
    const batches = [MAJOR_CITIES.slice(0, mid), MAJOR_CITIES.slice(mid)];

    const results = await Promise.all(
      batches.map(async (batch) => {
        const lats = batch.map((c) => c.lat).join(',');
        const lons = batch.map((c) => c.lon).join(',');
        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi,pm2_5`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 14000);
        const resp = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) return [] as CityAQI[];
        const json = (await resp.json()) as Array<{ current?: { us_aqi?: number; pm2_5?: number } }>;
        const list = Array.isArray(json) ? json : [json];
        const batchOut: CityAQI[] = [];
        for (let i = 0; i < batch.length && i < list.length; i++) {
          const cur = list[i]?.current;
          if (!cur || typeof cur.us_aqi !== 'number') continue;
          batchOut.push({
            name: batch[i].name,
            lat: batch[i].lat,
            lon: batch[i].lon,
            tier: batch[i].tier,
            aqi: Math.round(cur.us_aqi),
            pm25: Math.round((cur.pm2_5 ?? 0) * 10) / 10
          });
        }
        return batchOut;
      })
    );

    const out = [...results[0], ...results[1]].sort((a, b) => a.tier - b.tier);
    if (out.length > 0) {
      try {
        localStorage.setItem(AQI_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: out }));
      } catch {
        // ignore
      }
      return out;
    }
  } catch {
    // ignore
  }
  return [];
}

export function aqiToColor(aqi: number): string {
  if (aqi <= 50) return '#22c55e';   // 优 (Green)
  if (aqi <= 100) return '#eab308';  // 良 (Yellow)
  if (aqi <= 150) return '#f97316';  // 轻度 (Orange)
  if (aqi <= 200) return '#ef4444';  // 中度 (Red)
  if (aqi <= 300) return '#a855f7';  // 重度 (Purple)
  return '#991b1b';                  // 严重 (Maroon)
}
