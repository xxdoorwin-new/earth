import { Solar } from 'lunar-javascript';
import * as satellite from 'satellite.js';
import type { ISSState, LunarCalendarInfo, MoonInfo, SubsolarPoint } from './types';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Computes Julian Day from JS Date (UTC).
 */
export function getJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Computes real-time subsolar point (latitude = solar declination, longitude = -GHA).
 * Accurate to within ~0.01 degrees for day/night terminator rendering.
 */
export function getSubsolarPoint(date: Date): SubsolarPoint {
  const jd = getJulianDay(date);
  const n = jd - 2451545.0; // days since J2000.0

  // Mean longitude and mean anomaly of the Sun (degrees)
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * DEG2RAD;

  // Ecliptic longitude (degrees)
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * DEG2RAD;

  // Obliquity of the ecliptic
  const epsilon = (23.439 - 0.0000004 * n) * DEG2RAD;

  // Right ascension (alpha) and Declination (delta)
  const sinLambda = Math.sin(lambda);
  const cosLambda = Math.cos(lambda);
  const alpha = Math.atan2(Math.cos(epsilon) * sinLambda, cosLambda) * RAD2DEG;
  const delta = Math.asin(Math.sin(epsilon) * sinLambda) * RAD2DEG;

  // Greenwich Mean Sidereal Time (degrees)
  const gmst = (280.46061837 + 360.98564736629 * n) % 360;

  // Subsolar longitude = RA - GMST normalized to [-180, 180]
  let lon = ((alpha - gmst) % 360 + 540) % 360 - 180;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;

  return { lat: delta, lon };
}

/**
 * Computes real-time Moon phase, illumination, and viewer orientation.
 */
export function getMoonInfo(date: Date, observerLatDeg = 35): MoonInfo {
  const synodicMonth = 29.53058867;
  // Known New Moon reference: 2000-01-06 18:14 UTC (JD 2451550.2597)
  const jd = getJulianDay(date);
  const daysSinceNew = jd - 2451550.259722;
  let phase = (daysSinceNew / synodicMonth) % 1;
  if (phase < 0) phase += 1;

  const ageDays = phase * synodicMonth;
  const illumination = 0.5 * (1 - Math.cos(phase * Math.PI * 2));

  let phaseNameZh = '新月';
  if (phase < 0.03 || phase >= 0.97) phaseNameZh = '新月';
  else if (phase < 0.22) phaseNameZh = '蛾眉月';
  else if (phase < 0.28) phaseNameZh = '上弦月';
  else if (phase < 0.47) phaseNameZh = '盈凸月';
  else if (phase < 0.53) phaseNameZh = '满月';
  else if (phase < 0.72) phaseNameZh = '亏凸月';
  else if (phase < 0.78) phaseNameZh = '下弦月';
  else phaseNameZh = '残月';

  // Phase angle for 3D Moon sunlight direction:
  // phase=0 -> sun behind moon (angle=PI), phase=0.25 -> sun on right (+X), phase=0.5 -> sun in front (+Z), phase=0.75 -> sun on left (-X)
  const sunAngleRad = phase * Math.PI * 2;

  // Approximate parallactic tilt based on observer latitude (Northern hemisphere sees waxing on right; Southern flips)
  const tiltRad = observerLatDeg >= 0 ? -0.18 : Math.PI - 0.18;

  return {
    phase,
    illumination,
    ageDays,
    phaseNameZh,
    sunAngleRad,
    tiltRad
  };
}

/**
 * Formats time, Gregorian date, Chinese lunar date, and 24 solar terms for the chosen timezone.
 */
export function getLunarCalendarInfo(date: Date, tzOffsetHours: number): LunarCalendarInfo {
  const shiftedMs = date.getTime() + tzOffsetHours * 3600 * 1000;
  const d = new Date(shiftedMs);

  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const hours = d.getUTCHours();
  const minutes = d.getUTCMinutes();
  const seconds = d.getUTCSeconds();

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  const dateStr = `${year}年${pad(month)}月${pad(day)}日`;
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekdayZh = weekdays[d.getUTCDay()];

  try {
    const solar = Solar.fromYmdHms(year, month, day, hours, minutes, seconds);
    const lunar = solar.getLunar();
    const lunarMonthDay = `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`;
    const ganZhiYear = `${lunar.getYearInGanZhi()}年`;
    const zodiac = lunar.getYearShengXiao();

    const currentJieQi = lunar.getJieQi();
    let solarTerm = '';
    if (currentJieQi) {
      solarTerm = `今日${currentJieQi}`;
    } else {
      const nextJieQi = lunar.getNextJieQi(true);
      if (nextJieQi) {
        const nextSolar = nextJieQi.getSolar();
        const nextMs = Date.UTC(nextSolar.getYear(), nextSolar.getMonth() - 1, nextSolar.getDay());
        const currMs = Date.UTC(year, month - 1, day);
        const diffDays = Math.max(1, Math.round((nextMs - currMs) / 86400000));
        solarTerm = `距${nextJieQi.getName()} ${diffDays}天`;
      }
    }

    return {
      lunarMonthDay,
      ganZhiYear,
      zodiac,
      solarTerm,
      weekdayZh,
      dateStr,
      timeStr
    };
  } catch {
    return {
      lunarMonthDay: '',
      ganZhiYear: '',
      zodiac: '',
      solarTerm: '',
      weekdayZh,
      dateStr,
      timeStr
    };
  }
}

/**
 * Computes satellite ground track (~1.25 orbits) for a given orbital inclination and period.
 */
export function buildOrbitTrack(
  refLat: number,
  refLon: number,
  inclinationDeg: number,
  periodMin: number,
  ascending = true
): Array<[number, number]> {
  const inc = inclinationDeg * DEG2RAD;
  const sinInc = Math.sin(inc);
  const clampedRatio = Math.max(-0.999, Math.min(0.999, Math.sin(refLat * DEG2RAD) / sinInc));
  let u0 = Math.asin(clampedRatio);
  if (!ascending) {
    u0 = Math.PI - u0;
  }

  // Earth rotates westward during one orbital period (360 deg per 1436.07 sidereal minutes)
  const earthRotPerOrbitDeg = (periodMin / 1436.07) * 360;
  const earthRotPerRad = (earthRotPerOrbitDeg * DEG2RAD) / (Math.PI * 2);
  const lonOffset = refLon * DEG2RAD - Math.atan2(Math.cos(inc) * Math.sin(u0), Math.cos(u0));

  const points: Array<[number, number]> = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const frac = -0.25 + (i / steps) * 1.25;
    const du = frac * Math.PI * 2;
    const u = u0 + du;
    const lat = Math.asin(sinInc * Math.sin(u)) * RAD2DEG;
    let lon =
      (Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) + lonOffset - du * earthRotPerRad) *
      RAD2DEG;
    lon = ((lon + 540) % 360) - 180;
    points.push([lat, lon]);
  }
  return points;
}

export function buildISSOrbitTrack(
  refLat: number,
  refLon: number,
  ascending = true
): Array<[number, number]> {
  return buildOrbitTrack(refLat, refLon, 51.64, 92.68, ascending);
}

interface StoredTLE {
  line1: string;
  line2: string;
  fetchedAt: number;
  source: string;
}

const satrecCache: Record<number, { satrec: satellite.SatRec; live: boolean }> = {};

function tleStorageKey(noradId: number): string {
  return `earth_wallpaper_tle_${noradId}_v1`;
}

function loadCachedTLE(noradId: number): StoredTLE | null {
  try {
    const raw = localStorage.getItem(tleStorageKey(noradId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTLE;
    // Reuse cached TLE if less than 12 hours old (SGP4 stays sub-km accurate within a day)
    if (Date.now() - parsed.fetchedAt < 12 * 3600 * 1000 && parsed.line1 && parsed.line2) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveCachedTLE(noradId: number, tle: StoredTLE): void {
  try {
    localStorage.setItem(tleStorageKey(noradId), JSON.stringify(tle));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Fetches live NORAD Two-Line Element (TLE) data for a satellite (e.g. 25544 ISS, 48274 Tiangong)
 * from CelesTrak (primary) with automatic failover to tle.ivanstanojevic.me (backup).
 */
async function fetchLiveTLE(noradId: number): Promise<StoredTLE | null> {
  // Source 1: CelesTrak official NORAD GP TLE
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const resp = await fetch(
      `https://celestrak.org/NORAD/elements/gp.php?CATNR=${noradId}&FORMAT=TLE`,
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const text = await resp.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const l1 = lines.find((l) => l.startsWith('1 '));
      const l2 = lines.find((l) => l.startsWith('2 '));
      if (l1 && l2) {
        const tle: StoredTLE = { line1: l1, line2: l2, fetchedAt: Date.now(), source: 'celestrak' };
        saveCachedTLE(noradId, tle);
        return tle;
      }
    }
  } catch {
    // Try backup TLE source below
  }

  // Source 2: tle.ivanstanojevic.me JSON TLE mirror
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const resp = await fetch(`https://tle.ivanstanojevic.me/api/tle/${noradId}`, {
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (resp.ok) {
      const data = (await resp.json()) as { line1?: string; line2?: string };
      if (data.line1 && data.line2) {
        const tle: StoredTLE = {
          line1: data.line1.trim(),
          line2: data.line2.trim(),
          fetchedAt: Date.now(),
          source: 'tle-api'
        };
        saveCachedTLE(noradId, tle);
        return tle;
      }
    }
  } catch {
    // Both live sources failed; check local cache
  }

  return loadCachedTLE(noradId);
}

/**
 * Propagates exact real-time position, altitude, velocity, and 1.25-orbit ground track
 * using NORAD SGP4/SDP4 (satellite.js).
 */
function propagateWithSGP4(satrec: satellite.SatRec, now: Date, live: boolean): ISSState | null {
  const pv = satellite.propagate(satrec, now);
  if (!pv || !pv.position || typeof pv.position === 'boolean') return null;

  const gmst = satellite.gstime(now);
  const geo = satellite.eciToGeodetic(pv.position, gmst);
  const lat = satellite.degreesLat(geo.latitude);
  const lon = satellite.degreesLong(geo.longitude);
  const altitudeKm = geo.height;

  let velocityKmh = 27600;
  if (pv.velocity && typeof pv.velocity !== 'boolean') {
    const vKmS = Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z);
    velocityKmh = vKmS * 3600;
  }

  // Compute real SGP4 predicted ground track from -20 min (trail) to +95 min (ahead)
  const track: Array<[number, number]> = [];
  const baseMs = now.getTime();
  for (let min = -20; min <= 95; min += 1) {
    const tDate = new Date(baseMs + min * 60000);
    const tpv = satellite.propagate(satrec, tDate);
    if (!tpv || !tpv.position || typeof tpv.position === 'boolean') continue;
    const tGmst = satellite.gstime(tDate);
    const tGeo = satellite.eciToGeodetic(tpv.position, tGmst);
    track.push([satellite.degreesLat(tGeo.latitude), satellite.degreesLong(tGeo.longitude)]);
  }

  return {
    lat,
    lon,
    altitudeKm,
    velocityKmh,
    timestamp: baseMs,
    live,
    track
  };
}

function ensureSatrecFromCache(noradId: number): void {
  if (satrecCache[noradId]) return;
  const cached = loadCachedTLE(noradId);
  if (cached) {
    satrecCache[noradId] = {
      satrec: satellite.twoline2satrec(cached.line1, cached.line2),
      live: true
    };
  }
}

/**
 * Fetches live NORAD TLE for ISS (25544) and returns exact SGP4 real-time state.
 */
export async function fetchISSPosition(): Promise<ISSState> {
  const tle = await fetchLiveTLE(25544);
  if (tle) {
    satrecCache[25544] = {
      satrec: satellite.twoline2satrec(tle.line1, tle.line2),
      live: true
    };
  }
  return getPropagatedISSState(new Date());
}

export function getPropagatedISSState(now: Date): ISSState {
  ensureSatrecFromCache(25544);
  const entry = satrecCache[25544];
  if (entry) {
    const state = propagateWithSGP4(entry.satrec, now, entry.live);
    if (state) return state;
  }

  // Fallback only while initial TLE fetch is in flight or completely offline with empty cache
  const periodSec = 92.68 * 60;
  const inc = 51.64 * DEG2RAD;
  const sec = now.getTime() / 1000;
  const u = ((sec % periodSec) / periodSec) * Math.PI * 2;
  const lat = Math.asin(Math.sin(inc) * Math.sin(u)) * RAD2DEG;
  const earthRot = ((sec % 86164) / 86164) * 360;
  const lon = ((Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * RAD2DEG - earthRot + 115) % 360 + 540) % 360 - 180;
  return {
    lat,
    lon,
    altitudeKm: 420.0,
    velocityKmh: 27580,
    timestamp: now.getTime(),
    live: false,
    track: buildISSOrbitTrack(lat, lon, Math.cos(u) >= 0)
  };
}

/**
 * Fetches live NORAD TLE for China's Tiangong Space Station (CSS / Tianhe, NORAD 48274)
 * and returns exact SGP4 real-time state.
 */
export async function fetchTiangongElements(): Promise<ISSState> {
  const tle = await fetchLiveTLE(48274);
  if (tle) {
    satrecCache[48274] = {
      satrec: satellite.twoline2satrec(tle.line1, tle.line2),
      live: true
    };
  }
  return getPropagatedTiangongState(new Date());
}

export function getPropagatedTiangongState(now: Date): ISSState {
  ensureSatrecFromCache(48274);
  const entry = satrecCache[48274];
  if (entry) {
    const state = propagateWithSGP4(entry.satrec, now, entry.live);
    if (state) return state;
  }

  // Fallback only while initial TLE fetch is in flight or completely offline with empty cache
  const periodMin = 91.45;
  const periodSec = periodMin * 60;
  const incDeg = 41.47;
  const inc = incDeg * DEG2RAD;
  const sec = now.getTime() / 1000 + 1850;
  const u = ((sec % periodSec) / periodSec) * Math.PI * 2;
  const lat = Math.asin(Math.sin(inc) * Math.sin(u)) * RAD2DEG;
  const earthRot = ((sec % 86164) / 86164) * 360;
  const lon = ((Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * RAD2DEG - earthRot + 245) % 360 + 540) % 360 - 180;
  return {
    lat,
    lon,
    altitudeKm: 392.0,
    velocityKmh: 27660,
    timestamp: now.getTime(),
    live: false,
    track: buildOrbitTrack(lat, lon, incDeg, periodMin, Math.cos(u) >= 0)
  };
}

export interface SpacecraftMeta {
  noradId: number;
  name: string;
  colorHex: number;
  cssColor: string;
  orbitRadius: number;
  fallbackIncDeg: number;
  fallbackPeriodMin: number;
  fallbackAltKm: number;
  phaseOffsetSec: number;
}

export interface TrackedSpacecraftState {
  meta: SpacecraftMeta;
  state: ISSState;
}

export const FAMOUS_SPACECRAFT: SpacecraftMeta[] = [
  {
    noradId: 20580,
    name: '哈勃太空望远镜 (HST)',
    colorHex: 0xc084fc,
    cssColor: '#d8b4fe',
    orbitRadius: 1.074,
    fallbackIncDeg: 28.47,
    fallbackPeriodMin: 95.4,
    fallbackAltKm: 525,
    phaseOffsetSec: 620
  },
  {
    noradId: 33053,
    name: '费米伽马射线望远镜',
    colorHex: 0x34d399,
    cssColor: '#6ee7b7',
    orbitRadius: 1.077,
    fallbackIncDeg: 25.58,
    fallbackPeriodMin: 95.3,
    fallbackAltKm: 535,
    phaseOffsetSec: 2100
  },
  {
    noradId: 41173,
    name: '悟空暗物质卫星 (DAMPE)',
    colorHex: 0xf472b6,
    cssColor: '#f9a8d4',
    orbitRadius: 1.071,
    fallbackIncDeg: 97.4,
    fallbackPeriodMin: 94.6,
    fallbackAltKm: 500,
    phaseOffsetSec: 3400
  },
  {
    noradId: 42758,
    name: '慧眼X射线望远镜 (HXMT)',
    colorHex: 0xfbbf24,
    cssColor: '#fde68a',
    orbitRadius: 1.078,
    fallbackIncDeg: 43.0,
    fallbackPeriodMin: 95.6,
    fallbackAltKm: 550,
    phaseOffsetSec: 1200
  },
  {
    noradId: 25994,
    name: 'Terra 地球观测卫星',
    colorHex: 0x60a5fa,
    cssColor: '#93c5fd',
    orbitRadius: 1.092,
    fallbackIncDeg: 98.2,
    fallbackPeriodMin: 98.9,
    fallbackAltKm: 705,
    phaseOffsetSec: 4100
  },
  {
    noradId: 49260,
    name: '陆地卫星9号 (Landsat 9)',
    colorHex: 0xa3e635,
    cssColor: '#bef264',
    orbitRadius: 1.095,
    fallbackIncDeg: 98.2,
    fallbackPeriodMin: 98.9,
    fallbackAltKm: 705,
    phaseOffsetSec: 1700
  }
];

/**
 * Fetches live NORAD TLEs for all famous Earth-orbiting space telescopes & science spacecraft.
 */
export async function fetchFamousSpacecraftElements(): Promise<TrackedSpacecraftState[]> {
  await Promise.all(
    FAMOUS_SPACECRAFT.map(async (meta) => {
      const tle = await fetchLiveTLE(meta.noradId);
      if (tle) {
        satrecCache[meta.noradId] = {
          satrec: satellite.twoline2satrec(tle.line1, tle.line2),
          live: true
        };
      }
    })
  );
  return getPropagatedSpacecraftStates(new Date());
}

export function getPropagatedSpacecraftStates(now: Date): TrackedSpacecraftState[] {
  return FAMOUS_SPACECRAFT.map((meta) => {
    ensureSatrecFromCache(meta.noradId);
    const entry = satrecCache[meta.noradId];
    if (entry) {
      const state = propagateWithSGP4(entry.satrec, now, entry.live);
      if (state) return { meta, state };
    }

    const periodSec = meta.fallbackPeriodMin * 60;
    const inc = meta.fallbackIncDeg * DEG2RAD;
    const sec = now.getTime() / 1000 + meta.phaseOffsetSec;
    const u = ((sec % periodSec) / periodSec) * Math.PI * 2;
    const lat = Math.asin(Math.sin(inc) * Math.sin(u)) * RAD2DEG;
    const earthRot = ((sec % 86164) / 86164) * 360;
    const lon =
      (((Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * RAD2DEG - earthRot + meta.noradId % 360) % 360) + 540) %
        360 -
      180;
    return {
      meta,
      state: {
        lat,
        lon,
        altitudeKm: meta.fallbackAltKm,
        velocityKmh: 27200,
        timestamp: now.getTime(),
        live: false,
        track: buildOrbitTrack(lat, lon, meta.fallbackIncDeg, meta.fallbackPeriodMin, Math.cos(u) >= 0)
      }
    };
  });
}
