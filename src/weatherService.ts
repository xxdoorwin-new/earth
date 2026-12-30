import * as THREE from 'three';
import type { WeatherGrid } from './types';

const CACHE_KEY = 'earth_wallpaper_weather_v2';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes real-time refresh

// 10 latitude bands x 19 longitude columns (-180..+180 step 20, last col wraps -180)
const LATS = [75, 60, 45, 30, 15, 0, -15, -30, -45, -60];
const LONS_QUERY = [
  -180, -160, -140, -120, -100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100, 120, 140, 160
];
const LONS_FULL = [...LONS_QUERY, 180];

interface OpenMeteoCurrent {
  temperature_2m?: number;
  cloud_cover?: number;
  precipitation?: number;
  rain?: number;
  showers?: number;
  snowfall?: number;
  weather_code?: number;
  wind_speed_10m?: number;
  wind_direction_10m?: number;
}

interface OpenMeteoItem {
  latitude: number;
  longitude: number;
  current?: OpenMeteoCurrent;
}

interface CachedWeather {
  updatedAt: number;
  tempC: number[];
  windU: number[];
  windV: number[];
  clouds: number[];
  rain: number[];
  precipMm: number[];
}

/**
 * Generates an immediate physically-inspired global weather grid (seasonal temperature,
 * trade winds / westerlies / polar easterlies, ITCZ & mid-latitude cloud/rain belts)
 * so the wallpaper looks great instantaneously and works offline.
 */
export function generateFallbackWeatherGrid(now = new Date()): WeatherGrid {
  const nLat = LATS.length;
  const nLon = LONS_FULL.length;
  const size = nLat * nLon;

  const tempC = new Float32Array(size);
  const windU = new Float32Array(size);
  const windV = new Float32Array(size);
  const clouds = new Float32Array(size);
  const rain = new Float32Array(size);
  const precipMm = new Float32Array(size);

  // Day of year for seasonal thermal equator shift
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const doy = (now.getTime() - startOfYear.getTime()) / 86400000;
  const seasonShift = -14 * Math.cos(((doy + 10) / 365) * Math.PI * 2); // ~ -14° in Jan, +14° in Jul

  for (let r = 0; r < nLat; r++) {
    const lat = LATS[r];
    const absLat = Math.abs(lat);
    for (let c = 0; c < nLon; c++) {
      const lon = LONS_FULL[c];
      const idx = r * nLon + c;
      const lonRad = (lon * Math.PI) / 180;
      const latRad = (lat * Math.PI) / 180;

      // Realistic latitude + seasonal temperature profile (-28C poles to +30C tropics)
      const effectiveLat = Math.abs(lat - seasonShift * 0.65);
      const wave = 4.5 * Math.sin(lonRad * 2 + latRad * 1.5) + 2.5 * Math.cos(lonRad * 3 - 0.8);
      const t = 29 - 0.68 * effectiveLat - 0.0022 * effectiveLat * effectiveLat + wave;
      tempC[idx] = Math.max(-40, Math.min(42, t));

      // Three-cell atmospheric circulation (Trade winds, Mid-latitude Westerlies, Polar Easterlies)
      let u = 0;
      let v = 0;
      if (absLat < 30) {
        // Easterly trade winds converging toward ITCZ
        u = -7.5 * Math.cos((absLat / 30) * (Math.PI / 2)) - 2.2;
        v = lat >= 0 ? -2.8 * Math.sin((absLat / 30) * Math.PI) : 2.8 * Math.sin((absLat / 30) * Math.PI);
      } else if (absLat < 60) {
        // Prevailing westerlies + Rossby wave meanders
        const band = Math.sin(((absLat - 30) / 30) * Math.PI);
        u = 9.5 * band + 3.0 + 2.5 * Math.cos(lonRad * 4 + latRad * 2);
        v = 3.8 * Math.sin(lonRad * 4 - latRad * 1.5);
      } else {
        // Polar easterlies
        u = -5.0 + 1.8 * Math.sin(lonRad * 3);
        v = lat > 0 ? -1.8 : 1.8;
      }
      windU[idx] = u;
      windV[idx] = v;

      // Cloud bands: ITCZ near equator + mid-latitude storm tracks (~45-60 deg)
      const itcz = Math.exp(-Math.pow((lat - seasonShift * 0.3) / 14, 2));
      const stormTrack = Math.exp(-Math.pow((absLat - 52) / 14, 2));
      const pattern =
        0.5 +
        0.3 * Math.sin(lonRad * 3.0 + latRad * 2.5 + doy * 0.08) +
        0.2 * Math.cos(lonRad * 5.0 - latRad * 3.0);
      const cloudVal = Math.max(0, Math.min(1, (0.55 * itcz + 0.5 * stormTrack + 0.12) * pattern * 1.35));
      clouds[idx] = cloudVal;

      // Rain where clouds are dense (> 0.65)
      const rainRaw = cloudVal > 0.64 ? (cloudVal - 0.64) * 14.0 : 0;
      precipMm[idx] = rainRaw;
      rain[idx] = Math.max(0, Math.min(1, rainRaw / 4.5));
    }
  }

  return {
    lats: LATS,
    lons: LONS_FULL,
    tempC,
    windU,
    windV,
    clouds,
    rain,
    precipMm,
    updatedAt: now.getTime(),
    source: 'model-fallback'
  };
}

/**
 * Loads cached Open-Meteo grid from localStorage if still fresh.
 */
export function loadCachedWeatherGrid(): WeatherGrid | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedWeather;
    if (Date.now() - parsed.updatedAt > CACHE_TTL_MS) return null;
    if (parsed.tempC.length !== LATS.length * LONS_FULL.length) return null;
    return {
      lats: LATS,
      lons: LONS_FULL,
      tempC: new Float32Array(parsed.tempC),
      windU: new Float32Array(parsed.windU),
      windV: new Float32Array(parsed.windV),
      clouds: new Float32Array(parsed.clouds),
      rain: new Float32Array(parsed.rain),
      precipMm: new Float32Array(parsed.precipMm),
      updatedAt: parsed.updatedAt,
      source: 'open-meteo'
    };
  } catch {
    return null;
  }
}

/**
 * Fetches live global weather grid from Open-Meteo (free, no API key required)
 * in 2 lightweight batch requests.
 */
export async function fetchLiveWeatherGrid(forceRefresh = false): Promise<WeatherGrid> {
  if (!forceRefresh) {
    const cached = loadCachedWeatherGrid();
    if (cached) return cached;
  }

  const allCoords: Array<{ r: number; c: number; lat: number; lon: number }> = [];
  for (let r = 0; r < LATS.length; r++) {
    for (let c = 0; c < LONS_QUERY.length; c++) {
      allCoords.push({ r, c, lat: LATS[r], lon: LONS_QUERY[c] });
    }
  }

  // Split into 2 batches of 90 points to keep URLs short and fast
  const mid = Math.ceil(allCoords.length / 2);
  const batches = [allCoords.slice(0, mid), allCoords.slice(mid)];

  const results = await Promise.all(
    batches.map(async (batch) => {
      const latsParam = batch.map((p) => p.lat).join(',');
      const lonsParam = batch.map((p) => p.lon).join(',');
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latsParam}&longitude=${lonsParam}` +
        `&current=temperature_2m,cloud_cover,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m` +
        `&wind_speed_unit=ms&timezone=GMT`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const resp = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) {
        throw new Error(`Open-Meteo HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as OpenMeteoItem[] | OpenMeteoItem;
      return Array.isArray(json) ? json : [json];
    })
  );

  const flatItems = [...results[0], ...results[1]];
  if (flatItems.length !== allCoords.length) {
    throw new Error('Unexpected Open-Meteo batch length');
  }

  const nLat = LATS.length;
  const nLon = LONS_FULL.length;
  const size = nLat * nLon;

  const tempC = new Float32Array(size);
  const windU = new Float32Array(size);
  const windV = new Float32Array(size);
  const clouds = new Float32Array(size);
  const rain = new Float32Array(size);
  const precipMm = new Float32Array(size);

  for (let i = 0; i < allCoords.length; i++) {
    const { r, c } = allCoords[i];
    const item = flatItems[i]?.current;
    const idx = r * nLon + c;

    const t = item?.temperature_2m ?? 10;
    const ws = item?.wind_speed_10m ?? 4;
    const wd = item?.wind_direction_10m ?? 270;
    const cc = item?.cloud_cover ?? 30;
    const rawPrecip = Math.max(
      item?.precipitation ?? 0,
      (item?.rain ?? 0) + (item?.showers ?? 0) + (item?.snowfall ?? 0) * 0.7
    );
    const wcode = item?.weather_code ?? 0;
    // WMO weather_code >= 51 indicates active drizzle/rain/showers/snow/thunderstorm
    const codeBoost = wcode >= 80 ? 0.55 : wcode >= 61 ? 0.35 : wcode >= 51 ? 0.2 : 0;

    // Meteorological wind direction -> eastward (u) and northward (v) velocity
    const rad = (wd * Math.PI) / 180;
    tempC[idx] = t;
    windU[idx] = -ws * Math.sin(rad);
    windV[idx] = -ws * Math.cos(rad);
    clouds[idx] = Math.max(0, Math.min(1, cc / 100));
    precipMm[idx] = rawPrecip;
    rain[idx] = Math.max(codeBoost, Math.min(1, rawPrecip / 2.8));
  }

  // Copy col 0 (-180) to last col (+180) for seamless spherical wrap
  for (let r = 0; r < nLat; r++) {
    const src = r * nLon;
    const dst = r * nLon + (nLon - 1);
    tempC[dst] = tempC[src];
    windU[dst] = windU[src];
    windV[dst] = windV[src];
    clouds[dst] = clouds[src];
    rain[dst] = rain[src];
    precipMm[dst] = precipMm[src];
  }

  const grid: WeatherGrid = {
    lats: LATS,
    lons: LONS_FULL,
    tempC,
    windU,
    windV,
    clouds,
    rain,
    precipMm,
    updatedAt: Date.now(),
    source: 'open-meteo'
  };

  try {
    const toCache: CachedWeather = {
      updatedAt: grid.updatedAt,
      tempC: Array.from(tempC),
      windU: Array.from(windU),
      windV: Array.from(windV),
      clouds: Array.from(clouds),
      rain: Array.from(rain),
      precipMm: Array.from(precipMm)
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(toCache));
  } catch {
    // Ignore storage quota errors
  }

  return grid;
}

/**
 * Fast bilinear interpolation on the global weather grid for any (lat, lon).
 */
export function sampleWeather(
  grid: WeatherGrid,
  lat: number,
  lon: number
): { tempC: number; u: number; v: number; cloud: number; rain: number } {
  const nLat = grid.lats.length;
  const nLon = grid.lons.length;

  // Normalize lon to [-180, 180]
  let nlon = ((lon + 540) % 360) - 180;
  if (nlon < -180) nlon += 360;

  // Latitude index (grid.lats is descending: 75 down to -60, step 15)
  const fRow = Math.max(0, Math.min(nLat - 1.0001, (75 - lat) / 15));
  const r0 = Math.floor(fRow);
  const r1 = Math.min(nLat - 1, r0 + 1);
  const ty = fRow - r0;

  // Longitude index (-180..+180 step 20)
  const fCol = Math.max(0, Math.min(nLon - 1.0001, (nlon + 180) / 20));
  const c0 = Math.floor(fCol);
  const c1 = Math.min(nLon - 1, c0 + 1);
  const tx = fCol - c0;

  const i00 = r0 * nLon + c0;
  const i10 = r0 * nLon + c1;
  const i01 = r1 * nLon + c0;
  const i11 = r1 * nLon + c1;

  const bilerp = (arr: Float32Array) => {
    const top = arr[i00] * (1 - tx) + arr[i10] * tx;
    const bot = arr[i01] * (1 - tx) + arr[i11] * tx;
    return top * (1 - ty) + bot * ty;
  };

  return {
    tempC: bilerp(grid.tempC),
    u: bilerp(grid.windU),
    v: bilerp(grid.windV),
    cloud: bilerp(grid.clouds),
    rain: bilerp(grid.rain)
  };
}

/**
 * Maps temperature in Celsius (-35..+42) to an intuitive meteorological RGB palette.
 */
function tempToRgb(tempC: number): [number, number, number] {
  const stops: Array<[number, number, number, number]> = [
    [-35, 45, 70, 210],   // Deep Polar Blue
    [-15, 30, 145, 245],  // Cold Blue
    [0, 35, 215, 225],    // Freezing Cyan
    [12, 75, 220, 125],   // Cool Green
    [22, 235, 220, 65],   // Warm Yellow
    [30, 250, 130, 40],   // Hot Orange
    [40, 225, 35, 45]     // Extreme Red
  ];
  if (tempC <= stops[0][0]) return [stops[0][1], stops[0][2], stops[0][3]];
  const last = stops[stops.length - 1];
  if (tempC >= last[0]) return [last[1], last[2], last[3]];

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (tempC >= a[0] && tempC <= b[0]) {
      const f = (tempC - a[0]) / (b[0] - a[0]);
      return [
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f),
        Math.round(a[3] + (b[3] - a[3]) * f)
      ];
    }
  }
  return [120, 200, 120];
}

/**
 * Smooth pseudo-noise for natural organic cloud billows around the real weather grid.
 */
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbmCloud(u: number, v: number): number {
  // Higher-frequency wispy fractal noise tiled seamlessly along longitude
  const angle = u * Math.PI * 2;
  const cx = Math.cos(angle) * 5.2 + 12.0;
  const cy = Math.sin(angle) * 5.2 + v * 11.0;
  let val = 0;
  let amp = 0.52;
  let freq = 1.0;
  for (let i = 0; i < 5; i++) {
    val += amp * valueNoise(cx * freq + v * 3.5 * freq, cy * freq);
    freq *= 2.15;
    amp *= 0.48;
  }
  return val;
}

/**
 * Bakes smooth equirectangular GPU textures from the WeatherGrid:
 * - tempTexture: RGBA color-coded temperature map
 * - cloudRainTexture: R = cloud density, G = rain intensity (storm clouds), B = crisp cloud wispy detail
 */
export function buildWeatherTextures(grid: WeatherGrid): {
  tempTexture: THREE.DataTexture;
  cloudRainTexture: THREE.DataTexture;
} {
  const width = 512;
  const height = 256;
  const tempData = new Uint8Array(width * height * 4);
  const cloudData = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    // WebGL DataTexture flipY=true by default or y=0 bottom: let's set flipY=true so y=0 is top (+90 lat)
    const vNorm = y / (height - 1);
    const lat = 90 - vNorm * 180;
    for (let x = 0; x < width; x++) {
      const uNorm = x / (width - 1);
      const lon = -180 + uNorm * 360;

      const s = sampleWeather(grid, lat, lon);
      const [r, g, b] = tempToRgb(s.tempC);

      const idx = (y * width + x) * 4;
      tempData[idx] = r;
      tempData[idx + 1] = g;
      tempData[idx + 2] = b;
      tempData[idx + 3] = 255;

      // Modulate real cloud cover with crisp satellite-style fractal cloud bands & clear sky gaps
      const noise = fbmCloud(uNorm, vNorm);
      const wispy = Math.max(0, (noise - 0.24) / 0.76);
      const cloudDensity = Math.max(
        0,
        Math.min(1, s.cloud * Math.pow(wispy, 0.85) * 1.55)
      );
      const stormIntensity = Math.max(0, Math.min(1, s.rain * (0.72 + 0.55 * wispy)));

      cloudData[idx] = Math.round(cloudDensity * 255);
      cloudData[idx + 1] = Math.round(stormIntensity * 255);
      cloudData[idx + 2] = Math.round(noise * 255);
      cloudData[idx + 3] = 255;
    }
  }

  const tempTexture = new THREE.DataTexture(tempData, width, height, THREE.RGBAFormat);
  tempTexture.flipY = true;
  tempTexture.wrapS = THREE.RepeatWrapping;
  tempTexture.wrapT = THREE.ClampToEdgeWrapping;
  tempTexture.magFilter = THREE.LinearFilter;
  tempTexture.minFilter = THREE.LinearFilter;
  tempTexture.needsUpdate = true;

  const cloudRainTexture = new THREE.DataTexture(cloudData, width, height, THREE.RGBAFormat);
  cloudRainTexture.flipY = true;
  cloudRainTexture.wrapS = THREE.RepeatWrapping;
  cloudRainTexture.wrapT = THREE.ClampToEdgeWrapping;
  cloudRainTexture.magFilter = THREE.LinearFilter;
  cloudRainTexture.minFilter = THREE.LinearFilter;
  cloudRainTexture.needsUpdate = true;

  return { tempTexture, cloudRainTexture };
}
