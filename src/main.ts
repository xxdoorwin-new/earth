import './style.css';
import {
  fetchFamousSpacecraftElements,
  fetchISSPosition,
  fetchTiangongElements,
  getPropagatedISSState,
  getPropagatedSpacecraftStates,
  getPropagatedTiangongState
} from './astronomy';
import { EarthScene } from './earthScene';
import {
  fetchAirQuality,
  fetchEarthquakes,
  fetchNaturalEvents,
  loadSubseaNetwork,
  type CityAQI,
  type EarthquakeEvent,
  type NaturalEvent
} from './ecologyService';
import { fetchLiveFlights, type FlightAircraft, type FlightSnapshot } from './flightService';
import { HudManager } from './hud';
import {
  loadSatelliteConstellations,
  propagateSatellites,
  type TrackedSatellite
} from './satelliteService';
import { DEFAULT_CONFIG, type AppConfig, type ISSState, type WeatherGrid } from './types';
import { fetchLiveWeatherGrid, generateFallbackWeatherGrid } from './weatherService';

const CONFIG_STORAGE_KEY = 'earth_wallpaper_config_v1';

function loadInitialConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      layers: {
        ...DEFAULT_CONFIG.layers,
        ...(parsed.layers ?? {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

function saveConfig(cfg: AppConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage errors
  }
}

async function bootstrap(): Promise<void> {
  const earthCanvas = document.getElementById('earth-canvas') as HTMLCanvasElement;
  const labelsCanvas = document.getElementById('labels-canvas') as HTMLCanvasElement;

  let config = loadInitialConfig();
  let weatherGrid: WeatherGrid = generateFallbackWeatherGrid(new Date());
  let issState: ISSState = getPropagatedISSState(new Date());
  let tiangongState: ISSState = getPropagatedTiangongState(new Date());
  let flightSnapshot: FlightSnapshot = { aircraft: [], updatedAt: 0, source: 'cache' };
  let trackedSatellites: TrackedSatellite[] = [];
  let satellitesLoading = false;
  let earthquakes: EarthquakeEvent[] = [];
  let naturalEvents: NaturalEvent[] = [];
  let geologyLoading = false;
  let cityAQIs: CityAQI[] = [];
  let aqiLoading = false;
  let subseaLoaded = false;
  let subseaLoading = false;

  const scene = new EarthScene(earthCanvas, labelsCanvas, config, weatherGrid);
  scene.updateISS(issState);
  scene.updateTiangong(tiangongState);

  const syncHud = () => {
    hud.update(
      config,
      scene.getLatestMoonInfo(),
      weatherGrid,
      issState,
      tiangongState,
      scene.isUsingLiveSatelliteClouds(),
      flightSnapshot.aircraft.length,
      trackedSatellites.length
    );
  };

  const ensureSatellitesLoaded = () => {
    if (satellitesLoading || trackedSatellites.length > 0) return;
    satellitesLoading = true;
    void loadSatelliteConstellations((list) => {
      trackedSatellites = list;
      scene.updateSatellites(trackedSatellites);
      syncHud();
    }).finally(() => {
      satellitesLoading = false;
    });
  };

  const ensureGeologyLoaded = (force = false) => {
    if (geologyLoading || (!force && earthquakes.length > 0)) return;
    geologyLoading = true;
    void Promise.all([fetchEarthquakes(), fetchNaturalEvents()])
      .then(([eqs, evs]) => {
        earthquakes = eqs;
        naturalEvents = evs;
        scene.updateGeology(earthquakes, naturalEvents);
      })
      .finally(() => {
        geologyLoading = false;
      });
  };

  const ensureAQILoaded = (force = false) => {
    if (aqiLoading || (!force && cityAQIs.length > 0)) return;
    aqiLoading = true;
    void fetchAirQuality()
      .then((list) => {
        cityAQIs = list;
        scene.updateAirQuality(cityAQIs);
      })
      .finally(() => {
        aqiLoading = false;
      });
  };

  const ensureSubseaLoaded = () => {
    if (subseaLoaded || subseaLoading) return;
    subseaLoading = true;
    void loadSubseaNetwork()
      .then((data) => {
        subseaLoaded = true;
        scene.updateSubseaNetwork(data);
      })
      .finally(() => {
        subseaLoading = false;
      });
  };

  const applyConfig = (next: AppConfig) => {
    config = {
      ...config,
      ...next,
      layers: {
        ...config.layers,
        ...(next.layers ?? {})
      }
    };
    saveConfig(config);
    scene.applyConfig(config);
    if (config.layers.satellites) {
      ensureSatellitesLoaded();
      if (trackedSatellites.length > 0) {
        propagateSatellites(trackedSatellites, new Date());
        scene.updateSatellites(trackedSatellites);
      }
    }
    if (config.layers.geology) ensureGeologyLoaded();
    if (config.layers.airQuality) ensureAQILoaded();
    if (config.layers.subseaAndShipping) ensureSubseaLoaded();
    if (config.displayMode === 'wallpaper') scene.clearProbe();
    hud.renderPreviewControls(config);
    syncHud();
  };

  const refreshWeather = async (force = false) => {
    if (force) {
      scene.refreshLiveSatelliteClouds();
    }
    try {
      weatherGrid = await fetchLiveWeatherGrid(force);
      scene.applyWeatherGrid(weatherGrid);
      syncHud();
    } catch {
      // Keep fallback or cached weather grid seamlessly
    }
  };

  const refreshFlights = async () => {
    try {
      flightSnapshot = await fetchLiveFlights();
      scene.updateFlights(flightSnapshot);
      syncHud();
    } catch {
      // Keep previous snapshot
    }
  };

  const hud = new HudManager(
    applyConfig,
    () => {
      void refreshWeather(true);
      if (config.layers.geology) ensureGeologyLoaded(true);
      if (config.layers.airQuality) ensureAQILoaded(true);
    },
    () => scene.clearProbe()
  );

  scene.setOnProbeChange((info) => hud.renderProbe(info));

  // Expose IPC hooks for native C# WebView2 host (System Tray menu, fullscreen auto-pause, native flight proxy)
  const win = window as unknown as {
    applyWallpaperConfig?: (partial: Partial<AppConfig>) => void;
    setWallpaperPaused?: (paused: boolean) => void;
    refreshWallpaperWeather?: () => void;
    receiveLiveFlights?: (aircraft: FlightAircraft[], source?: string) => void;
    chrome?: { webview?: { postMessage: (msg: string) => void } };
  };

  win.receiveLiveFlights = (aircraft: FlightAircraft[], source = 'adsb-lol') => {
    if (!Array.isArray(aircraft) || aircraft.length === 0) return;
    flightSnapshot = {
      aircraft,
      updatedAt: Date.now(),
      source: source === 'opensky' ? 'opensky' : 'adsb-lol'
    };
    scene.updateFlights(flightSnapshot);
    syncHud();
  };

  win.applyWallpaperConfig = (partial: Partial<AppConfig>) => {
    applyConfig({
      ...config,
      ...partial,
      layers: {
        ...config.layers,
        ...(partial.layers ?? {})
      }
    });
  };

  win.setWallpaperPaused = (paused: boolean) => {
    config = { ...config, paused };
    scene.applyConfig(config);
  };

  win.refreshWallpaperWeather = () => {
    void refreshWeather(true);
  };

  window.addEventListener('resize', () => scene.resize());

  // Initial render & preview panel
  hud.renderPreviewControls(config);
  syncHud();
  scene.start();

  // Notify C# host that frontend is ready so it can sync saved tray settings
  win.chrome?.webview?.postMessage(JSON.stringify({ type: 'ready' }));

  // Fetch live Open-Meteo global weather + real satellite clouds immediately, auto-refresh every 15 minutes
  void refreshWeather(false);
  setInterval(() => {
    void refreshWeather(true);
    if (config.layers.geology) ensureGeologyLoaded(true);
    if (config.layers.airQuality) ensureAQILoaded(true);
  }, 15 * 60 * 1000);

  // In standalone browser preview, fetch flights via JS; in C# host, native backend pushes CORS-free live flights
  if (!win.chrome?.webview) {
    void refreshFlights();
    setInterval(() => {
      if (!config.paused && config.layers.flights) {
        void refreshFlights();
      }
    }, 2 * 60 * 1000);
  }

  // Fetch live NORAD TLE for ISS & Tiangong immediately, refresh every 2 hours (SGP4 propagates every 1s)
  const syncISS = async () => {
    issState = await fetchISSPosition();
    scene.updateISS(issState);
    syncHud();
  };
  const syncTiangong = async () => {
    tiangongState = await fetchTiangongElements();
    scene.updateTiangong(tiangongState);
    syncHud();
  };
  const syncFamousCraft = async () => {
    const list = await fetchFamousSpacecraftElements();
    scene.updateFamousSpacecraft(list);
  };
  void syncISS();
  void syncTiangong();
  void syncFamousCraft();
  setInterval(() => {
    void syncISS();
    void syncTiangong();
    void syncFamousCraft();
  }, 2 * 60 * 60 * 1000);

  setInterval(() => {
    if (!config.paused) {
      const now = new Date();
      issState = getPropagatedISSState(now);
      tiangongState = getPropagatedTiangongState(now);
      scene.updateISS(issState);
      scene.updateTiangong(tiangongState);
      if (config.layers.iss) {
        scene.updateFamousSpacecraft(getPropagatedSpacecraftStates(now));
      }
      if (config.layers.satellites && trackedSatellites.length > 0) {
        propagateSatellites(trackedSatellites, now);
        scene.updateSatellites(trackedSatellites);
      }
      syncHud();
    }
  }, 1000);
}

void bootstrap();
