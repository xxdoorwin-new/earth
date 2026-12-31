export interface LayerConfig {
  dayNight: boolean;
  cityLights: boolean;
  temperature: boolean;
  windParticles: boolean;
  cloudsAndRain: boolean;
  geoLabels: boolean;
  riversAndMountains: boolean;
  graticule: boolean;
  aurora: boolean;
  iss: boolean;
  satellites: boolean;
  flights: boolean;
  geology: boolean;
  oceanCurrents: boolean;
  airQuality: boolean;
  birdMigration: boolean;
  subseaAndShipping: boolean;
  population: boolean;
  wildlife: boolean;
  countryGdp: boolean;
  minerals: boolean;
  agricultureAndFishery: boolean;
  civilizations: boolean;
  humanGroups: boolean;
  religions: boolean;
  industries: boolean;
  tourism: boolean;
  chunyun: boolean;
  worldCuisine: boolean;
  transport: boolean;
  britishCommonwealth: boolean;
  worldLanguages: boolean;
  precipitationContours: boolean;
  moon: boolean;
  hud: boolean;
}

export interface AppConfig {
  /** Selected timezone offset in hours, e.g. 8 for UTC+8 (East 8th District) */
  timezoneOffset: number;
  /** Optional label for the selected timezone */
  timezoneLabel: string;
  /** Mode: 'fixed' keeps timezone centered; 'rotate' auto-rotates like a globe */
  rotationMode: 'fixed' | 'rotate';
  /** Degrees per second when rotationMode === 'rotate' */
  rotationSpeed: number;
  /** Target FPS limit to keep GPU/CPU usage low */
  fpsLimit: number;
  /** Temperature overlay opacity (0..1) */
  temperatureOpacity: number;
  /** Cloud overlay opacity (0..1) */
  cloudOpacity: number;
  /** Wind particle density multiplier (0.3..1.5) */
  windDensity: number;
  /** Pause rendering (e.g. when fullscreen app is detected) */
  paused: boolean;
  /** Display layer mode synced from Windows host */
  displayMode: 'wallpaper' | 'foreground';
  /** UI language code (e.g. 'zh-CN', 'en', 'de', 'fr', 'es', 'ja', 'ko', 'ar', 'ru', ...) */
  language: string;
  /** Layer toggles - all enabled by default */
  layers: LayerConfig;
}

export const DEFAULT_CONFIG: AppConfig = {
  timezoneOffset: 8,
  timezoneLabel: '东八区 UTC+8',
  rotationMode: 'fixed',
  rotationSpeed: 2.5,
  fpsLimit: 30,
  temperatureOpacity: 0.20,
  cloudOpacity: 0.42,
  windDensity: 1.0,
  paused: false,
  displayMode: 'wallpaper',
  language: 'en',
  layers: {
    dayNight: true,
    cityLights: true,
    temperature: true,
    windParticles: true,
    cloudsAndRain: true,
    geoLabels: true,
    riversAndMountains: true,
    graticule: true,
    aurora: true,
    iss: true,
    satellites: false,
    flights: false,
    geology: false,
    oceanCurrents: false,
    airQuality: false,
    birdMigration: false,
    subseaAndShipping: false,
    population: false,
    wildlife: false,
    countryGdp: false,
    minerals: false,
    agricultureAndFishery: false,
    civilizations: false,
    humanGroups: false,
    religions: false,
    industries: false,
    tourism: false,
    chunyun: false,
    worldCuisine: false,
    transport: false,
    britishCommonwealth: false,
    worldLanguages: false,
    precipitationContours: false,
    moon: true,
    hud: true
  }
};

export interface WeatherGridPoint {
  lat: number;
  lon: number;
  tempC: number;
  windSpeedMs: number;
  windDirDeg: number; // meteorological direction (from which wind blows)
  cloudCover: number; // 0..100
  precipitationMm: number; // mm/h
}

export interface WeatherGrid {
  /** Sorted latitudes from +90 down to -90 */
  lats: number[];
  /** Sorted longitudes from -180 to +180 */
  lons: number[];
  /** Row-major grid [latIdx * lons.length + lonIdx] */
  tempC: Float32Array;
  /** Eastward wind component u (m/s) */
  windU: Float32Array;
  /** Northward wind component v (m/s) */
  windV: Float32Array;
  /** Cloud cover 0..1 */
  clouds: Float32Array;
  /** Precipitation intensity 0..1 (normalized) */
  rain: Float32Array;
  /** Raw precipitation mm/h */
  precipMm: Float32Array;
  updatedAt: number;
  source: 'open-meteo' | 'model-fallback';
}

export interface SubsolarPoint {
  lat: number; // declination in degrees
  lon: number; // subsolar longitude in degrees (-180..180)
}

export interface MoonInfo {
  /** Phase fraction 0..1 (0=New, 0.25=First Quarter, 0.5=Full, 0.75=Last Quarter) */
  phase: number;
  /** Illuminated fraction 0..1 */
  illumination: number;
  /** Lunar age in days (0..29.53) */
  ageDays: number;
  /** Chinese phase name */
  phaseNameZh: string;
  /** Sun direction vector relative to Moon in view space */
  sunAngleRad: number;
  /** Orientation tilt based on observer latitude */
  tiltRad: number;
}

export interface LunarCalendarInfo {
  lunarMonthDay: string; // e.g. 腊月十二
  ganZhiYear: string; // e.g. 丙午年
  zodiac: string; // e.g. 马
  solarTerm: string; // e.g. 冬至 or 距小寒 6天
  weekdayZh: string;
  dateStr: string;
  timeStr: string;
}

export interface ISSState {
  lat: number;
  lon: number;
  altitudeKm: number;
  velocityKmh: number;
  timestamp: number;
  live: boolean;
  /** Predicted orbit track points [lat, lon][] */
  track: Array<[number, number]>;
}

export interface EarthProbeInfo {
  lat: number;
  lon: number;
  tempC: number;
  windSpeedMs: number;
  windDirZh: string;
  cloudPct: number;
  precipMm: number;
  solarTimeStr: string;
  isDaylight: boolean;
  nearestCity: string;
  nearestCityDistKm: number;
}
