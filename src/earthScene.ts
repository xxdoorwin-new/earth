import * as THREE from 'three';
import {
  FAMOUS_SPACECRAFT,
  getMoonInfo,
  getSubsolarPoint,
  type TrackedSpacecraftState
} from './astronomy';
import {
  aqiToColor,
  BIRD_FLYWAYS,
  ECOLOGY_ROUTES,
  OCEAN_CURRENTS,
  TECTONIC_PLATES,
  type CityAQI,
  type EarthquakeEvent,
  type NaturalEvent,
  type SubseaNetworkData
} from './ecologyService';
import {
  advanceFlights,
  fetchFlightRoute,
  getCachedFlightRoute,
  type FlightAircraft,
  type FlightRouteInfo,
  type FlightSnapshot
} from './flightService';
import { MAJOR_CITIES, MAJOR_MOUNTAINS, MAJOR_RIVERS } from './geoData';
import { trGlobe } from './globeL10n';
import {
  CHUNYUN_FLOWS,
  CHUNYUN_HUBS,
  CIVILIZATION_NODES,
  COMMONWEALTH_NODES,
  HUMAN_GROUP_REGIONS,
  INDUSTRY_HUBS,
  RELIGION_REGIONS,
  SILK_ROAD_PATHS,
  TOURISM_FLOWS,
  TOURISM_SPOTS,
  WORLD_CUISINES,
  WORLD_LANGUAGES
} from './humanityData';
import { altitudeKmToGlobeRadius, type TrackedSatellite } from './satelliteService';
import {
  AGRI_FISHERY_ITEMS,
  COUNTRY_GDPS,
  MINERAL_DEPOSITS,
  POPULATION_CLUSTERS,
  WILDLIFE_HABITATS
} from './thematicData';
import {
  TRANSPORT_HUBS,
  WORLD_HIGHWAYS,
  WORLD_RAILWAYS
} from './transportData';
import {
  buildPrecipitationIsohyets,
  PRECIP_LANDMARKS,
  type IsohyetSegmentBatch
} from './precipitationContours';
import type { AppConfig, EarthProbeInfo, ISSState, MoonInfo, WeatherGrid } from './types';
import { buildWeatherTextures, sampleWeather } from './weatherService';

const DEG2RAD = Math.PI / 180;
const EARTH_RADIUS = 1.0;

/**
 * Converts geographic (lat, lon) in degrees to 3D position on Three.js SphereGeometry.
 */
export function latLonToVec3(lat: number, lon: number, radius = EARTH_RADIUS, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = (90 - lat) * DEG2RAD;
  const lambda = (lon + 180) * DEG2RAD;
  const sinPhi = Math.sin(phi);
  out.set(
    -radius * sinPhi * Math.cos(lambda),
    radius * Math.cos(phi),
    radius * sinPhi * Math.sin(lambda)
  );
  return out;
}

/**
 * Computes the Y-rotation angle that faces `centerLonDeg` toward the camera (+Z).
 */
function lonToCenterRotationY(centerLonDeg: number): number {
  const lambda = (centerLonDeg + 180) * DEG2RAD;
  return -Math.atan2(-Math.cos(lambda), Math.sin(lambda));
}

const WIND_TRAIL_POINTS = 9; // 8 smooth curved segments per Windy-style silky comet streak

interface WindParticle {
  lat: number;
  lon: number;
  age: number;
  maxAge: number;
  speed: number;
  /** Ring/history of [lat, lon] points from head (index 0) to tail */
  histLat: Float32Array;
  histLon: Float32Array;
  sampleAccum: number;
}

interface RainDrop {
  lat: number;
  lon: number;
  phase: number;
  speed: number;
}

export class EarthScene {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private labelsCanvas: HTMLCanvasElement;
  private labelsCtx: CanvasRenderingContext2D;

  private earthGroup = new THREE.Group();
  private earthMesh!: THREE.Mesh;
  private earthUniforms!: Record<string, THREE.IUniform>;
  private cloudMesh!: THREE.Mesh;
  private cloudUniforms!: Record<string, THREE.IUniform>;
  private atmosphereMesh!: THREE.Mesh;
  private atmosphereUniforms!: Record<string, THREE.IUniform>;

  private graticuleGroup = new THREE.Group();
  private geoLinesGroup = new THREE.Group();
  private auroraGroup = new THREE.Group();
  private auroraUniforms!: Record<string, THREE.IUniform>;

  private windLines!: THREE.LineSegments;
  private windParticles: WindParticle[] = [];
  private windMaxCount = 5000;

  private rainLines!: THREE.LineSegments;
  private rainDrops: RainDrop[] = [];
  private rainMaxCount = 650;

  private issGroup = new THREE.Group();
  private issOrbitLine!: THREE.Line;
  private issMarker!: THREE.Mesh;
  private issPulseRing!: THREE.Mesh;
  private issState: ISSState | null = null;

  private tiangongOrbitLine!: THREE.Line;
  private tiangongMarker!: THREE.Mesh;
  private tiangongPulseRing!: THREE.Mesh;
  private tiangongState: ISSState | null = null;
  private famousCraftNodes: Map<number, { orbit: THREE.Line; marker: THREE.Mesh; ring: THREE.Mesh }> = new Map();
  private famousCraftStates: TrackedSpacecraftState[] = [];
  private flightSnapshot: FlightSnapshot = { aircraft: [], updatedAt: 0, source: 'cache' };

  private satellitePoints!: THREE.Points;
  private trackedSatellites: TrackedSatellite[] = [];

  private geologyGroup = new THREE.Group();
  private earthquakes: EarthquakeEvent[] = [];
  private naturalEvents: NaturalEvent[] = [];
  private cityAQIs: CityAQI[] = [];

  private oceanCurrentsGroup = new THREE.Group();
  private currentFlowSplines: Array<{ curve: THREE.CatmullRomCurve3; isWarm: boolean; name: string }> = [];
  private currentFlowRibbons!: THREE.LineSegments;

  private birdMigrationGroup = new THREE.Group();
  private flywaySplines: THREE.CatmullRomCurve3[] = [];
  private flywayDots!: THREE.Points;

  private subseaShippingGroup = new THREE.Group();
  private subseaCablesMesh: THREE.LineSegments | null = null;
  private subseaNodesMesh: THREE.Points | null = null;
  private subseaNetwork: SubseaNetworkData | null = null;

  private populationGroup = new THREE.Group();
  private countryGdpGroup = new THREE.Group();
  private mineralPoints!: THREE.Points;
  private agriFisheryPoints!: THREE.Points;
  private civilizationGroup = new THREE.Group();
  private industryPoints!: THREE.Points;
  private tourismGroup = new THREE.Group();
  private tourismArcCurves: Array<{ curve: THREE.QuadraticBezierCurve3; label: string; primary?: boolean }> = [];
  private tourismFlowDots!: THREE.Points;

  private chunyunGroup = new THREE.Group();
  private chunyunArcCurves: Array<{ curve: THREE.QuadraticBezierCurve3; weight: number }> = [];
  private chunyunFlowDots!: THREE.Points;
  private transportGroup = new THREE.Group();
  private commonwealthGroup = new THREE.Group();
  private precipContoursGroup = new THREE.Group();
  private precipIsohyets: IsohyetSegmentBatch[] = [];

  private probePin!: THREE.Mesh;
  private raycaster = new THREE.Raycaster();
  private pointerDownX = 0;
  private pointerDownY = 0;
  private onProbeChange: ((info: EarthProbeInfo | null) => void) | null = null;

  private moonGroup = new THREE.Group();
  private moonMesh!: THREE.Mesh;
  private moonUniforms!: Record<string, THREE.IUniform>;
  private lastMoonInfo: MoonInfo | null = null;

  private starField!: THREE.Points;

  private config: AppConfig;
  private weatherGrid: WeatherGrid;
  private tempTexture: THREE.DataTexture | null = null;
  private cloudRainTexture: THREE.DataTexture | null = null;
  private liveSatCloudTexture: THREE.Texture | null = null;
  private hasLiveSatCloud = false;

  private currentRotY = 0;
  private currentRotX = 0.22;
  private targetCamZ = 4.05;
  private defaultCamZ = 4.05;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private isWebViewHost = false;
  private animFrameId = 0;
  private lastRenderTime = 0;
  private elapsedSec = 0;
  private flightAdvanceAccum = 0;
  private visibleFlights: Array<{ ac: FlightAircraft; sx: number; sy: number }> = [];
  private hoveredFlight: FlightAircraft | null = null;
  private hoveredCursorX = 0;
  private hoveredCursorY = 0;
  private flightTooltipEl: HTMLElement | null = null;
  private flightRouteDebounce: number | null = null;
  private sunDirLocal = new THREE.Vector3(1, 0, 0);

  constructor(
    canvas: HTMLCanvasElement,
    labelsCanvas: HTMLCanvasElement,
    config: AppConfig,
    initialWeather: WeatherGrid
  ) {
    this.config = config;
    this.weatherGrid = initialWeather;
    this.labelsCanvas = labelsCanvas;
    const ctx = labelsCanvas.getContext('2d');
    if (!ctx) throw new Error('Failed to initialize 2D labels canvas');
    // Automatically localize all on-globe 2D canvas labels (measureText & fillText) for all 20 languages
    const origMeasureText = ctx.measureText.bind(ctx);
    const origFillText = ctx.fillText.bind(ctx);
    ctx.measureText = (text: string) => origMeasureText(trGlobe(text, this.config.language));
    ctx.fillText = (text: string, x: number, y: number, maxWidth?: number) => {
      const translated = trGlobe(text, this.config.language);
      if (maxWidth !== undefined) origFillText(translated, x, y, maxWidth);
      else origFillText(translated, x, y);
    };
    this.labelsCtx = ctx;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'default'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x03060e, 1);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
    // Balanced 2K framing: Earth centered with clean margin above the Windows taskbar, room on top-left for true-scale Moon
    this.camera.position.set(0, 0.02, 4.05);
    this.camera.lookAt(0, 0.02, 0);

    this.earthGroup.position.set(0, 0.05, 0);
    // Slight realistic tilt of the camera/globe view so northern hemisphere (China/East Asia) is nicely framed
    this.earthGroup.rotation.x = this.currentRotX;
    this.currentRotY = lonToCenterRotationY(this.config.timezoneOffset * 15);
    this.earthGroup.rotation.y = this.currentRotY;
    this.scene.add(this.earthGroup);

    this.isWebViewHost = Boolean((window as unknown as { chrome?: { webview?: unknown } }).chrome?.webview);
    this.flightTooltipEl = document.getElementById('flight-tooltip');
    this.setupInteractions(canvas);

    this.buildStarField();
    this.buildEarth();
    this.buildAtmosphere();
    this.buildClouds();
    this.buildGraticule();
    this.buildRiversAndMountains();
    this.buildAurora();
    this.buildWindParticles();
    this.buildRainParticles();
    this.buildISS();
    this.buildSatellites();
    this.buildGeologyPlates();
    this.buildOceanCurrents();
    this.buildBirdMigration();
    this.buildSubseaAndShipping();
    this.buildPopulationPillars();
    this.buildCountryGdpPillars();
    this.buildMineralPoints();
    this.buildAgriFisheryPoints();
    this.buildCivilizationSilkRoad();
    this.buildIndustryPoints();
    this.buildTourismArcs();
    this.buildChunyunArcs();
    this.buildTransportNetwork();
    this.buildCommonwealthLayer();
    this.buildPrecipContoursLayer();
    this.buildProbePin();
    this.buildMoon();

    this.applyWeatherGrid(initialWeather);
    this.applyConfig(config);
    this.resize();
  }

  private isInteractive(): boolean {
    return !this.isWebViewHost || this.config.displayMode === 'foreground';
  }

  public setOnProbeChange(cb: (info: EarthProbeInfo | null) => void): void {
    this.onProbeChange = cb;
  }

  public clearProbe(): void {
    if (this.probePin) this.probePin.visible = false;
    this.onProbeChange?.(null);
  }

  private setupInteractions(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !this.isInteractive()) return;
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      this.hideFlightTooltip();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.isInteractive()) return;
      if (!this.isDragging) {
        this.handleFlightHover(e.clientX, e.clientY);
        return;
      }
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      // Scale drag sensitivity gently with zoom level so close-up panning feels precise
      const zoomFactor = this.camera.position.z / this.defaultCamZ;
      this.currentRotY += dx * 0.0046 * zoomFactor;
      this.currentRotX = Math.max(-1.35, Math.min(1.35, this.currentRotX + dy * 0.0046 * zoomFactor));
      this.earthGroup.rotation.y = this.currentRotY;
      this.earthGroup.rotation.x = this.currentRotX;
    });

    canvas.addEventListener('pointerleave', () => {
      this.hideFlightTooltip();
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
      canvas.style.cursor = this.isInteractive() ? 'grab' : 'default';

      // Short click (< 5px movement) in interactive mode triggers the Earth Probe
      if (e.type === 'pointerup' && this.isInteractive()) {
        const moveDist = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
        if (moveDist < 5) {
          this.handleProbeClick(e.clientX, e.clientY);
        }
      }
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!this.isInteractive()) return;
        e.preventDefault();
        // Smooth zoom range: 1.60 (close-up orbital view) to 6.20 (wide deep-space view)
        this.targetCamZ = Math.max(1.6, Math.min(6.2, this.targetCamZ + e.deltaY * 0.0022));
      },
      { passive: false }
    );

    // Double-click smoothly resets view back to centered timezone & default zoom
    canvas.addEventListener('dblclick', () => {
      if (!this.isInteractive()) return;
      this.currentRotX = 0.22;
      this.currentRotY = lonToCenterRotationY(this.config.timezoneOffset * 15);
      this.earthGroup.rotation.x = this.currentRotX;
      this.earthGroup.rotation.y = this.currentRotY;
      this.targetCamZ = this.defaultCamZ;
    });

    // Right-click in foreground mode pops up the exact same native settings menu as the system tray
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!this.isInteractive()) return;
      const wv = (window as unknown as { chrome?: { webview?: { postMessage: (msg: string) => void } } }).chrome?.webview;
      if (wv) {
        wv.postMessage('contextmenu');
      }
    });
  }

  private buildStarField(): void {
    const count = 1600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 25;
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;
      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.cos(theta);
      positions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);

      const tint = 0.65 + Math.random() * 0.35;
      const warm = Math.random();
      colors[i * 3] = tint * (warm > 0.75 ? 1.0 : 0.85);
      colors[i * 3 + 1] = tint * 0.92;
      colors[i * 3 + 2] = tint * (warm < 0.35 ? 1.0 : 0.9);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    this.starField = new THREE.Points(geo, mat);
    this.scene.add(this.starField);
  }

  private buildEarth(): void {
    const loader = new THREE.TextureLoader();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const loadTex = (path: string) => {
      const t = loader.load(path);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = maxAniso;
      // Keep NoColorSpace in custom ShaderMaterial so raw sRGB texture brightness is preserved
      t.colorSpace = THREE.NoColorSpace;
      return t;
    };

    const dayTex = loadTex('./textures/earth_day.jpg');
    const nightTex = loadTex('./textures/earth_night.jpg');
    const topoTex = loadTex('./textures/earth_topology.png');
    const waterTex = loadTex('./textures/earth_water.png');

    // Placeholder 1x1 texture until weather grid builds
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    blank.needsUpdate = true;

    this.earthUniforms = {
      uDayTex: { value: dayTex },
      uNightTex: { value: nightTex },
      uTopoTex: { value: topoTex },
      uWaterTex: { value: waterTex },
      uTempTex: { value: blank },
      uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
      uSunDirWorld: { value: new THREE.Vector3(1, 0, 0) },
      uDayNightEnabled: { value: 1.0 },
      uCityLightsEnabled: { value: 1.0 },
      uTempOpacity: { value: this.config.temperatureOpacity },
      uReliefEnabled: { value: 1.0 },
      uZoomSharpness: { value: 0.0 }
    };

    const vertexShader = /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocalNormal;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vLocalNormal = normalize(normal);
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `;

    const fragmentShader = /* glsl */ `
      uniform sampler2D uDayTex;
      uniform sampler2D uNightTex;
      uniform sampler2D uTopoTex;
      uniform sampler2D uWaterTex;
      uniform sampler2D uTempTex;
      uniform vec3 uSunDirLocal;
      uniform vec3 uSunDirWorld;
      uniform float uDayNightEnabled;
      uniform float uCityLightsEnabled;
      uniform float uTempOpacity;
      uniform float uReliefEnabled;
      uniform float uZoomSharpness;

      varying vec2 vUv;
      varying vec3 vLocalNormal;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vLocalNormal);
        vec3 sunDir = normalize(uSunDirLocal);

        vec3 dayColor = texture2D(uDayTex, vUv).rgb;
        // Subtle zoom-adaptive unsharp mask on 8K terrain when zoomed in close
        if (uZoomSharpness > 0.05) {
          vec2 dStep = vec2(1.0 / 8192.0, 1.0 / 4096.0);
          vec3 blur = (
            texture2D(uDayTex, vUv + vec2(dStep.x, 0.0)).rgb +
            texture2D(uDayTex, vUv - vec2(dStep.x, 0.0)).rgb +
            texture2D(uDayTex, vUv + vec2(0.0, dStep.y)).rgb +
            texture2D(uDayTex, vUv - vec2(0.0, dStep.y)).rgb
          ) * 0.25;
          dayColor = clamp(dayColor + (dayColor - blur) * (0.45 * uZoomSharpness), 0.0, 1.0);
        }
        vec3 nightColor = texture2D(uNightTex, vUv).rgb;
        float waterMask = texture2D(uWaterTex, vUv).r;

        // Real satellite mountain relief shading from topology heightmap
        vec2 texel = vec2(1.0 / 2048.0, 1.0 / 1024.0);
        float hL = texture2D(uTopoTex, vUv - vec2(texel.x, 0.0)).r;
        float hR = texture2D(uTopoTex, vUv + vec2(texel.x, 0.0)).r;
        float hD = texture2D(uTopoTex, vUv - vec2(0.0, texel.y)).r;
        float hU = texture2D(uTopoTex, vUv + vec2(0.0, texel.y)).r;
        float reliefRaw = clamp(1.0 + ((hR - hL) * 3.2 + (hU - hD) * 2.6) * (1.0 - waterMask), 0.68, 1.42);
        dayColor *= mix(1.0, reliefRaw, uReliefEnabled);

        // Enhance ocean vs land contrast: lift daytime deep-ocean trenches to rich luminous azure blue
        // so sunlit deep sea never looks like nighttime, while preserving shallow-shelf bathymetry detail
        vec3 oceanTint = pow(max(dayColor, vec3(0.001)), vec3(0.72)) * vec3(0.78, 1.12, 1.48) + vec3(0.045, 0.145, 0.285);
        vec3 landTint = pow(max(dayColor, vec3(0.001)), vec3(0.92)) * vec3(1.18, 1.16, 1.08);
        dayColor = mix(landTint, oceanTint, waterMask);

        // When temperature heatmap is enabled, softly blur & desaturate Earth's natural colors
        // into a clean neutral relief base so temperature colors stand out cleanly without clashing
        if (uTempOpacity > 0.005) {
          vec2 bStep = vec2(3.0 / 4096.0, 3.0 / 2048.0);
          vec3 softTex = (
            texture2D(uDayTex, vUv).rgb * 2.0 +
            texture2D(uDayTex, vUv + vec2(bStep.x, 0.0)).rgb +
            texture2D(uDayTex, vUv - vec2(bStep.x, 0.0)).rgb +
            texture2D(uDayTex, vUv + vec2(0.0, bStep.y)).rgb +
            texture2D(uDayTex, vUv - vec2(0.0, bStep.y)).rgb
          ) / 6.0;
          float luma = dot(softTex, vec3(0.299, 0.587, 0.114));
          vec3 neutralBase = vec3(mix(luma * 0.95 + 0.18, luma * 0.55 + 0.09, waterMask));
          float desatStrength = clamp(uTempOpacity * 3.4, 0.0, 0.92);
          dayColor = mix(dayColor, neutralBase * mix(1.0, reliefRaw, uReliefEnabled), desatStrength);
        }

        // Crisp coastline & real river edge highlight from earth_water.png
        vec2 cStep = vec2(1.2 / 1600.0, 1.2 / 800.0);
        float wL = texture2D(uWaterTex, vUv - vec2(cStep.x, 0.0)).r;
        float wR = texture2D(uWaterTex, vUv + vec2(cStep.x, 0.0)).r;
        float wD = texture2D(uWaterTex, vUv - vec2(0.0, cStep.y)).r;
        float wU = texture2D(uWaterTex, vUv + vec2(0.0, cStep.y)).r;
        float coastEdge = clamp((abs(wR - wL) + abs(wU - wD)) * 1.25, 0.0, 1.0);

        float ndotl = dot(N, sunDir);
        // Clean, natural dark-to-light day/night gradient (no artificial orange band)
        float dayFactor = uDayNightEnabled > 0.5 ? smoothstep(-0.08, 0.14, ndotl) : 1.0;

        // Bright sunlit day side
        float diffuse = uDayNightEnabled > 0.5 ? max(ndotl, 0.0) * 0.98 + 0.20 : 1.0;
        vec3 litDay = dayColor * diffuse;

        // Ocean specular glint (using uSunDirWorld — valid in fragment shader!)
        vec3 viewDirWorld = normalize(cameraPosition - vWorldPos);
        vec3 sunDirWorld = normalize(uSunDirWorld);
        vec3 halfVec = normalize(sunDirWorld + viewDirWorld);
        float spec = pow(max(dot(normalize(vWorldNormal), halfVec), 0.0), 40.0);
        litDay += vec3(0.45, 0.58, 0.75) * spec * waterMask * smoothstep(0.0, 0.25, ndotl) * 0.42;

        // Truly deep pitch-dark night hemisphere + crisp golden city lights
        vec3 nightBase = mix(dayColor * vec3(0.008, 0.011, 0.020), dayColor * vec3(0.003, 0.005, 0.012), waterMask);
        vec3 lights = nightColor * vec3(1.85, 1.42, 0.85) * uCityLightsEnabled * (1.0 - smoothstep(-0.04, 0.08, ndotl));
        vec3 nightTotal = nightBase + lights;

        vec3 baseColor = mix(nightTotal, litDay, dayFactor);

        // Blend real-time temperature heatmap cleanly over the desaturated neutral terrain base
        if (uTempOpacity > 0.005) {
          vec3 tempRgb = texture2D(uTempTex, vUv).rgb;
          float tempAlpha = clamp(uTempOpacity * 1.95, 0.0, 0.72) * dayFactor;
          baseColor = mix(baseColor, tempRgb * (0.45 + 0.55 * diffuse), tempAlpha);
        }

        // Crisp coastline highlight on day side; ultra-subtle on night side
        vec3 coastColor = mix(vec3(0.08, 0.16, 0.28), vec3(0.75, 0.92, 1.0), dayFactor);
        baseColor = mix(baseColor, coastColor, coastEdge * mix(0.04, 0.36, dayFactor) * uReliefEnabled);

        // Atmospheric limb scatter (bright blue on day limb, near-black on night limb)
        float fresnel = pow(1.0 - max(dot(normalize(vWorldNormal), viewDirWorld), 0.0), 3.2);
        vec3 limbColor = mix(vec3(0.015, 0.03, 0.07), vec3(0.28, 0.58, 1.0), dayFactor);
        baseColor += limbColor * fresnel * mix(0.12, 0.42, dayFactor);

        gl_FragColor = vec4(baseColor, 1.0);
      }
    `;

    const geo = new THREE.SphereGeometry(EARTH_RADIUS, 128, 96);
    const mat = new THREE.ShaderMaterial({
      uniforms: this.earthUniforms,
      vertexShader,
      fragmentShader
    });
    this.earthMesh = new THREE.Mesh(geo, mat);
    this.earthGroup.add(this.earthMesh);
  }

  private buildAtmosphere(): void {
    this.atmosphereUniforms = {
      uSunDirWorld: { value: new THREE.Vector3(1, 0, 0) }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.atmosphereUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDirWorld;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          float rim = pow(clamp(0.66 - dot(vNormal, V), 0.0, 1.0), 3.4);
          float sunSide = smoothstep(-0.35, 0.55, dot(vNormal, normalize(uSunDirWorld)));
          vec3 col = mix(vec3(0.06, 0.15, 0.38), vec3(0.24, 0.62, 1.0), sunSide);
          gl_FragColor = vec4(col, rim * (0.35 + 0.55 * sunSide));
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    this.atmosphereMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS * 1.068, 64, 48), mat);
    this.earthGroup.add(this.atmosphereMesh);
  }

  private buildClouds(): void {
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    blank.needsUpdate = true;

    this.cloudUniforms = {
      uCloudRainTex: { value: blank },
      uLiveSatCloudTex: { value: blank },
      uHasLiveSatCloud: { value: 0.0 },
      uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
      uDayNightEnabled: { value: 1.0 },
      uOpacity: { value: this.config.cloudOpacity },
      uTime: { value: 0.0 }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.cloudUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vLocalNormal;
        void main() {
          vUv = uv;
          vLocalNormal = normalize(normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uCloudRainTex;
        uniform sampler2D uLiveSatCloudTex;
        uniform float uHasLiveSatCloud;
        uniform vec3 uSunDirLocal;
        uniform float uDayNightEnabled;
        uniform float uOpacity;
        uniform float uTime;

        varying vec2 vUv;
        varying vec3 vLocalNormal;

        void main() {
          // Sample real-time Open-Meteo precipitation/storm grid
          vec4 gridSample = texture2D(uCloudRainTex, vUv);
          float stormIntensity = gridSample.g;

          // Prefer 100% REAL global geostationary satellite cloud imagery when loaded;
          // fall back seamlessly to Open-Meteo cloud grid only if offline.
          float cloudDensity;
          float billow;
          if (uHasLiveSatCloud > 0.5) {
            float satCloud = texture2D(uLiveSatCloudTex, vUv).r;
            cloudDensity = satCloud;
            billow = satCloud;
          } else {
            vec2 driftUv = vec2(fract(vUv.x + uTime * 0.0005), vUv.y);
            vec4 fallbackSample = texture2D(uCloudRainTex, driftUv);
            cloudDensity = fallbackSample.r;
            billow = fallbackSample.b;
          }

          if (cloudDensity < 0.14) discard;

          float ndotl = dot(normalize(vLocalNormal), normalize(uSunDirLocal));
          float dayLight = uDayNightEnabled > 0.5 ? smoothstep(-0.12, 0.16, ndotl) : 1.0;

          // Crisp sunlit real satellite white clouds; active precipitation zones deepen into dark storm clouds
          float puffShade = 0.88 + 0.22 * billow;
          vec3 fairDay = vec3(0.97, 0.98, 1.0) * puffShade;
          vec3 stormDay = vec3(0.28, 0.33, 0.42) * puffShade;
          vec3 dayCloudCol = mix(fairDay, stormDay, smoothstep(0.10, 0.65, stormIntensity));

          vec3 fairNight = vec3(0.04, 0.055, 0.085) * puffShade;
          vec3 stormNight = vec3(0.02, 0.025, 0.04);
          vec3 nightCloudCol = mix(fairNight, stormNight, smoothstep(0.10, 0.65, stormIntensity));

          vec3 finalCol = mix(nightCloudCol, dayCloudCol, dayLight);

          // Crisp, solid satellite cloud opacity (clear sky stays 100% transparent)
          float alpha = smoothstep(0.14, 0.68, cloudDensity) * clamp(uOpacity * 2.2, 0.0, 0.96);
          alpha *= mix(0.45, 1.0, dayLight);
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
      transparent: true,
      depthWrite: false
    });

    this.cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS * 1.011, 80, 56), mat);
    this.earthGroup.add(this.cloudMesh);
    this.refreshLiveSatelliteClouds();
  }

  /**
   * Loads the latest real-time 2K global satellite cloud composite (EUMETSAT/NOAA/Himawari).
   */
  public refreshLiveSatelliteClouds(): void {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    // Bucket timestamp to 15-minute intervals so fresh satellite composites are fetched cleanly
    const bucket = Math.floor(Date.now() / (15 * 60 * 1000));
    const url = `https://clouds.matteason.co.uk/images/2048x1024/clouds.jpg?t=${bucket}`;
    loader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = 4;
        if (this.liveSatCloudTexture) this.liveSatCloudTexture.dispose();
        this.liveSatCloudTexture = tex;
        this.hasLiveSatCloud = true;
        this.cloudUniforms.uLiveSatCloudTex.value = tex;
        this.cloudUniforms.uHasLiveSatCloud.value = 1.0;
      },
      undefined,
      () => {
        // Keep existing satellite texture or fallback to Open-Meteo cloud grid
      }
    );
  }

  public isUsingLiveSatelliteClouds(): boolean {
    return this.hasLiveSatCloud;
  }

  private buildGraticule(): void {
    const r = EARTH_RADIUS * 1.0035;
    const normalMat = new THREE.LineBasicMaterial({
      color: 0x6ea8ff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    });
    const majorMat = new THREE.LineBasicMaterial({
      color: 0x66d9ff,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    });
    const tzMat = new THREE.LineBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });

    const addLatLine = (lat: number, mat: THREE.LineBasicMaterial) => {
      const pts: THREE.Vector3[] = [];
      for (let lon = -180; lon <= 180; lon += 4) {
        pts.push(latLonToVec3(lat, lon, r));
      }
      this.graticuleGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    };

    const addLonLine = (lon: number, mat: THREE.LineBasicMaterial) => {
      const pts: THREE.Vector3[] = [];
      for (let lat = -84; lat <= 84; lat += 4) {
        pts.push(latLonToVec3(lat, lon, r));
      }
      this.graticuleGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    };

    // Parallels
    for (let lat = -60; lat <= 60; lat += 30) {
      addLatLine(lat, lat === 0 ? majorMat : normalMat);
    }
    // Tropics & Polar Circles
    addLatLine(23.44, majorMat);
    addLatLine(-23.44, majorMat);
    addLatLine(66.56, majorMat);
    addLatLine(-66.56, majorMat);

    // Meridians every 30 deg
    for (let lon = -150; lon <= 180; lon += 30) {
      const mat = lon === 120 ? tzMat : lon === 0 ? majorMat : normalMat;
      addLonLine(lon, mat);
    }

    this.earthGroup.add(this.graticuleGroup);
  }

  private buildRiversAndMountains(): void {
    // Real high-resolution rivers & mountain relief are rendered directly in the Earth shader
    // from NASA topology & global water masks, avoiding jagged stick-figure polylines.
    this.earthGroup.add(this.geoLinesGroup);
  }

  private buildAurora(): void {
    this.auroraUniforms = {
      uTime: { value: 0 },
      uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) }
    };

    const createOvalRing = (isNorth: boolean) => {
      // Polar curtain strip centered around magnetic pole (~70 deg lat)
      const segments = 128;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      const baseLat = isNorth ? 69.5 : -69.5;
      const rBot = EARTH_RADIUS * 1.015;
      const rTop = EARTH_RADIUS * 1.072;

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const lon = -180 + t * 360;
        // Slight magnetic pole offset (North magnetic pole toward Canada/Greenland)
        const latOffset = isNorth
          ? 4.0 * Math.cos((lon + 72) * DEG2RAD)
          : 3.5 * Math.cos((lon - 138) * DEG2RAD);
        const lat = baseLat + latOffset;

        const pBot = latLonToVec3(lat, lon, rBot);
        const pTop = latLonToVec3(lat + (isNorth ? 1.5 : -1.5), lon, rTop);

        positions.push(pBot.x, pBot.y, pBot.z, pTop.x, pTop.y, pTop.z);
        uvs.push(t, 0, t, 1);

        if (i < segments) {
          const base = i * 2;
          indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);

      const mat = new THREE.ShaderMaterial({
        uniforms: this.auroraUniforms,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vLocalNormal;
          void main() {
            vUv = uv;
            vLocalNormal = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uSunDirLocal;
          varying vec2 vUv;
          varying vec3 vLocalNormal;

          void main() {
            float angle = vUv.x * 6.2831853;
            float wave1 = sin(angle * 7.0 + uTime * 0.7) * 0.5 + 0.5;
            float wave2 = sin(angle * 13.0 - uTime * 1.15 + vUv.y * 2.0) * 0.5 + 0.5;
            float curtain = pow(wave1 * 0.65 + wave2 * 0.35, 1.8);

            // Vertical fade: bright near bottom-mid, soft fade at top
            float vFade = smoothstep(0.0, 0.22, vUv.y) * pow(1.0 - vUv.y, 1.6);

            // Stronger on night side
            float ndotl = dot(normalize(vLocalNormal), normalize(uSunDirLocal));
            float nightBoost = smoothstep(0.18, -0.22, ndotl);

            vec3 green = vec3(0.12, 0.96, 0.58);
            vec3 violet = vec3(0.45, 0.24, 0.95);
            vec3 col = mix(green, violet, smoothstep(0.35, 0.92, vUv.y));

            float alpha = curtain * vFade * (0.28 + 0.72 * nightBoost) * 0.72;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      });

      return new THREE.Mesh(geo, mat);
    };

    this.auroraGroup.add(createOvalRing(true));
    this.auroraGroup.add(createOvalRing(false));
    this.earthGroup.add(this.auroraGroup);
  }

  private buildWindParticles(): void {
    const segsPerParticle = WIND_TRAIL_POINTS - 1;
    const totalSegs = this.windMaxCount * segsPerParticle;
    const positions = new Float32Array(totalSegs * 2 * 3);
    const colors = new Float32Array(totalSegs * 2 * 3);

    for (let i = 0; i < this.windMaxCount; i++) {
      const p = this.spawnWindParticle(true);
      p.age = Math.random() * p.maxAge;
      this.windParticles.push(p);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.windLines = new THREE.LineSegments(geo, mat);
    this.earthGroup.add(this.windLines);
  }

  private spawnWindParticle(prewarm = false): WindParticle {
    // Cosine-weighted latitude for uniform area distribution across land & ocean
    let lat = Math.asin(Math.random() * 1.88 - 0.94) / DEG2RAD;
    let lon = Math.random() * 360 - 180;
    const histLat = new Float32Array(WIND_TRAIL_POINTS);
    const histLon = new Float32Array(WIND_TRAIL_POINTS);
    histLat.fill(lat);
    histLon.fill(lon);

    // Pre-advect initial particles so the globe starts with dense Windy-style silky streaks on frame 1
    if (prewarm) {
      const stepDt = 0.18;
      for (let step = 0; step < WIND_TRAIL_POINTS; step++) {
        for (let k = WIND_TRAIL_POINTS - 1; k > 0; k--) {
          histLat[k] = histLat[k - 1];
          histLon[k] = histLon[k - 1];
        }
        const w = sampleWeather(this.weatherGrid, lat, lon);
        const speed = Math.hypot(w.u, w.v);
        const boost = speed < 4.0 && speed > 0.05 ? 4.0 / speed : 1.0;
        const cosLat = Math.max(0.25, Math.cos(lat * DEG2RAD));
        lat = Math.max(-83, Math.min(83, lat + w.v * boost * 0.40 * stepDt));
        lon += (w.u * boost * 0.40 * stepDt) / cosLat;
        if (lon > 180) lon -= 360;
        else if (lon < -180) lon += 360;
        histLat[0] = lat;
        histLon[0] = lon;
      }
    }

    return {
      lat,
      lon,
      age: 0,
      maxAge: 5.5 + Math.random() * 4.5,
      speed: 5,
      histLat,
      histLon,
      sampleAccum: 0
    };
  }

  private updateWindParticles(dt: number): void {
    if (!this.config.layers.windParticles) return;

    const posAttr = this.windLines.geometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = this.windLines.geometry.getAttribute('color') as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const colArr = colAttr.array as Float32Array;

    // Render cleanly above cloud layer so dense global flow patterns stay crisp
    const r = EARTH_RADIUS * 1.022;
    const segsPerParticle = WIND_TRAIL_POINTS - 1;
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const activeCount = Math.min(
      this.windMaxCount,
      Math.round(this.windMaxCount * Math.max(0.25, Math.min(1.0, this.config.windDensity)))
    );

    // 8 smooth curved segments × 0.18s = 1.44s silky Windy-style tail (~2.5°–8° arc)
    const sampleInterval = 0.18;

    for (let i = 0; i < this.windMaxCount; i++) {
      const p = this.windParticles[i];
      const particleSegOffset = i * segsPerParticle;

      if (i >= activeCount) {
        const startIdx = particleSegOffset * 6;
        posArr.fill(0, startIdx, startIdx + segsPerParticle * 6);
        continue;
      }

      p.age += dt;
      if (p.age >= p.maxAge || Math.abs(p.lat) > 82) {
        const fresh = this.spawnWindParticle(false);
        p.lat = fresh.lat;
        p.lon = fresh.lon;
        p.age = 0;
        p.maxAge = fresh.maxAge;
        p.histLat.fill(fresh.lat);
        p.histLon.fill(fresh.lon);
        p.sampleAccum = 0;
      }

      const w = sampleWeather(this.weatherGrid, p.lat, p.lon);
      const speed = Math.hypot(w.u, w.v);
      p.speed = speed;
      const boost = speed < 4.0 && speed > 0.05 ? 4.0 / speed : 1.0;

      const cosLat = Math.max(0.25, Math.cos(p.lat * DEG2RAD));
      const scale = 0.40 * dt * boost;
      p.lat = Math.max(-83, Math.min(83, p.lat + w.v * scale));
      p.lon += (w.u * scale) / cosLat;
      if (p.lon > 180) p.lon -= 360;
      else if (p.lon < -180) p.lon += 360;

      // Shift trail history when interval elapses; always keep head [0] at current position
      p.sampleAccum += dt;
      if (p.sampleAccum >= sampleInterval) {
        p.sampleAccum -= sampleInterval;
        for (let k = WIND_TRAIL_POINTS - 1; k > 0; k--) {
          p.histLat[k] = p.histLat[k - 1];
          p.histLon[k] = p.histLon[k - 1];
        }
      }
      p.histLat[0] = p.lat;
      p.histLon[0] = p.lon;

      // Smooth fade in & out over lifetime
      const lifeRatio = p.age / p.maxAge;
      const lifeFade = Math.sin(lifeRatio * Math.PI);
      const intensity = Math.min(1, speed / 15);

      // Windy-style airy luminous white/ice-white streaks (subtle warm tint for strong jet streams)
      const rCol = 0.86 + intensity * 0.14;
      const gCol = 0.95 - intensity * 0.03;
      const bCol = 1.0 - intensity * 0.14;

      for (let s = 0; s < segsPerParticle; s++) {
        const base = (particleSegOffset + s) * 6;
        const lat0 = p.histLat[s];
        const lon0 = p.histLon[s];
        const lat1 = p.histLat[s + 1];
        const lon1 = p.histLon[s + 1];

        // Skip antimeridian jump so streamlines never cut across the globe
        if (Math.abs(lon1 - lon0) > 60) {
          posArr[base] = posArr[base + 1] = posArr[base + 2] = 0;
          posArr[base + 3] = posArr[base + 4] = posArr[base + 5] = 0;
          continue;
        }

        latLonToVec3(lat0, lon0, r, vA);
        latLonToVec3(lat1, lon1, r, vB);

        posArr[base] = vA.x;
        posArr[base + 1] = vA.y;
        posArr[base + 2] = vA.z;
        posArr[base + 3] = vB.x;
        posArr[base + 4] = vB.y;
        posArr[base + 5] = vB.z;

        // Crisp glowing head tapering smoothly to invisible gossamer tail
        const t0 = Math.pow(1 - s / segsPerParticle, 1.75) * lifeFade;
        const t1 = Math.pow(1 - (s + 1) / segsPerParticle, 1.75) * lifeFade;

        colArr[base] = rCol * t0;
        colArr[base + 1] = gCol * t0;
        colArr[base + 2] = bCol * t0;
        colArr[base + 3] = rCol * t1;
        colArr[base + 4] = gCol * t1;
        colArr[base + 5] = bCol * t1;
      }
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  private buildRainParticles(): void {
    const positions = new Float32Array(this.rainMaxCount * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.rainLines = new THREE.LineSegments(geo, mat);
    this.earthGroup.add(this.rainLines);
  }

  private rebuildRainSpawnPoints(): void {
    this.rainDrops = [];
    // Collect grid regions with significant precipitation
    const wetZones: Array<{ lat: number; lon: number; intensity: number }> = [];
    const nLat = this.weatherGrid.lats.length;
    const nLon = this.weatherGrid.lons.length - 1;

    for (let r = 0; r < nLat; r++) {
      for (let c = 0; c < nLon; c++) {
        const idx = r * (nLon + 1) + c;
        const rainVal = this.weatherGrid.rain[idx];
        if (rainVal > 0.18) {
          wetZones.push({
            lat: this.weatherGrid.lats[r],
            lon: this.weatherGrid.lons[c],
            intensity: rainVal
          });
        }
      }
    }

    if (wetZones.length === 0) return;

    // Scale drop count by number of active rain cells so a single storm never gets overcrowded
    const targetDrops = Math.min(this.rainMaxCount, wetZones.length * 42);
    for (let i = 0; i < targetDrops; i++) {
      const z = wetZones[Math.floor(Math.random() * wetZones.length)];
      // Gaussian circular scatter (Box-Muller) so rain falls in organic cloud-shaped patches, never rectangles
      const u1 = Math.max(1e-4, Math.random());
      const u2 = Math.random();
      const radius = Math.min(2.2, Math.sqrt(-2.0 * Math.log(u1)) * 0.65);
      const angle = u2 * Math.PI * 2;
      const lat = Math.max(-80, Math.min(80, z.lat + Math.sin(angle) * radius * 5.2));
      const lon = z.lon + Math.cos(angle) * radius * 6.5;

      this.rainDrops.push({
        lat,
        lon,
        phase: Math.random(),
        speed: 1.1 + Math.random() * 1.1
      });
    }
  }

  private updateRainParticles(dt: number): void {
    if (!this.config.layers.cloudsAndRain || this.rainDrops.length === 0) return;

    const posAttr = this.rainLines.geometry.getAttribute('position') as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const pTop = new THREE.Vector3();
    const pBot = new THREE.Vector3();

    for (let i = 0; i < this.rainMaxCount; i++) {
      const base = i * 6;
      const drop = this.rainDrops[i];
      if (!drop) {
        posArr[base] = posArr[base + 1] = posArr[base + 2] = 0;
        posArr[base + 3] = posArr[base + 4] = posArr[base + 5] = 0;
        continue;
      }
      drop.phase = (drop.phase + dt * drop.speed) % 1;
      // Radial streak falling from cloud deck (1.016) toward surface (1.001)
      const rHead = EARTH_RADIUS * (1.016 - drop.phase * 0.015);
      const rTail = rHead + 0.009;

      latLonToVec3(drop.lat, drop.lon, rTail, pTop);
      latLonToVec3(drop.lat, drop.lon, rHead, pBot);

      posArr[base] = pTop.x;
      posArr[base + 1] = pTop.y;
      posArr[base + 2] = pTop.z;
      posArr[base + 3] = pBot.x;
      posArr[base + 4] = pBot.y;
      posArr[base + 5] = pBot.z;
    }

    posAttr.needsUpdate = true;
  }

  private buildISS(): void {
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x38f2ff,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    this.issOrbitLine = new THREE.Line(new THREE.BufferGeometry(), orbitMat);
    this.issGroup.add(this.issOrbitLine);

    this.issMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.issGroup.add(this.issMarker);

    const ringGeo = new THREE.RingGeometry(0.02, 0.028, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38f2ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    this.issPulseRing = new THREE.Mesh(ringGeo, ringMat);
    this.issGroup.add(this.issPulseRing);

    // China Tiangong Space Station (CSS) in distinct warm gold-red palette
    const tgOrbitMat = new THREE.LineBasicMaterial({
      color: 0xff6b4a,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });
    this.tiangongOrbitLine = new THREE.Line(new THREE.BufferGeometry(), tgOrbitMat);
    this.issGroup.add(this.tiangongOrbitLine);

    this.tiangongMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    this.issGroup.add(this.tiangongMarker);

    const tgRingGeo = new THREE.RingGeometry(0.02, 0.028, 24);
    const tgRingMat = new THREE.MeshBasicMaterial({
      color: 0xff5a36,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    this.tiangongPulseRing = new THREE.Mesh(tgRingGeo, tgRingMat);
    this.issGroup.add(this.tiangongPulseRing);

    // Famous Earth-orbiting Space Telescopes & Science Spacecraft (Hubble, Fermi, DAMPE, HXMT, Terra, Landsat 9)
    for (const meta of FAMOUS_SPACECRAFT) {
      const orbitMat2 = new THREE.LineBasicMaterial({
        color: meta.colorHex,
        transparent: true,
        opacity: meta.noradId === 20580 ? 0.52 : 0.32,
        depthWrite: false
      });
      const orbit = new THREE.Line(new THREE.BufferGeometry(), orbitMat2);
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(meta.noradId === 20580 ? 0.012 : 0.0095, 10, 10),
        new THREE.MeshBasicMaterial({ color: meta.colorHex })
      );
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.015, 0.021, 20),
        new THREE.MeshBasicMaterial({
          color: meta.colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false
        })
      );
      this.issGroup.add(orbit);
      this.issGroup.add(marker);
      this.issGroup.add(ring);
      this.famousCraftNodes.set(meta.noradId, { orbit, marker, ring });
    }

    this.earthGroup.add(this.issGroup);
  }

  public updateISS(state: ISSState): void {
    this.issState = state;
    const r = EARTH_RADIUS * 1.062;
    const pos = latLonToVec3(state.lat, state.lon, r);
    this.issMarker.position.copy(pos);
    this.issPulseRing.position.copy(pos);
    this.issPulseRing.lookAt(pos.clone().multiplyScalar(2));

    const pts = state.track.map(([lat, lon]) => latLonToVec3(lat, lon, r));
    this.issOrbitLine.geometry.dispose();
    this.issOrbitLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  }

  public updateTiangong(state: ISSState): void {
    this.tiangongState = state;
    const r = EARTH_RADIUS * 1.058;
    const pos = latLonToVec3(state.lat, state.lon, r);
    this.tiangongMarker.position.copy(pos);
    this.tiangongPulseRing.position.copy(pos);
    this.tiangongPulseRing.lookAt(pos.clone().multiplyScalar(2));

    const pts = state.track.map(([lat, lon]) => latLonToVec3(lat, lon, r));
    this.tiangongOrbitLine.geometry.dispose();
    this.tiangongOrbitLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  }

  public updateFamousSpacecraft(list: TrackedSpacecraftState[]): void {
    this.famousCraftStates = list;
    for (const item of list) {
      const node = this.famousCraftNodes.get(item.meta.noradId);
      if (!node) continue;
      const r = EARTH_RADIUS * item.meta.orbitRadius;
      const pos = latLonToVec3(item.state.lat, item.state.lon, r);
      node.marker.position.copy(pos);
      node.ring.position.copy(pos);
      node.ring.lookAt(pos.clone().multiplyScalar(2));

      const pts = item.state.track.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      node.orbit.geometry.dispose();
      node.orbit.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    }
  }

  public updateFlights(snapshot: FlightSnapshot): void {
    this.flightSnapshot = snapshot;
  }

  private buildSatellites(): void {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(0), 3));

    const mat = new THREE.PointsMaterial({
      size: 0.026,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      sizeAttenuation: true,
      depthWrite: false
    });

    this.satellitePoints = new THREE.Points(geo, mat);
    this.satellitePoints.visible = false;
    this.earthGroup.add(this.satellitePoints);
  }

  public updateSatellites(satellites: TrackedSatellite[]): void {
    this.trackedSatellites = satellites;
    if (!this.config.layers.satellites || satellites.length === 0) return;

    const positions = new Float32Array(satellites.length * 3);
    const colors = new Float32Array(satellites.length * 3);
    const tmp = new THREE.Vector3();

    for (let i = 0; i < satellites.length; i++) {
      const s = satellites[i];
      if (!s.valid) continue;
      const r = altitudeKmToGlobeRadius(s.altitudeKm, EARTH_RADIUS);
      latLonToVec3(s.lat, s.lon, r, tmp);
      positions[i * 3] = tmp.x;
      positions[i * 3 + 1] = tmp.y;
      positions[i * 3 + 2] = tmp.z;

      // Constellation colors: BeiDou = Gold, Weather = Emerald, GPS = Sky Blue, Starlink = Ice White
      if (s.group === 'beidou') {
        colors[i * 3] = 0.99;
        colors[i * 3 + 1] = 0.78;
        colors[i * 3 + 2] = 0.22;
      } else if (s.group === 'weather') {
        colors[i * 3] = 0.22;
        colors[i * 3 + 1] = 0.88;
        colors[i * 3 + 2] = 0.62;
      } else if (s.group === 'gps') {
        colors[i * 3] = 0.38;
        colors[i * 3 + 1] = 0.68;
        colors[i * 3 + 2] = 1.0;
      } else {
        colors[i * 3] = 0.88;
        colors[i * 3 + 1] = 0.92;
        colors[i * 3 + 2] = 0.98;
      }
    }

    this.satellitePoints.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.satellitePoints.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.satellitePoints.geometry.computeBoundingSphere();
  }

  public updateGeology(earthquakes: EarthquakeEvent[], naturalEvents: NaturalEvent[]): void {
    this.earthquakes = earthquakes;
    this.naturalEvents = naturalEvents;
  }

  public updateAirQuality(aqis: CityAQI[]): void {
    this.cityAQIs = aqis;
  }

  /**
   * Renders all 735 real TeleGeography subsea fiber-optic cables in 1 single GPU draw call
   * plus all 1,930 real coastal cable landing station network nodes in 1 single Points call.
   */
  public updateSubseaNetwork(data: SubseaNetworkData): void {
    this.subseaNetwork = data;

    if (this.subseaCablesMesh) {
      this.subseaShippingGroup.remove(this.subseaCablesMesh);
      this.subseaCablesMesh.geometry.dispose();
    }
    if (this.subseaNodesMesh) {
      this.subseaShippingGroup.remove(this.subseaNodesMesh);
      this.subseaNodesMesh.geometry.dispose();
    }

    const rCable = EARTH_RADIUS * 1.0055;
    const cablePositions: number[] = [];
    const cableColors: number[] = [];
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vPrev = new THREE.Vector3();
    const vCurr = new THREE.Vector3();
    const col = new THREE.Color();

    for (const cable of data.cables) {
      try {
        col.set(cable.color);
        // Lift dark cable colors so every subsea cable glows clearly against the dark ocean
        col.offsetHSL(0, 0.15, 0.14);
      } catch {
        col.set(0x38bdf8);
      }

      for (const line of cable.lines) {
        for (let i = 0; i < line.length - 1; i++) {
          const [lon0, lat0] = line[i];
          const [lon1, lat1] = line[i + 1];
          latLonToVec3(lat0, lon0, 1.0, vA);
          latLonToVec3(lat1, lon1, 1.0, vB);

          // Subdivide long ocean spans along the spherical surface (~every 3°)
          // so trans-Pacific cables hug the globe instead of dipping inside the sphere
          const angle = vA.angleTo(vB);
          const steps = Math.max(1, Math.min(48, Math.ceil(angle / 0.052)));
          vPrev.copy(vA).multiplyScalar(rCable);

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            vCurr.copy(vA).lerp(vB, t).normalize().multiplyScalar(rCable);
            cablePositions.push(vPrev.x, vPrev.y, vPrev.z, vCurr.x, vCurr.y, vCurr.z);
            cableColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
            vPrev.copy(vCurr);
          }
        }
      }
    }

    const cableGeo = new THREE.BufferGeometry();
    cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cablePositions, 3));
    cableGeo.setAttribute('color', new THREE.Float32BufferAttribute(cableColors, 3));
    const cableMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    this.subseaCablesMesh = new THREE.LineSegments(cableGeo, cableMat);
    this.subseaShippingGroup.add(this.subseaCablesMesh);

    // 1,930 real landing station / network nodes
    const rNode = EARTH_RADIUS * 1.006;
    const nodePos = new Float32Array(data.landingPoints.length * 3);
    for (let i = 0; i < data.landingPoints.length; i++) {
      const lp = data.landingPoints[i];
      latLonToVec3(lp.lat, lp.lon, rNode, vA);
      nodePos[i * 3] = vA.x;
      nodePos[i * 3 + 1] = vA.y;
      nodePos[i * 3 + 2] = vA.z;
    }
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: 0x38f2ff,
      size: 0.015,
      transparent: true,
      opacity: 0.92,
      sizeAttenuation: true,
      depthWrite: false
    });
    this.subseaNodesMesh = new THREE.Points(nodeGeo, nodeMat);
    this.subseaShippingGroup.add(this.subseaNodesMesh);
  }

  private buildGeologyPlates(): void {
    const r = EARTH_RADIUS * 1.0042;
    const mat = new THREE.LineBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    for (const seg of TECTONIC_PLATES) {
      const pts = seg.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 4).map((p) => p.normalize().multiplyScalar(r));
      this.geologyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), mat));
    }
    this.geologyGroup.visible = false;
    this.earthGroup.add(this.geologyGroup);
  }

  private buildOceanCurrents(): void {
    const r = EARTH_RADIUS * 1.0052;
    const warmBaseMat = new THREE.LineBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    const coldBaseMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });

    for (const cur of OCEAN_CURRENTS) {
      const pts = cur.coords.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 10).map((p) => p.normalize().multiplyScalar(r));
      this.oceanCurrentsGroup.add(
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), cur.type === 'warm' ? warmBaseMat : coldBaseMat)
      );
      this.currentFlowSplines.push({ curve, isWarm: cur.type === 'warm', name: cur.name });
    }

    // Animated flowing comet-ribbons along each ocean current (8 streaks × 6 segments per current)
    const streaksPerCurrent = 8;
    const segsPerStreak = 6;
    const totalSegs = this.currentFlowSplines.length * streaksPerCurrent * segsPerStreak;
    const pos = new Float32Array(totalSegs * 2 * 3);
    const col = new Float32Array(totalSegs * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    this.currentFlowRibbons = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.oceanCurrentsGroup.add(this.currentFlowRibbons);
    this.oceanCurrentsGroup.visible = false;
    this.earthGroup.add(this.oceanCurrentsGroup);
  }

  private buildBirdMigration(): void {
    const birdMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    const insectMat = new THREE.LineBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    const mammalMat = new THREE.LineBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.86,
      depthWrite: false
    });
    const marineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });

    const r = EARTH_RADIUS * 1.011;
    const dotColors: number[] = [];
    for (const fw of BIRD_FLYWAYS) {
      const pts = fw.coords.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 10).map((p) => p.normalize().multiplyScalar(r));
      const mat =
        fw.kind === 'insect'
          ? insectMat
          : fw.kind === 'mammal'
            ? mammalMat
            : fw.kind === 'marine'
              ? marineMat
              : birdMat;
      this.birdMigrationGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), mat));
      this.flywaySplines.push(curve);

      const cr = fw.kind === 'insect' ? 1.0 : fw.kind === 'mammal' ? 1.0 : fw.kind === 'marine' ? 0.4 : 0.45;
      const cg = fw.kind === 'insect' ? 0.65 : fw.kind === 'mammal' ? 0.9 : fw.kind === 'marine' ? 0.86 : 1.0;
      const cb = fw.kind === 'insect' ? 0.3 : fw.kind === 'mammal' ? 0.3 : fw.kind === 'marine' ? 1.0 : 0.72;
      for (let b = 0; b < 7; b++) {
        dotColors.push(cr, cg, cb);
      }
    }

    // Animated migrating dots colored by animal realm (Birds=Green, Insects=Orange, Mammals=Gold, Marine=Cyan)
    const flockCount = this.flywaySplines.length * 7;
    const pos = new Float32Array(flockCount * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(dotColors, 3));
    this.flywayDots = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.023,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.birdMigrationGroup.add(this.flywayDots);
    this.birdMigrationGroup.visible = false;
    this.earthGroup.add(this.birdMigrationGroup);
  }

  private buildSubseaAndShipping(): void {
    const shipMat = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });

    const r = EARTH_RADIUS * 1.005;
    for (const route of ECOLOGY_ROUTES) {
      const pts = route.coords.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 10).map((p) => p.normalize().multiplyScalar(r));
      this.subseaShippingGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), shipMat));
    }

    this.subseaShippingGroup.visible = false;
    this.earthGroup.add(this.subseaShippingGroup);
  }

  /**
   * Builds 3D luminous vertical population pillars rising radially from major global population clusters.
   */
  private buildPopulationPillars(): void {
    const up = new THREE.Vector3(0, 1, 0);
    for (const c of POPULATION_CLUSTERS) {
      // Logarithmic pillar height so 15M..450M all look balanced and dramatic
      const h = 0.03 + Math.min(0.26, Math.sqrt(c.popM) * 0.0115);
      const radius = 0.008 + Math.min(0.012, c.popM / 18000);
      const geo = new THREE.CylinderGeometry(radius * 0.55, radius, h, 8);
      const color = c.popM >= 100 ? 0xf43f5e : c.popM >= 50 ? 0xfb923c : 0xfacc15;
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.86
      });
      const mesh = new THREE.Mesh(geo, mat);
      const dir = latLonToVec3(c.lat, c.lon, 1.0).normalize();
      mesh.position.copy(dir).multiplyScalar(EARTH_RADIUS + h * 0.5);
      mesh.quaternion.setFromUnitVectors(up, dir);
      this.populationGroup.add(mesh);
    }
    this.populationGroup.visible = false;
    this.earthGroup.add(this.populationGroup);
  }

  /**
   * Builds 3D proportional GDP pillars rising radially from top 50+ world economies.
   */
  private buildCountryGdpPillars(): void {
    const up = new THREE.Vector3(0, 1, 0);
    for (const g of COUNTRY_GDPS) {
      // Proportional height scaled smoothly with cube-root/sqrt blend so US/China tower while $0.3T+ stay visible
      const h = 0.025 + Math.min(0.32, Math.pow(g.gdpT, 0.58) * 0.044);
      const radius = g.gdpT >= 10 ? 0.016 : g.gdpT >= 3 ? 0.012 : 0.0085;
      const geo = new THREE.CylinderGeometry(radius * 0.75, radius, h, 10);
      const color =
        g.gdpT >= 10
          ? 0xfbbf24 // >$10T Gold
          : g.gdpT >= 3
            ? 0xf97316 // $3T-$10T Warm Orange
            : g.gdpT >= 1
              ? 0x22d3ee // $1T-$3T Bright Cyan
              : 0x60a5fa; // <$1T Soft Blue
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.9
      });
      const mesh = new THREE.Mesh(geo, mat);
      const dir = latLonToVec3(g.lat, g.lon, 1.0).normalize();
      mesh.position.copy(dir).multiplyScalar(EARTH_RADIUS + h * 0.5);
      mesh.quaternion.setFromUnitVectors(up, dir);
      this.countryGdpGroup.add(mesh);
    }
    this.countryGdpGroup.visible = false;
    this.earthGroup.add(this.countryGdpGroup);
  }

  private buildMineralPoints(): void {
    const pos = new Float32Array(MINERAL_DEPOSITS.length * 3);
    const col = new Float32Array(MINERAL_DEPOSITS.length * 3);
    const tmp = new THREE.Vector3();
    const r = EARTH_RADIUS * 1.007;

    for (let i = 0; i < MINERAL_DEPOSITS.length; i++) {
      const m = MINERAL_DEPOSITS[i];
      latLonToVec3(m.lat, m.lon, r, tmp);
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = tmp.y;
      pos[i * 3 + 2] = tmp.z;

      if (m.category === 'energy') {
        col[i * 3] = 0.98; col[i * 3 + 1] = 0.55; col[i * 3 + 2] = 0.15;
      } else if (m.category === 'rareEarth') {
        col[i * 3] = 0.78; col[i * 3 + 1] = 0.45; col[i * 3 + 2] = 1.0;
      } else if (m.category === 'precious') {
        col[i * 3] = 1.0; col[i * 3 + 1] = 0.86; col[i * 3 + 2] = 0.22;
      } else if (m.category === 'metal') {
        col[i * 3] = 0.22; col[i * 3 + 1] = 0.84; col[i * 3 + 2] = 0.98;
      } else {
        col[i * 3] = 0.88; col[i * 3 + 1] = 0.95; col[i * 3 + 2] = 1.0;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.mineralPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.026,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        sizeAttenuation: true,
        depthWrite: false
      })
    );
    this.mineralPoints.visible = false;
    this.earthGroup.add(this.mineralPoints);
  }

  private buildAgriFisheryPoints(): void {
    const pos = new Float32Array(AGRI_FISHERY_ITEMS.length * 3);
    const col = new Float32Array(AGRI_FISHERY_ITEMS.length * 3);
    const tmp = new THREE.Vector3();
    const r = EARTH_RADIUS * 1.007;

    for (let i = 0; i < AGRI_FISHERY_ITEMS.length; i++) {
      const item = AGRI_FISHERY_ITEMS[i];
      latLonToVec3(item.lat, item.lon, r, tmp);
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = tmp.y;
      pos[i * 3 + 2] = tmp.z;

      if (item.category === 'crop') {
        col[i * 3] = 0.96; col[i * 3 + 1] = 0.80; col[i * 3 + 2] = 0.24;
      } else if (item.category === 'fruit') {
        col[i * 3] = 0.98; col[i * 3 + 1] = 0.48; col[i * 3 + 2] = 0.56;
      } else {
        col[i * 3] = 0.20; col[i * 3 + 1] = 0.86; col[i * 3 + 2] = 0.96;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.agriFisheryPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.025,
        vertexColors: true,
        transparent: true,
        opacity: 0.94,
        sizeAttenuation: true,
        depthWrite: false
      })
    );
    this.agriFisheryPoints.visible = false;
    this.earthGroup.add(this.agriFisheryPoints);
  }

  private buildCivilizationSilkRoad(): void {
    const r = EARTH_RADIUS * 1.0055;
    const roadMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    for (const path of SILK_ROAD_PATHS) {
      const pts = path.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 8).map((p) => p.normalize().multiplyScalar(r));
      this.civilizationGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), roadMat));
    }
    this.civilizationGroup.visible = false;
    this.earthGroup.add(this.civilizationGroup);
  }

  private buildIndustryPoints(): void {
    const pos = new Float32Array(INDUSTRY_HUBS.length * 3);
    const col = new Float32Array(INDUSTRY_HUBS.length * 3);
    const tmp = new THREE.Vector3();
    const c = new THREE.Color();
    const r = EARTH_RADIUS * 1.0075;

    for (let i = 0; i < INDUSTRY_HUBS.length; i++) {
      const hub = INDUSTRY_HUBS[i];
      latLonToVec3(hub.lat, hub.lon, r, tmp);
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = tmp.y;
      pos[i * 3 + 2] = tmp.z;
      c.set(hub.color);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.industryPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.028,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        sizeAttenuation: true,
        depthWrite: false
      })
    );
    this.industryPoints.visible = false;
    this.earthGroup.add(this.industryPoints);
  }

  private buildTourismArcs(): void {
    const arcMat = new THREE.LineBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });

    for (const flow of TOURISM_FLOWS) {
      const start = latLonToVec3(flow.from[0], flow.from[1], EARTH_RADIUS * 1.006);
      const end = latLonToVec3(flow.to[0], flow.to[1], EARTH_RADIUS * 1.006);
      const dist = start.distanceTo(end);
      // Elevate control point cleanly above the globe surface to create graceful 3D tourism flight arcs
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize();
      const peakHeight = EARTH_RADIUS + Math.min(0.32, 0.06 + dist * 0.16);
      mid.multiplyScalar(peakHeight);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(36);
      this.tourismGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat));
      this.tourismArcCurves.push({ curve, label: flow.label, primary: flow.primary });
    }

    // Glowing destination dots + animated rose-gold tourist flow dots gliding from origin to destination
    const spotPos = new Float32Array(TOURISM_SPOTS.length * 3);
    const tmp = new THREE.Vector3();
    for (let i = 0; i < TOURISM_SPOTS.length; i++) {
      latLonToVec3(TOURISM_SPOTS[i].lat, TOURISM_SPOTS[i].lon, EARTH_RADIUS * 1.008, tmp);
      spotPos[i * 3] = tmp.x;
      spotPos[i * 3 + 1] = tmp.y;
      spotPos[i * 3 + 2] = tmp.z;
    }
    const spotGeo = new THREE.BufferGeometry();
    spotGeo.setAttribute('position', new THREE.BufferAttribute(spotPos, 3));
    this.tourismGroup.add(
      new THREE.Points(
        spotGeo,
        new THREE.PointsMaterial({
          color: 0xfda4af,
          size: 0.026,
          transparent: true,
          opacity: 0.96,
          sizeAttenuation: true,
          depthWrite: false
        })
      )
    );

    const flowDotCount = this.tourismArcCurves.length * 5;
    const flowGeo = new THREE.BufferGeometry();
    flowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(flowDotCount * 3), 3));
    this.tourismFlowDots = new THREE.Points(
      flowGeo,
      new THREE.PointsMaterial({
        color: 0xfef08a,
        size: 0.024,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.tourismGroup.add(this.tourismFlowDots);
    this.tourismGroup.visible = false;
    this.earthGroup.add(this.tourismGroup);
  }

  private buildChunyunArcs(): void {
    const heavyMat = new THREE.LineBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const medMat = new THREE.LineBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });

    for (const flow of CHUNYUN_FLOWS) {
      const start = latLonToVec3(flow.from[0], flow.from[1], EARTH_RADIUS * 1.006);
      const end = latLonToVec3(flow.to[0], flow.to[1], EARTH_RADIUS * 1.006);
      const dist = start.distanceTo(end);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize();
      const peakHeight = EARTH_RADIUS + Math.min(0.14, 0.025 + dist * 0.18 + flow.weight * 0.008);
      mid.multiplyScalar(peakHeight);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(28);
      this.chunyunGroup.add(
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), flow.weight >= 3 ? heavyMat : medMat)
      );
      this.chunyunArcCurves.push({ curve, weight: flow.weight });
    }

    // Glowing red-gold flowing particles along all 31 Chunyun corridors
    const dotsPerArc = 6;
    const totalDots = this.chunyunArcCurves.length * dotsPerArc;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(totalDots * 3), 3));
    this.chunyunFlowDots = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xfde047,
        size: 0.022,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.chunyunGroup.add(this.chunyunFlowDots);
    this.chunyunGroup.visible = false;
    this.earthGroup.add(this.chunyunGroup);
  }

  private buildTransportNetwork(): void {
    const railRadius = EARTH_RADIUS * 1.0068;
    const hwyRadius = EARTH_RADIUS * 1.0062;

    const railPrimaryMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const railSecMat = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const hwyPrimaryMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.86,
      depthWrite: false
    });
    const hwySecMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });

    const addSphericalCorridor = (
      points: Array<[number, number]>,
      radius: number,
      mat: THREE.LineBasicMaterial
    ) => {
      if (points.length < 2) return;
      const dense: THREE.Vector3[] = [];
      for (let i = 0; i < points.length - 1; i++) {
        const a = latLonToVec3(points[i][0], points[i][1], radius);
        const b = latLonToVec3(points[i + 1][0], points[i + 1][1], radius);
        const chord = a.distanceTo(b);
        const steps = Math.max(2, Math.ceil(chord / 0.04));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          dense.push(a.clone().lerp(b, t).normalize().multiplyScalar(radius));
        }
      }
      const last = points[points.length - 1];
      dense.push(latLonToVec3(last[0], last[1], radius));
      this.transportGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(dense), mat));
    };

    for (const rail of WORLD_RAILWAYS) {
      addSphericalCorridor(rail.points, railRadius, rail.primary ? railPrimaryMat : railSecMat);
    }
    for (const hwy of WORLD_HIGHWAYS) {
      addSphericalCorridor(hwy.points, hwyRadius, hwy.primary ? hwyPrimaryMat : hwySecMat);
    }

    // 3D Hub City Nodes
    const hubPos = new Float32Array(TRANSPORT_HUBS.length * 3);
    const hubCol = new Float32Array(TRANSPORT_HUBS.length * 3);
    const tmp = new THREE.Vector3();
    for (let i = 0; i < TRANSPORT_HUBS.length; i++) {
      const h = TRANSPORT_HUBS[i];
      latLonToVec3(h.lat, h.lon, EARTH_RADIUS * 1.0085, tmp);
      hubPos[i * 3] = tmp.x;
      hubPos[i * 3 + 1] = tmp.y;
      hubPos[i * 3 + 2] = tmp.z;
      if (h.kind === 'highway') {
        hubCol[i * 3] = 0.22; hubCol[i * 3 + 1] = 0.84; hubCol[i * 3 + 2] = 1.0;
      } else {
        hubCol[i * 3] = 1.0; hubCol[i * 3 + 1] = 0.88; hubCol[i * 3 + 2] = 0.28;
      }
    }
    const hubGeo = new THREE.BufferGeometry();
    hubGeo.setAttribute('position', new THREE.BufferAttribute(hubPos, 3));
    hubGeo.setAttribute('color', new THREE.BufferAttribute(hubCol, 3));
    this.transportGroup.add(
      new THREE.Points(
        hubGeo,
        new THREE.PointsMaterial({
          size: 0.028,
          vertexColors: true,
          transparent: true,
          opacity: 0.96,
          sizeAttenuation: true,
          depthWrite: false
        })
      )
    );

    this.transportGroup.visible = false;
    this.earthGroup.add(this.transportGroup);
  }

  private buildCommonwealthLayer(): void {
    const london = latLonToVec3(51.51, -0.13, EARTH_RADIUS * 1.008);
    const realmArcMat = new THREE.LineBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    const terrArcMat = new THREE.LineBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });

    const pos = new Float32Array(COMMONWEALTH_NODES.length * 3);
    const col = new Float32Array(COMMONWEALTH_NODES.length * 3);
    const tmp = new THREE.Vector3();

    for (let i = 0; i < COMMONWEALTH_NODES.length; i++) {
      const node = COMMONWEALTH_NODES[i];
      latLonToVec3(node.lat, node.lon, EARTH_RADIUS * 1.0085, tmp);
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = tmp.y;
      pos[i * 3 + 2] = tmp.z;

      if (node.kind === 'uk' || node.kind === 'realm') {
        col[i * 3] = 0.98; col[i * 3 + 1] = 0.80; col[i * 3 + 2] = 0.08;
      } else if (node.kind === 'territory') {
        col[i * 3] = 0.98; col[i * 3 + 1] = 0.44; col[i * 3 + 2] = 0.52;
      } else {
        col[i * 3] = 0.38; col[i * 3 + 1] = 0.65; col[i * 3 + 2] = 0.98;
      }

      if (node.kind === 'realm' || node.kind === 'territory') {
        const end = tmp.clone();
        const dist = london.distanceTo(end);
        const mid = london.clone().add(end);
        if (mid.lengthSq() < 0.001) {
          mid.set(0, 1, 0);
        } else {
          mid.normalize();
        }
        mid.multiplyScalar(EARTH_RADIUS + Math.min(0.42, 0.06 + dist * 0.22));
        const curve = new THREE.QuadraticBezierCurve3(london, mid, end);
        const pts = curve.getPoints(36);
        this.commonwealthGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            node.kind === 'realm' ? realmArcMat : terrArcMat
          )
        );
      }
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ptGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.commonwealthGroup.add(
      new THREE.Points(
        ptGeo,
        new THREE.PointsMaterial({
          size: 0.028,
          vertexColors: true,
          transparent: true,
          opacity: 0.96,
          sizeAttenuation: true,
          depthWrite: false
        })
      )
    );

    this.commonwealthGroup.visible = false;
    this.earthGroup.add(this.commonwealthGroup);
  }

  private buildPrecipContoursLayer(): void {
    this.precipIsohyets = buildPrecipitationIsohyets();
    const r = EARTH_RADIUS * 1.0072;
    const v0 = new THREE.Vector3();
    const v1 = new THREE.Vector3();

    for (const batch of this.precipIsohyets) {
      const segs = batch.segments;
      const segCount = segs.length / 4;
      if (segCount === 0) continue;

      const positions = new Float32Array(segCount * 6);
      for (let i = 0; i < segCount; i++) {
        latLonToVec3(segs[i * 4], segs[i * 4 + 1], r, v0);
        latLonToVec3(segs[i * 4 + 2], segs[i * 4 + 3], r, v1);
        positions[i * 6] = v0.x;
        positions[i * 6 + 1] = v0.y;
        positions[i * 6 + 2] = v0.z;
        positions[i * 6 + 3] = v1.x;
        positions[i * 6 + 4] = v1.y;
        positions[i * 6 + 5] = v1.z;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: batch.level.colorHex,
        transparent: true,
        opacity: batch.level.opacity,
        depthWrite: false
      });
      this.precipContoursGroup.add(new THREE.LineSegments(geo, mat));
    }

    this.precipContoursGroup.visible = false;
    this.earthGroup.add(this.precipContoursGroup);
  }

  private buildProbePin(): void {
    const geo = new THREE.RingGeometry(0.012, 0.022, 24);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    this.probePin = new THREE.Mesh(geo, mat);
    this.probePin.visible = false;
    this.earthGroup.add(this.probePin);
  }

  private handleProbeClick(clientX: number, clientY: number): void {
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObject(this.earthMesh, false);
    if (hits.length === 0) {
      this.clearProbe();
      return;
    }

    const localPt = this.earthGroup.worldToLocal(hits[0].point.clone()).normalize();
    const lat = 90 - Math.acos(Math.max(-1, Math.min(1, localPt.y))) / DEG2RAD;
    const lambdaDeg = Math.atan2(localPt.z, -localPt.x) / DEG2RAD;
    let lon = ((lambdaDeg - 180 + 540) % 360) - 180;
    if (lon < -180) lon += 360;

    // Place glowing pin on the clicked surface location
    const pinPos = latLonToVec3(lat, lon, EARTH_RADIUS * 1.008);
    this.probePin.position.copy(pinPos);
    this.probePin.lookAt(pinPos.clone().multiplyScalar(2));
    this.probePin.visible = true;

    // Sample weather, daylight, solar time, and nearest major city
    const w = sampleWeather(this.weatherGrid, lat, lon);
    const speedMs = Math.hypot(w.u, w.v);
    // Meteorological "from" direction in degrees
    const fromDeg = ((Math.atan2(-w.u, -w.v) / DEG2RAD) + 360) % 360;
    const dirs = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风'];
    const windDirZh = dirs[Math.round(fromDeg / 45) % 8];

    const now = new Date();
    const solarMs = now.getTime() + (lon / 15) * 3600 * 1000;
    const sd = new Date(solarMs);
    const pad = (n: number) => String(n).padStart(2, '0');
    const solarTimeStr = `${pad(sd.getUTCHours())}:${pad(sd.getUTCMinutes())}`;
    const isDaylight = localPt.dot(this.sunDirLocal) > 0;

    // Find nearest major city using spherical great-circle distance
    let nearestCity = '';
    let nearestDistKm = Infinity;
    for (const c of MAJOR_CITIES) {
      const dLat = (c.lat - lat) * DEG2RAD;
      const dLon = (c.lon - lon) * DEG2RAD;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat * DEG2RAD) * Math.cos(c.lat * DEG2RAD) * Math.sin(dLon / 2) ** 2;
      const distKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (distKm < nearestDistKm) {
        nearestDistKm = distKm;
        nearestCity = c.name;
      }
    }

    this.onProbeChange?.({
      lat,
      lon,
      tempC: Math.round(w.tempC * 10) / 10,
      windSpeedMs: Math.round(speedMs * 10) / 10,
      windDirZh,
      cloudPct: Math.round(w.cloud * 100),
      precipMm: Math.round(w.rain * 3.5 * 10) / 10,
      solarTimeStr,
      isDaylight,
      nearestCity,
      nearestCityDistKm: Math.round(nearestDistKm)
    });
  }

  private buildMoon(): void {
    const loader = new THREE.TextureLoader();
    const moonTex = loader.load('./textures/moon_albedo.jpg');
    moonTex.colorSpace = THREE.NoColorSpace;

    this.moonUniforms = {
      uMoonTex: { value: moonTex },
      uSunDir: { value: new THREE.Vector3(1, 0, 0) }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.moonUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vNormal = normalize(normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMoonTex;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vNormal;

        void main() {
          vec3 albedo = texture2D(uMoonTex, vUv).rgb;
          float ndotl = dot(normalize(vNormal), normalize(uSunDir));
          // Sharp lunar terminator (airless body) + subtle earthshine on dark side
          float lit = smoothstep(-0.04, 0.08, ndotl) * (max(ndotl, 0.0) * 0.95 + 0.18);
          vec3 earthshine = albedo * vec3(0.08, 0.10, 0.14);
          vec3 sunlit = albedo * vec3(1.06, 1.04, 0.98) * lit;
          gl_FragColor = vec4(earthshine + sunlit, 1.0);
        }
      `
    });

    // True astronomical scale: Moon radius ≈ 0.27 × Earth radius
    this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS * 0.27, 56, 42), mat);
    this.moonMesh.rotation.y = -Math.PI * 0.5;
    this.moonGroup.add(this.moonMesh);

    // Positioned cleanly in the top-left corner, balanced opposite the top-right clock/lunar HUD
    this.moonGroup.position.set(-1.58, 0.78, 0);
    this.scene.add(this.moonGroup);
  }

  public applyWeatherGrid(grid: WeatherGrid): void {
    this.weatherGrid = grid;
    const { tempTexture, cloudRainTexture } = buildWeatherTextures(grid);

    if (this.tempTexture) this.tempTexture.dispose();
    if (this.cloudRainTexture) this.cloudRainTexture.dispose();
    this.tempTexture = tempTexture;
    this.cloudRainTexture = cloudRainTexture;

    this.earthUniforms.uTempTex.value = tempTexture;
    this.cloudUniforms.uCloudRainTex.value = cloudRainTexture;
    this.rebuildRainSpawnPoints();
  }

  public applyConfig(config: AppConfig): void {
    const tzChanged = config.timezoneOffset !== this.config.timezoneOffset;
    const modeChangedToFixed =
      config.rotationMode === 'fixed' && this.config.rotationMode !== 'fixed';
    this.config = config;

    this.earthUniforms.uDayNightEnabled.value = config.layers.dayNight ? 1.0 : 0.0;
    this.earthUniforms.uCityLightsEnabled.value = config.layers.cityLights ? 1.0 : 0.0;
    this.earthUniforms.uTempOpacity.value = config.layers.temperature ? config.temperatureOpacity : 0.0;
    this.earthUniforms.uReliefEnabled.value = config.layers.riversAndMountains ? 1.0 : 0.0;

    this.cloudUniforms.uDayNightEnabled.value = config.layers.dayNight ? 1.0 : 0.0;
    this.cloudUniforms.uOpacity.value = config.cloudOpacity;
    this.cloudMesh.visible = config.layers.cloudsAndRain;
    this.rainLines.visible = config.layers.cloudsAndRain;

    this.windLines.visible = config.layers.windParticles;
    this.graticuleGroup.visible = config.layers.graticule;
    this.geoLinesGroup.visible = config.layers.riversAndMountains;
    this.auroraGroup.visible = config.layers.aurora;
    this.issGroup.visible = config.layers.iss;
    this.satellitePoints.visible = config.layers.satellites;
    this.geologyGroup.visible = config.layers.geology;
    this.oceanCurrentsGroup.visible = config.layers.oceanCurrents;
    this.birdMigrationGroup.visible = config.layers.birdMigration;
    this.subseaShippingGroup.visible = config.layers.subseaAndShipping;
    this.populationGroup.visible = config.layers.population;
    this.countryGdpGroup.visible = config.layers.countryGdp;
    this.mineralPoints.visible = config.layers.minerals;
    this.agriFisheryPoints.visible = config.layers.agricultureAndFishery;
    this.civilizationGroup.visible = config.layers.civilizations;
    this.industryPoints.visible = config.layers.industries;
    this.tourismGroup.visible = config.layers.tourism;
    this.chunyunGroup.visible = config.layers.chunyun;
    this.transportGroup.visible = config.layers.transport;
    this.commonwealthGroup.visible = config.layers.britishCommonwealth;
    this.precipContoursGroup.visible = config.layers.precipitationContours;
    this.moonGroup.visible = config.layers.moon;

    this.renderer.domElement.style.cursor = this.isInteractive() ? 'grab' : 'default';
    if (!config.layers.flights || !this.isInteractive()) {
      this.hideFlightTooltip();
    }

    // Reset view when switching timezone, switching back to fixed mode, or returning to wallpaper mode
    if (
      config.rotationMode === 'fixed' &&
      (tzChanged || modeChangedToFixed || config.displayMode === 'wallpaper')
    ) {
      this.currentRotY = lonToCenterRotationY(config.timezoneOffset * 15);
      this.currentRotX = 0.22;
      this.earthGroup.rotation.y = this.currentRotY;
      this.earthGroup.rotation.x = this.currentRotX;
      if (config.displayMode === 'wallpaper') {
        this.targetCamZ = this.defaultCamZ;
      }
    }
  }

  public getLatestMoonInfo(): MoonInfo | null {
    return this.lastMoonInfo;
  }

  public resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.labelsCanvas.width = Math.floor(w * dpr);
    this.labelsCanvas.height = Math.floor(h * dpr);
    this.labelsCanvas.style.width = `${w}px`;
    this.labelsCanvas.style.height = `${h}px`;
    this.labelsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.updateMoonCaptionPosition();
  }

  private updateMoonCaptionPosition(): void {
    const captionEl = document.getElementById('moon-caption');
    if (!captionEl) return;
    // Project point just below the Moon's bottom limb to screen coordinates
    const bottomWorld = new THREE.Vector3(
      this.moonGroup.position.x,
      this.moonGroup.position.y - EARTH_RADIUS * 0.27 - 0.08,
      this.moonGroup.position.z
    );
    bottomWorld.project(this.camera);
    const sx = (bottomWorld.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-bottomWorld.y * 0.5 + 0.5) * window.innerHeight;
    captionEl.style.left = `${Math.round(sx)}px`;
    captionEl.style.top = `${Math.round(sy)}px`;
  }

  private updateAstronomy(now: Date): void {
    // 1. Subsolar point -> local sun vector on Earth
    const subsolar = getSubsolarPoint(now);
    latLonToVec3(subsolar.lat, subsolar.lon, 1.0, this.sunDirLocal).normalize();
    this.earthUniforms.uSunDirLocal.value.copy(this.sunDirLocal);
    this.cloudUniforms.uSunDirLocal.value.copy(this.sunDirLocal);
    this.auroraUniforms.uSunDirLocal.value.copy(this.sunDirLocal);

    // Transform sun direction into world space for Earth ocean specular & atmosphere halo
    const sunWorld = this.sunDirLocal.clone().applyQuaternion(this.earthGroup.quaternion).normalize();
    this.earthUniforms.uSunDirWorld.value.copy(sunWorld);
    this.atmosphereUniforms.uSunDirWorld.value.copy(sunWorld);

    // 2. Moon phase & orientation
    const moon = getMoonInfo(now, 35);
    this.lastMoonInfo = moon;
    // In Moon local space (rotated -PI/2 around Y), camera looks from +Z
    const sx = Math.sin(moon.sunAngleRad);
    const sz = -Math.cos(moon.sunAngleRad);
    // Rotate sun vector into moonMesh local space (undo -PI/2 Y rotation)
    const moonSun = new THREE.Vector3(sx, 0.08, sz).normalize();
    moonSun.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5);
    this.moonUniforms.uSunDir.value.copy(moonSun);
    this.moonGroup.rotation.z = moon.tiltRad;
  }

  private drawLabels(): void {
    const ctx = this.labelsCtx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (
      !this.config.layers.geoLabels &&
      !this.config.layers.iss &&
      !this.config.layers.flights &&
      !this.config.layers.satellites &&
      !this.config.layers.geology &&
      !this.config.layers.oceanCurrents &&
      !this.config.layers.airQuality &&
      !this.config.layers.birdMigration &&
      !this.config.layers.subseaAndShipping &&
      !this.config.layers.population &&
      !this.config.layers.wildlife &&
      !this.config.layers.countryGdp &&
      !this.config.layers.minerals &&
      !this.config.layers.agricultureAndFishery &&
      !this.config.layers.civilizations &&
      !this.config.layers.humanGroups &&
      !this.config.layers.religions &&
      !this.config.layers.industries &&
      !this.config.layers.tourism &&
      !this.config.layers.chunyun
    ) {
      return;
    }

    this.earthGroup.updateMatrixWorld(true);
    const camPos = this.camera.position;
    const earthCenter = new THREE.Vector3();
    this.earthGroup.getWorldPosition(earthCenter);
    const viewAxis = camPos.clone().sub(earthCenter).normalize();

    const occupied: Array<{ x: number; y: number; w: number; h: number }> = [];
    const canPlace = (x: number, y: number, bw: number, bh: number) => {
      for (const b of occupied) {
        if (x < b.x + b.w && x + bw > b.x && y < b.y + b.h && y + bh > b.y) return false;
      }
      occupied.push({ x, y, w: bw, h: bh });
      return true;
    };

    const projectGeo = (lat: number, lon: number, radius = EARTH_RADIUS * 1.005) => {
      const local = latLonToVec3(lat, lon, radius);
      const world = local.clone().applyMatrix4(this.earthGroup.matrixWorld);
      const outward = world.clone().sub(earthCenter).normalize();
      const facing = outward.dot(viewAxis);
      if (facing < 0.24) return null; // Back side or extreme horizon limb

      const ndc = world.clone().project(this.camera);
      const sx = (ndc.x * 0.5 + 0.5) * w;
      const sy = (-ndc.y * 0.5 + 0.5) * h;
      const alpha = Math.min(1, (facing - 0.24) / 0.28);
      return { sx, sy, alpha };
    };

    ctx.textBaseline = 'middle';

    // 1. ISS & Tiangong Space Station labels
    if (this.config.layers.iss && this.issState) {
      const p = projectGeo(this.issState.lat, this.issState.lon, EARTH_RADIUS * 1.062);
      if (p) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.7, p.alpha);
        ctx.font = '600 12px "Microsoft YaHei", "Segoe UI", sans-serif';
        ctx.fillStyle = '#38f2ff';
        ctx.shadowColor = 'rgba(0,0,0,0.92)';
        ctx.shadowBlur = 4;
        ctx.fillText('ISS 国际空间站', p.sx + 10, p.sy - 2);
        ctx.restore();
        occupied.push({ x: p.sx + 8, y: p.sy - 10, w: 96, h: 18 });
      }
    }

    if (this.config.layers.iss && this.tiangongState) {
      const p = projectGeo(this.tiangongState.lat, this.tiangongState.lon, EARTH_RADIUS * 1.058);
      if (p) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.75, p.alpha);
        ctx.font = '600 12px "Microsoft YaHei", "Segoe UI", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 4;
        ctx.fillText('天宫空间站', p.sx + 10, p.sy - 2);
        ctx.restore();
        occupied.push({ x: p.sx + 8, y: p.sy - 10, w: 80, h: 18 });
      }
    }

    if (this.config.layers.iss && this.famousCraftStates.length > 0) {
      for (const item of this.famousCraftStates) {
        const p = projectGeo(item.state.lat, item.state.lon, EARTH_RADIUS * item.meta.orbitRadius);
        if (!p) continue;
        ctx.font = '600 10.5px "Microsoft YaHei", "Segoe UI", sans-serif';
        const label = `🔭 ${item.meta.name}`;
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx + 8, p.sy - 8, tw + 6, 15)) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0.7, p.alpha * 0.94);
        ctx.fillStyle = item.meta.cssColor;
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 4;
        ctx.fillText(label, p.sx + 8, p.sy - 1);
        ctx.restore();
      }
    }

    // 1b. Live Commercial Passenger Aircraft (rotated to true screen heading + callsigns when zoomed in)
    if (this.config.layers.flights && this.flightSnapshot.aircraft.length > 0) {
      const showCallsigns = this.camera.position.z < 2.65;
      const rPlane = EARTH_RADIUS * 1.008;
      const list = this.flightSnapshot.aircraft;
      const planeScale = this.camera.position.z < 2.4 ? 1.0 : 0.68;
      this.visibleFlights.length = 0;

      for (let i = 0; i < list.length; i++) {
        const ac = list[i];
        const p = projectGeo(ac.lat, ac.lon, rPlane);
        if (!p) continue;
        this.visibleFlights.push({ ac, sx: p.sx, sy: p.sy });

        const isHovered = this.hoveredFlight !== null && this.hoveredFlight.icao24 === ac.icao24;

        // Project a short step ahead along the aircraft's true heading to get exact 2D screen angle
        const hdgRad = ac.headingDeg * DEG2RAD;
        const aheadLat = Math.max(-84, Math.min(84, ac.lat + Math.cos(hdgRad) * 0.45));
        const aheadLon = ac.lon + (Math.sin(hdgRad) * 0.45) / Math.max(0.2, Math.cos(ac.lat * DEG2RAD));
        const pAhead = projectGeo(aheadLat, aheadLon, rPlane);
        const screenAngle = pAhead ? Math.atan2(pAhead.sy - p.sy, pAhead.sx - p.sx) : 0;

        ctx.save();
        ctx.translate(p.sx, p.sy);
        if (isHovered) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.rotate(screenAngle);
        ctx.globalAlpha = isHovered ? 1.0 : Math.min(0.95, p.alpha * 0.90);

        // Subtle short contrail behind aircraft
        ctx.strokeStyle = isHovered ? 'rgba(56, 189, 248, 0.7)' : 'rgba(254, 240, 138, 0.30)';
        ctx.lineWidth = isHovered ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(-4 * planeScale, 0);
        ctx.lineTo(-11 * planeScale, 0);
        ctx.stroke();

        // Crisp mini airliner silhouette (nose pointing +X)
        const s = isHovered ? planeScale * 1.35 : planeScale;
        ctx.fillStyle = isHovered ? '#38bdf8' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(5.2 * s, 0);
        ctx.lineTo(1.0 * s, -1.1 * s);
        ctx.lineTo(-1.2 * s, -4.6 * s);
        ctx.lineTo(-2.4 * s, -4.4 * s);
        ctx.lineTo(-1.3 * s, -1.0 * s);
        ctx.lineTo(-4.2 * s, -0.7 * s);
        ctx.lineTo(-5.2 * s, -2.1 * s);
        ctx.lineTo(-5.8 * s, -1.9 * s);
        ctx.lineTo(-5.1 * s, 0);
        ctx.lineTo(-5.8 * s, 1.9 * s);
        ctx.lineTo(-5.2 * s, 2.1 * s);
        ctx.lineTo(-4.2 * s, 0.7 * s);
        ctx.lineTo(-1.3 * s, 1.0 * s);
        ctx.lineTo(-2.4 * s, 4.4 * s);
        ctx.lineTo(-1.2 * s, 4.6 * s);
        ctx.lineTo(1.0 * s, 1.1 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Show live callsign + cruise altitude when zoomed in closely
        if (showCallsigns && ac.callsign) {
          ctx.font = '500 10px "Segoe UI", "Microsoft YaHei", sans-serif';
          const tag = `${ac.callsign} ${(ac.altitudeM / 1000).toFixed(1)}km`;
          const tw = ctx.measureText(tag).width;
          if (canPlace(p.sx + 7, p.sy - 6, tw + 6, 13)) {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.85;
            ctx.fillStyle = '#fef08a';
            ctx.shadowColor = 'rgba(0,0,0,0.92)';
            ctx.shadowBlur = 3;
            ctx.fillText(tag, p.sx + 7, p.sy);
            ctx.restore();
          }
        }
      }
    }

    // 1c. Real-time Artificial Satellites labels (BeiDou / Weather / GPS / SpaceX Starlink)
    if (this.config.layers.satellites && this.trackedSatellites.length > 0) {
      const showAllStarlinkNames = this.camera.position.z < 2.4;
      let starlinkIdx = 0;
      for (let i = 0; i < this.trackedSatellites.length; i++) {
        const s = this.trackedSatellites[i];
        if (!s.valid) continue;
        if (s.group === 'starlink') {
          starlinkIdx++;
          // At default view, label every 30th Starlink so the SpaceX Starlink shell is clearly identifiable without clutter
          if (!showAllStarlinkNames && starlinkIdx % 30 !== 1) continue;
        }

        const r = altitudeKmToGlobeRadius(s.altitudeKm, EARTH_RADIUS);
        const p = projectGeo(s.lat, s.lon, r);
        if (!p) continue;

        ctx.font = '500 10px "Segoe UI", "Microsoft YaHei", sans-serif';
        const shortName = s.name.length > 14 ? s.name.slice(0, 14) : s.name;
        const label = `${shortName}`;
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx + 6, p.sy - 6, tw + 6, 13)) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0.6, p.alpha * 0.88);
        ctx.fillStyle =
          s.group === 'beidou'
            ? '#fcd34d'
            : s.group === 'weather'
              ? '#6ee7b7'
              : s.group === 'gps'
                ? '#93c5fd'
                : '#e2e8f0';
        ctx.shadowColor = 'rgba(0,0,0,0.92)';
        ctx.shadowBlur = 3;
        ctx.fillText(label, p.sx + 6, p.sy);
        ctx.restore();
      }
    }

    // 1d. Real-time Geology: USGS Earthquakes (pulsing seismic ripples) & NASA EONET Natural Events
    if (this.config.layers.geology) {
      const pulsePhase = (this.elapsedSec * 0.9) % 1;
      for (const eq of this.earthquakes) {
        const p = projectGeo(eq.lat, eq.lon, EARTH_RADIUS * 1.006);
        if (!p) continue;
        const baseR = Math.max(3.5, (eq.mag - 3.5) * 4.2);
        const rippleR = baseR + pulsePhase * baseR * 1.8;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.9;
        ctx.fillStyle = eq.mag >= 6.0 ? '#ef4444' : '#f97316';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(2.5, baseR * 0.45), 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = eq.mag >= 6.0 ? '#fca5a5' : '#fdba74';
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = p.alpha * (1 - pulsePhase) * 0.85;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rippleR, 0, Math.PI * 2);
        ctx.stroke();

        if (eq.mag >= 5.0 || this.camera.position.z < 2.9) {
          ctx.globalAlpha = p.alpha * 0.94;
          ctx.font = '600 10px "Segoe UI", "Microsoft YaHei", sans-serif';
          // Format earthquake occurrence time in the user's selected timezone
          const eqDate = new Date(eq.timeMs + this.config.timezoneOffset * 3600 * 1000);
          const pad2 = (n: number) => String(n).padStart(2, '0');
          const timeLabel = `${pad2(eqDate.getUTCMonth() + 1)}/${pad2(eqDate.getUTCDate())} ${pad2(eqDate.getUTCHours())}:${pad2(eqDate.getUTCMinutes())}`;
          const tag =
            this.camera.position.z < 2.5
              ? `M${eq.mag.toFixed(1)} ${timeLabel} · ${Math.round(eq.depthKm)}km`
              : `M${eq.mag.toFixed(1)} ${timeLabel}`;
          const tw = ctx.measureText(tag).width;
          if (canPlace(p.sx + 6, p.sy - 6, tw + 6, 13)) {
            ctx.fillStyle = '#fed7aa';
            ctx.shadowColor = 'rgba(0,0,0,0.95)';
            ctx.shadowBlur = 3;
            ctx.fillText(tag, p.sx + 6, p.sy);
          }
        }
        ctx.restore();
      }

      for (const ev of this.naturalEvents) {
        const p = projectGeo(ev.lat, ev.lon, EARTH_RADIUS * 1.007);
        if (!p) continue;
        const icon =
          ev.category === 'wildfires'
            ? '🔥'
            : ev.category === 'volcanoes'
              ? '🌋'
              : ev.category === 'severeStorms'
                ? '🌀'
                : '🧊';
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.95;
        ctx.font = '13px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        ctx.fillText(icon, p.sx - 6, p.sy);
        if (this.camera.position.z < 2.9) {
          ctx.font = '500 10px "Microsoft YaHei", sans-serif';
          const shortTitle = ev.title.length > 16 ? ev.title.slice(0, 16) + '…' : ev.title;
          const tw = ctx.measureText(shortTitle).width;
          if (canPlace(p.sx + 10, p.sy - 6, tw + 6, 13)) {
            ctx.fillStyle = '#fef08a';
            ctx.shadowColor = 'rgba(0,0,0,0.95)';
            ctx.shadowBlur = 3;
            ctx.fillText(shortTitle, p.sx + 10, p.sy);
          }
        }
        ctx.restore();
      }
    }

    // 1e. Ocean Current Directional Arrowheads & Chinese Names
    if (this.config.layers.oceanCurrents) {
      const rArrow = EARTH_RADIUS * 1.0065;
      const tmpA = new THREE.Vector3();
      const tmpB = new THREE.Vector3();

      for (const cur of this.currentFlowSplines) {
        // Draw 3 clear directional chevron arrowheads along each current stream
        for (const tPos of [0.22, 0.5, 0.78]) {
          cur.curve.getPoint(tPos, tmpA);
          cur.curve.getPoint(Math.min(0.99, tPos + 0.03), tmpB);
          tmpA.normalize().multiplyScalar(rArrow);
          tmpB.normalize().multiplyScalar(rArrow);

          const wA = tmpA.clone().applyMatrix4(this.earthGroup.matrixWorld);
          const outA = wA.clone().sub(earthCenter).normalize();
          const facing = outA.dot(viewAxis);
          if (facing < 0.24) continue;

          const wB = tmpB.clone().applyMatrix4(this.earthGroup.matrixWorld);
          const ndcA = wA.project(this.camera);
          const ndcB = wB.project(this.camera);
          const sxA = (ndcA.x * 0.5 + 0.5) * w;
          const syA = (-ndcA.y * 0.5 + 0.5) * h;
          const sxB = (ndcB.x * 0.5 + 0.5) * w;
          const syB = (-ndcB.y * 0.5 + 0.5) * h;
          const ang = Math.atan2(syB - syA, sxB - sxA);
          const alpha = Math.min(1, (facing - 0.24) / 0.28);

          ctx.save();
          ctx.translate(sxA, syA);
          ctx.rotate(ang);
          ctx.globalAlpha = alpha * 0.92;
          ctx.fillStyle = cur.isWarm ? '#fb7185' : '#22d3ee';
          ctx.beginPath();
          ctx.moveTo(5.5, 0);
          ctx.lineTo(-3.5, -3.5);
          ctx.lineTo(-1.5, 0);
          ctx.lineTo(-3.5, 3.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Place current Chinese name neatly near the midpoint arrowhead
          if (tPos === 0.5) {
            ctx.font = '600 10.5px "Microsoft YaHei", sans-serif';
            const tw = ctx.measureText(cur.name).width;
            if (canPlace(sxA + 7, syA - 8, tw + 6, 14)) {
              ctx.save();
              ctx.globalAlpha = alpha * 0.94;
              ctx.fillStyle = cur.isWarm ? '#fecdd3' : '#a5f3fc';
              ctx.shadowColor = 'rgba(0,0,0,0.95)';
              ctx.shadowBlur = 4;
              ctx.fillText(cur.name, sxA + 7, syA);
              ctx.restore();
            }
          }
        }
      }
    }

    // 1f. Real-time Global Air Quality (AQI / PM2.5) Halos & Badges for ALL 140+ visible cities
    const aqiMap = new Map<string, CityAQI>();
    if (this.config.layers.airQuality && this.cityAQIs.length > 0) {
      for (const item of this.cityAQIs) {
        aqiMap.set(item.name, item);
        const p = projectGeo(item.lat, item.lon, EARTH_RADIUS * 1.007);
        if (!p) continue;
        const col = aqiToColor(item.aqi);
        ctx.save();
        const grad = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, 14);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha * 0.52;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 1g. Global Animal Migrations (Birds, Insects, Land Mammals & Marine) with exact species labels
    if (this.config.layers.birdMigration) {
      const showAllRoutes = this.camera.position.z < 3.2;
      const showSpecies = this.camera.position.z < 3.5;
      for (const fw of BIRD_FLYWAYS) {
        if (!fw.primary && !showAllRoutes) continue;
        const mid = fw.coords[Math.floor(fw.coords.length / 2)];
        const p = projectGeo(mid[0], mid[1], EARTH_RADIUS * 1.012);
        if (!p) continue;

        const text = showSpecies ? `${fw.icon} ${fw.name} · ${fw.species}` : `${fw.icon} ${fw.name}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx - tw * 0.5, p.sy - 8, tw + 8, 17)) continue;

        const col =
          fw.kind === 'insect'
            ? '#fdba74'
            : fw.kind === 'mammal'
              ? '#fde047'
              : fw.kind === 'marine'
                ? '#7dd3fc'
                : '#6ee7b7';
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.72)';
        ctx.fillRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = col;
        ctx.fillText(text, p.sx - tw * 0.5, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1h. Subsea Landing Station Network Node labels when zoomed in closely
    if (this.config.layers.subseaAndShipping && this.subseaNetwork && this.camera.position.z < 2.55) {
      for (const lp of this.subseaNetwork.landingPoints) {
        const p = projectGeo(lp.lat, lp.lon, EARTH_RADIUS * 1.006);
        if (!p) continue;
        const shortName = lp.name.split(',')[0].trim();
        ctx.font = '500 9.5px "Segoe UI", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(shortName).width;
        if (!canPlace(p.sx + 5, p.sy - 6, tw + 6, 12)) continue;
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fillStyle = '#67e8f9';
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 3;
        ctx.fillText(shortName, p.sx + 5, p.sy);
        ctx.restore();
      }
    }

    // 1i. Global Population Density Halos & Labels
    if (this.config.layers.population) {
      const showTier2 = this.camera.position.z < 3.1;
      for (const c of POPULATION_CLUSTERS) {
        const p = projectGeo(c.lat, c.lon, EARTH_RADIUS * 1.015);
        if (!p) continue;
        const haloR = Math.min(34, 8 + Math.sqrt(c.popM) * 1.25);
        const col = c.popM >= 100 ? 'rgba(244, 63, 94, 0.55)' : c.popM >= 50 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(250, 204, 21, 0.42)';

        ctx.save();
        const grad = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, haloR);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
        ctx.fill();

        if (c.tier === 1 || showTier2) {
          const popLabel = c.popM >= 100 ? `${(c.popM / 100).toFixed(1)}亿` : `${c.popM}00万`;
          const text = `${c.name} ${popLabel}`;
          ctx.font = '600 10.5px "Microsoft YaHei", sans-serif';
          const tw = ctx.measureText(text).width;
          if (canPlace(p.sx + 7, p.sy - 8, tw + 6, 14)) {
            ctx.globalAlpha = p.alpha * 0.94;
            ctx.fillStyle = '#fecdd3';
            ctx.shadowColor = 'rgba(0,0,0,0.95)';
            ctx.shadowBlur = 4;
            ctx.fillText(text, p.sx + 7, p.sy - 2);
          }
        }
        ctx.restore();
      }
    }

    // 1j. Global Iconic Biodiversity (Mammals, Aquatic/Fish & Plants — sorted by tier, color-coded by category)
    if (this.config.layers.wildlife) {
      const maxTier = this.camera.position.z < 2.5 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const sortedBio = [...WILDLIFE_HABITATS].sort((a, b) => a.tier - b.tier);
      for (const w of sortedBio) {
        if (w.tier > maxTier) continue;
        const p = projectGeo(w.lat, w.lon, EARTH_RADIUS * 1.012);
        if (!p) continue;

        const label = `${w.icon} ${w.name}`;
        ctx.font = '600 11px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx - 8, p.sy - 8, tw + 8, 16)) continue;

        const borderCol =
          w.category === 'aquatic'
            ? 'rgba(56, 189, 248, 0.58)'
            : w.category === 'plant'
              ? 'rgba(132, 204, 22, 0.58)'
              : 'rgba(52, 211, 153, 0.55)';
        const textCol =
          w.category === 'aquatic'
            ? '#e0f2fe'
            : w.category === 'plant'
              ? '#ecfccb'
              : '#ecfdf5';

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.68)';
        ctx.fillRect(p.sx - 8, p.sy - 9, tw + 8, 18);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx - 8, p.sy - 9, tw + 8, 18);
        ctx.fillStyle = textCol;
        ctx.fillText(label, p.sx - 4, p.sy);
        ctx.restore();
      }
    }

    // 1k. Global Country GDP Distribution Badges (mounted near top of each 3D GDP pillar)
    if (this.config.layers.countryGdp) {
      const maxRank = this.camera.position.z < 2.6 ? 50 : this.camera.position.z < 3.4 ? 28 : 16;
      for (const g of COUNTRY_GDPS) {
        if (g.rank > maxRank) continue;
        const h = 0.025 + Math.min(0.32, Math.pow(g.gdpT, 0.58) * 0.044);
        const p = projectGeo(g.lat, g.lon, EARTH_RADIUS + h + 0.015);
        if (!p) continue;

        const gdpStr = g.gdpT >= 1 ? `$${g.gdpT.toFixed(1)}万亿` : `$${Math.round(g.gdpT * 10000)}亿`;
        const text = `${g.name} ${gdpStr}`;
        ctx.font = `${g.rank <= 5 ? 700 : 600} ${g.rank <= 5 ? 11.5 : 10.5}px "Microsoft YaHei", "Segoe UI", sans-serif`;
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx - tw * 0.5, p.sy - 8, tw + 8, 16)) continue;

        const col =
          g.gdpT >= 10 ? '#fde047' : g.gdpT >= 3 ? '#fdba74' : g.gdpT >= 1 ? '#67e8f9' : '#93c5fd';
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.72)';
        ctx.fillRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 16);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 16);
        ctx.fillStyle = col;
        ctx.fillText(text, p.sx - tw * 0.5, p.sy);
        ctx.restore();
      }
    }

    // 1l. Global Major Minerals & Energy Deposits (Oil/Gas, Rare Earths, Gold, Metals, Non-metals)
    if (this.config.layers.minerals) {
      const maxTier = this.camera.position.z < 2.5 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const sortedMinerals = [...MINERAL_DEPOSITS].sort((a, b) => a.tier - b.tier);
      for (const m of sortedMinerals) {
        if (m.tier > maxTier) continue;
        const p = projectGeo(m.lat, m.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        const label = `${m.icon} ${m.name}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 16)) continue;

        const borderCol =
          m.category === 'energy'
            ? 'rgba(251, 146, 60, 0.72)'
            : m.category === 'rareEarth'
              ? 'rgba(192, 132, 252, 0.78)'
              : m.category === 'precious'
                ? 'rgba(250, 204, 21, 0.78)'
                : m.category === 'metal'
                  ? 'rgba(56, 189, 248, 0.72)'
                  : 'rgba(226, 232, 240, 0.65)';
        const textCol =
          m.category === 'energy'
            ? '#fed7aa'
            : m.category === 'rareEarth'
              ? '#e9d5ff'
              : m.category === 'precious'
                ? '#fef08a'
                : m.category === 'metal'
                  ? '#bae6fd'
                  : '#f1f5f9';

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.72)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = textCol;
        ctx.fillText(label, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1m. Global Major Crops, Fruits & Fisheries (with Production & Consumption breakdown)
    if (this.config.layers.agricultureAndFishery) {
      const maxTier = this.camera.position.z < 2.5 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const showCons = this.camera.position.z < 2.95;
      const sortedAgri = [...AGRI_FISHERY_ITEMS].sort((a, b) => a.tier - b.tier);
      for (const item of sortedAgri) {
        if (item.tier > maxTier) continue;
        const p = projectGeo(item.lat, item.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        const label = showCons
          ? `${item.icon} ${item.name} · ${item.prod}/${item.cons}`
          : `${item.icon} ${item.name} ${item.prod}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        const borderCol =
          item.category === 'crop'
            ? 'rgba(250, 204, 21, 0.72)'
            : item.category === 'fruit'
              ? 'rgba(251, 113, 133, 0.75)'
              : 'rgba(34, 211, 238, 0.75)';
        const textCol =
          item.category === 'crop'
            ? '#fef08a'
            : item.category === 'fruit'
              ? '#fecdd3'
              : '#cffafe';

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.74)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = textCol;
        ctx.fillText(label, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1n. World Civilization History (Cradles, Empires & Silk Road)
    if (this.config.layers.civilizations) {
      const showTier2 = this.camera.position.z < 3.2;
      for (const civ of CIVILIZATION_NODES) {
        if (civ.tier === 2 && !showTier2) continue;
        const p = projectGeo(civ.lat, civ.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        const label = `${civ.icon} ${civ.name} (${civ.era})`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        const borderCol =
          civ.period === 'ancient'
            ? 'rgba(250, 204, 21, 0.8)'
            : civ.period === 'classical'
              ? 'rgba(251, 146, 60, 0.78)'
              : 'rgba(192, 132, 252, 0.78)';
        const textCol =
          civ.period === 'ancient' ? '#fef08a' : civ.period === 'classical' ? '#fed7aa' : '#e9d5ff';

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(12, 16, 30, 0.78)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = textCol;
        ctx.fillText(label, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1o. World Macro Anthropological / Human Population Groups
    if (this.config.layers.humanGroups) {
      const showTier2 = this.camera.position.z < 3.2;
      for (const grp of HUMAN_GROUP_REGIONS) {
        const p = projectGeo(grp.lat, grp.lon, EARTH_RADIUS * 1.007);
        if (!p) continue;

        // Translucent regional color aura
        ctx.save();
        const grad = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, grp.radiusPx);
        grad.addColorStop(0, grp.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha * 0.36;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, grp.radiusPx, 0, Math.PI * 2);
        ctx.fill();

        if (grp.tier === 1 || showTier2) {
          const text = this.camera.position.z < 2.8 ? `${grp.name} · ${grp.subLabel}` : grp.name;
          ctx.font = '600 10.5px "Microsoft YaHei", sans-serif';
          const tw = ctx.measureText(text).width;
          if (canPlace(p.sx - tw * 0.5, p.sy - 8, tw + 8, 17)) {
            ctx.globalAlpha = p.alpha * 0.94;
            ctx.fillStyle = 'rgba(8, 15, 32, 0.72)';
            ctx.fillRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
            ctx.strokeStyle = grp.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
            ctx.fillStyle = grp.color;
            ctx.fillText(text, p.sx - tw * 0.5, p.sy + 0.5);
          }
        }
        ctx.restore();
      }
    }

    // 1p. World Major Religion & Cultural Belief Regions
    if (this.config.layers.religions) {
      const showTier2 = this.camera.position.z < 3.2;
      for (const rel of RELIGION_REGIONS) {
        const p = projectGeo(rel.lat, rel.lon, EARTH_RADIUS * 1.007);
        if (!p) continue;

        ctx.save();
        const grad = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, rel.radiusPx);
        grad.addColorStop(0, rel.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha * 0.36;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rel.radiusPx, 0, Math.PI * 2);
        ctx.fill();

        if (rel.tier === 1 || showTier2) {
          const text = `${rel.icon} ${rel.name}`;
          ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
          const tw = ctx.measureText(text).width;
          if (canPlace(p.sx - tw * 0.5, p.sy - 8, tw + 8, 17)) {
            ctx.globalAlpha = p.alpha * 0.95;
            ctx.fillStyle = 'rgba(8, 15, 32, 0.74)';
            ctx.fillRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
            ctx.strokeStyle = rel.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
            ctx.fillStyle = '#f8fafc';
            ctx.fillText(text, p.sx - tw * 0.5, p.sy + 0.5);
          }
        }
        ctx.restore();
      }
    }

    // 1q. World City-Level Industrial & Manufacturing Hubs (sorted by tier, zoom-adaptive detail)
    if (this.config.layers.industries) {
      const maxTier = this.camera.position.z < 2.45 ? 3 : this.camera.position.z < 3.35 ? 2 : 1;
      const showProducts = this.camera.position.z < 3.0;
      const sortedHubs = [...INDUSTRY_HUBS].sort((a, b) => a.tier - b.tier);
      for (const hub of sortedHubs) {
        if (hub.tier > maxTier) continue;
        const p = projectGeo(hub.lat, hub.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        const text = showProducts ? `${hub.icon} ${hub.name} · ${hub.products}` : `${hub.icon} ${hub.name}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.78)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = hub.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = hub.color;
        ctx.fillText(text, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1r. World Tourist Destinations & Global Outbound Tourism Flow Labels
    if (this.config.layers.tourism) {
      const showTier2 = this.camera.position.z < 3.1;
      for (const spot of TOURISM_SPOTS) {
        if (spot.tier === 2 && !showTier2) continue;
        const p = projectGeo(spot.lat, spot.lon, EARTH_RADIUS * 1.009);
        if (!p) continue;

        const text = `${spot.icon} ${spot.name}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(20, 12, 32, 0.76)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.78)';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = '#fbcfe8';
        ctx.fillText(text, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }

      // Major tourism flow labels along arc peaks
      const tmpMid = new THREE.Vector3();
      for (const arc of this.tourismArcCurves) {
        if (!arc.primary && this.camera.position.z > 3.0) continue;
        arc.curve.getPoint(0.5, tmpMid);
        const world = tmpMid.clone().applyMatrix4(this.earthGroup.matrixWorld);
        const outward = world.clone().sub(earthCenter).normalize();
        const facing = outward.dot(viewAxis);
        if (facing < 0.25) continue;

        const ndc = world.project(this.camera);
        const sx = (ndc.x * 0.5 + 0.5) * w;
        const sy = (-ndc.y * 0.5 + 0.5) * h;
        const text = `✈ ${arc.label}`;
        ctx.font = '600 10px "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(sx - tw * 0.5, sy - 7, tw + 6, 14)) continue;

        ctx.save();
        ctx.globalAlpha = Math.min(1, (facing - 0.25) / 0.25) * 0.92;
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 4;
        ctx.fillText(text, sx - tw * 0.5, sy);
        ctx.restore();
      }
    }

    // 1s. China Chunyun (Spring Festival) Population Migration Hub Halos & Labels
    if (this.config.layers.chunyun) {
      const showAllHubs = this.camera.position.z < 3.1;
      for (const hub of CHUNYUN_HUBS) {
        const p = projectGeo(hub.lat, hub.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        // Festive crimson-gold hub halo
        const haloR = hub.isOrigin ? 24 : 15;
        ctx.save();
        const grad = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, haloR);
        grad.addColorStop(0, hub.isOrigin ? 'rgba(239, 68, 68, 0.85)' : 'rgba(251, 146, 60, 0.65)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
        ctx.fill();

        if (hub.isOrigin || showAllHubs) {
          const text = hub.isOrigin ? `🧧 ${hub.name} · ${hub.role}` : `🏠 ${hub.name}`;
          ctx.font = `${hub.isOrigin ? 700 : 600} 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif`;
          const tw = ctx.measureText(text).width;
          if (canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) {
            ctx.globalAlpha = p.alpha * 0.96;
            ctx.fillStyle = 'rgba(30, 8, 12, 0.8)';
            ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
            ctx.strokeStyle = hub.isOrigin ? '#ef4444' : '#f59e0b';
            ctx.lineWidth = 1;
            ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
            ctx.fillStyle = hub.isOrigin ? '#fef08a' : '#fed7aa';
            ctx.fillText(text, p.sx + 8, p.sy + 0.5);
          }
        }
        ctx.restore();
      }
    }

    // 1t. World Cuisine & Regional Staple Foods Distribution
    if (this.config.layers.worldCuisine) {
      const maxTier = this.camera.position.z < 2.45 ? 3 : this.camera.position.z < 3.35 ? 2 : 1;
      const showFullFoods = this.camera.position.z < 3.05;
      const sortedCuisine = [...WORLD_CUISINES].sort((a, b) => a.tier - b.tier);
      for (const item of sortedCuisine) {
        if (item.tier > maxTier) continue;
        const p = projectGeo(item.lat, item.lon, EARTH_RADIUS * 1.008);
        if (!p) continue;

        const localizedFoods = trGlobe(item.foods, this.config.language);
        const shortFoods = localizedFoods.split('·').slice(0, 2).join('·').trim();
        const text = showFullFoods
          ? `${item.icon} ${item.region}[${item.foodType}] · ${localizedFoods}`
          : `${item.icon} ${item.region}[${item.foodType}] · ${shortFoods}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        // Staple-category anchor dot
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Dark translucent badge with staple-family border
        ctx.fillStyle = 'rgba(18, 14, 26, 0.80)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = '#fefce8';
        ctx.fillText(text, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }
    }

    // 1u. World Railway, Highway & Transport Hub Cities
    if (this.config.layers.transport) {
      const maxTier = this.camera.position.z < 2.5 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const showRole = this.camera.position.z < 3.15;
      const sortedHubs = [...TRANSPORT_HUBS].sort((a, b) => a.tier - b.tier);
      for (const hub of sortedHubs) {
        if (hub.tier > maxTier) continue;
        const p = projectGeo(hub.lat, hub.lon, EARTH_RADIUS * 1.0085);
        if (!p) continue;

        const icon = hub.kind === 'highway' ? '🛣️' : '🚄';
        const borderCol = hub.kind === 'highway' ? '#38bdf8' : '#fbbf24';
        const text = showRole ? `${icon} ${hub.name} · ${hub.role}` : `${icon} ${hub.name}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        // Subtle hub ring
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(10, 16, 30, 0.82)';
        ctx.fillRect(p.sx + 6, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 6, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = hub.kind === 'highway' ? '#bae6fd' : '#fef08a';
        ctx.fillText(text, p.sx + 10, p.sy + 0.5);
        ctx.restore();
      }

      // Corridor labels along primary railways & highways
      const corridors = [...WORLD_RAILWAYS, ...WORLD_HIGHWAYS];
      for (const c of corridors) {
        if (!c.primary && this.camera.position.z > 2.85) continue;
        const midPt = c.points[Math.floor(c.points.length / 2)];
        const p = projectGeo(midPt[0], midPt[1], EARTH_RADIUS * 1.009);
        if (!p) continue;
        const label = c.kind === 'rail' ? `🚆 ${c.name}` : `🛣️ ${c.name}`;
        ctx.font = '600 9.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        if (!canPlace(p.sx - tw * 0.5, p.sy - 7, tw + 6, 14)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.9;
        ctx.fillStyle = c.kind === 'rail' ? '#fde68a' : '#7dd3fc';
        ctx.shadowColor = 'rgba(2, 6, 23, 0.96)';
        ctx.shadowBlur = 4;
        ctx.fillText(label, p.sx - tw * 0.5, p.sy);
        ctx.restore();
      }
    }

    // 1v. British Crown Realms, Overseas Territories & Commonwealth of Nations
    if (this.config.layers.britishCommonwealth) {
      const maxTier = this.camera.position.z < 2.5 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const showStatus = this.camera.position.z < 3.25;
      const sorted = [...COMMONWEALTH_NODES].sort((a, b) => a.tier - b.tier);
      for (const node of sorted) {
        if (node.tier > maxTier) continue;
        const p = projectGeo(node.lat, node.lon, EARTH_RADIUS * 1.0085);
        if (!p) continue;

        const isCrown = node.kind === 'uk' || node.kind === 'realm';
        const isTerr = node.kind === 'territory';
        const color = isCrown ? '#facc15' : isTerr ? '#fb7185' : '#60a5fa';
        const icon = isCrown ? '👑' : isTerr ? '🇬🇧' : '🌐';
        const text = showStatus || isCrown ? `${icon} ${node.name} · ${node.status}` : `${icon} ${node.name}`;

        ctx.save();
        // Soft regional halo
        const haloR = node.kind === 'uk' ? 24 : isCrown ? 18 : 12;
        const grad = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, haloR);
        grad.addColorStop(0, isCrown ? 'rgba(250, 204, 21, 0.52)' : isTerr ? 'rgba(251, 113, 133, 0.45)' : 'rgba(96, 165, 250, 0.34)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `${isCrown ? 700 : 600} 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif`;
        const tw = ctx.measureText(text).width;
        if (canPlace(p.sx + 6, p.sy - 8, tw + 8, 17)) {
          ctx.globalAlpha = p.alpha * 0.96;
          ctx.fillStyle = 'rgba(12, 16, 30, 0.82)';
          ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
          ctx.fillStyle = isCrown ? '#fef08a' : isTerr ? '#fecdd3' : '#dbeafe';
          ctx.fillText(text, p.sx + 8, p.sy + 0.5);
        }
        ctx.restore();
      }
    }

    // 1w. World Major Languages & Speaker Population Distribution
    if (this.config.layers.worldLanguages) {
      const maxTier = this.camera.position.z < 2.6 ? 3 : this.camera.position.z < 3.4 ? 2 : 1;
      const showFamily = this.camera.position.z < 3.15;
      const sortedLangs = [...WORLD_LANGUAGES].sort((a, b) => a.tier - b.tier);
      for (const lang of sortedLangs) {
        if (lang.tier > maxTier) continue;
        const p = projectGeo(lang.lat, lang.lon, EARTH_RADIUS * 1.0075);
        if (!p) continue;

        ctx.save();
        // Translucent speaker-population territory halo
        const grad = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, lang.radiusPx);
        grad.addColorStop(0, lang.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = p.alpha * 0.34;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, lang.radiusPx, 0, Math.PI * 2);
        ctx.fill();

        const text = showFamily
          ? `🗣️ ${lang.name} · ${lang.speakers} (${lang.family})`
          : `🗣️ ${lang.name} · ${lang.speakers}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (canPlace(p.sx - tw * 0.5, p.sy - 8, tw + 8, 17)) {
          ctx.globalAlpha = p.alpha * 0.96;
          ctx.fillStyle = 'rgba(10, 15, 30, 0.80)';
          ctx.fillRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
          ctx.strokeStyle = lang.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(p.sx - tw * 0.5 - 4, p.sy - 8, tw + 8, 17);
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(text, p.sx - tw * 0.5, p.sy + 0.5);
        }
        ctx.restore();
      }
    }

    // 1x. World Annual Precipitation Isohyet Contour Labels & Wet/Dry Landmarks
    if (this.config.layers.precipitationContours) {
      const showTier2 = this.camera.position.z < 3.2;
      // Wet & dry extreme landmarks first
      for (const lm of PRECIP_LANDMARKS) {
        if (lm.tier === 2 && !showTier2) continue;
        const p = projectGeo(lm.lat, lm.lon, EARTH_RADIUS * 1.0085);
        if (!p) continue;
        const text = `${lm.icon} ${lm.name} · ${lm.value}`;
        ctx.font = '600 10.5px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(text).width;
        if (!canPlace(p.sx + 5, p.sy - 8, tw + 8, 17)) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.96;
        ctx.fillStyle = 'rgba(8, 15, 32, 0.80)';
        ctx.fillRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.strokeStyle = lm.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.sx + 4, p.sy - 8, tw + 8, 17);
        ctx.fillStyle = lm.color;
        ctx.fillText(text, p.sx + 8, p.sy + 0.5);
        ctx.restore();
      }

      // Numeric isohyet contour labels (200mm, 400mm, 800mm, 1500mm, 2500mm, 3500mm)
      ctx.font = '700 9.5px "Segoe UI", "Microsoft YaHei", sans-serif';
      for (const batch of this.precipIsohyets) {
        const lbl = batch.level.label;
        const tw = ctx.measureText(lbl).width;
        for (const anchor of batch.labelAnchors) {
          const p = projectGeo(anchor.lat, anchor.lon, EARTH_RADIUS * 1.0075);
          if (!p) continue;
          if (!canPlace(p.sx - tw * 0.5 - 3, p.sy - 6, tw + 6, 13)) continue;

          ctx.save();
          ctx.globalAlpha = p.alpha * 0.92;
          ctx.fillStyle = 'rgba(4, 10, 22, 0.78)';
          ctx.fillRect(p.sx - tw * 0.5 - 3, p.sy - 6, tw + 6, 13);
          ctx.fillStyle = batch.level.cssColor;
          ctx.fillText(lbl, p.sx - tw * 0.5, p.sy + 0.5);
          ctx.restore();
        }
      }
    }

    if (!this.config.layers.geoLabels && !this.config.layers.airQuality) return;

    // 2. Major Cities (sorted by tier) + live temperature + live AQI for EVERY visible city on screen
    const showCityTemp = this.config.layers.temperature;
    const showCityAqi = this.config.layers.airQuality && aqiMap.size > 0;
    const showPm25 = this.camera.position.z < 2.6;
    const sortedCities = [...MAJOR_CITIES].sort((a, b) => a.tier - b.tier);
    for (const city of sortedCities) {
      const p = projectGeo(city.lat, city.lon);
      if (!p) continue;

      const fontSize = city.tier === 1 ? 13 : city.tier === 2 ? 11.5 : 10.5;
      ctx.font = `${city.tier === 1 ? 600 : 400} ${fontSize}px "Microsoft YaHei", "Segoe UI", sans-serif`;
      const nameW = ctx.measureText(city.name).width;

      let tempStr = '';
      let tempW = 0;
      let tempColor = '#bae6fd';
      if (showCityTemp) {
        const tempC = Math.round(sampleWeather(this.weatherGrid, city.lat, city.lon).tempC);
        tempStr = ` ${tempC}°`;
        ctx.font = `600 ${Math.max(10, fontSize - 1)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        tempW = ctx.measureText(tempStr).width;
        if (tempC <= 0) tempColor = '#7dd3fc';
        else if (tempC <= 12) tempColor = '#a5f3fc';
        else if (tempC <= 22) tempColor = '#bbf7d0';
        else if (tempC <= 30) tempColor = '#fde68a';
        else tempColor = '#fca5a5';
      }

      let aqiStr = '';
      let aqiW = 0;
      let aqiColor = '#22c55e';
      if (showCityAqi) {
        const aqiItem = aqiMap.get(city.name);
        if (aqiItem) {
          aqiStr = showPm25 ? ` AQI:${aqiItem.aqi}(PM${aqiItem.pm25})` : ` AQI:${aqiItem.aqi}`;
          aqiColor = aqiToColor(aqiItem.aqi);
          ctx.font = `600 ${Math.max(9.5, fontSize - 1.5)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
          aqiW = ctx.measureText(aqiStr).width;
        }
      }

      if (!canPlace(p.sx + 5, p.sy - 8, nameW + tempW + aqiW + 10, 16)) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha * (city.tier === 1 ? 0.96 : 0.88);
      // City dot (colored by AQI if AQI layer is active)
      ctx.fillStyle = showCityAqi && aqiStr ? aqiColor : city.tier === 1 ? '#fde047' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, city.tier === 1 ? 2.8 : 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `${city.tier === 1 ? 600 : 400} ${fontSize}px "Microsoft YaHei", "Segoe UI", sans-serif`;
      ctx.fillStyle = city.tier === 1 ? '#ffffff' : '#dbeafe';
      ctx.shadowColor = 'rgba(2, 6, 23, 0.94)';
      ctx.shadowBlur = 4;
      ctx.fillText(city.name, p.sx + 6, p.sy);

      let offsetX = p.sx + 6 + nameW;
      if (showCityTemp && tempStr) {
        ctx.font = `600 ${Math.max(10, fontSize - 1)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = tempColor;
        ctx.fillText(tempStr, offsetX, p.sy);
        offsetX += tempW;
      }

      if (showCityAqi && aqiStr) {
        ctx.font = `600 ${Math.max(9.5, fontSize - 1.5)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = aqiColor;
        ctx.fillText(aqiStr, offsetX, p.sy);
      }
      ctx.restore();
    }

    if (!this.config.layers.geoLabels) return;

    // 3. Major Mountains
    for (const m of MAJOR_MOUNTAINS) {
      const p = projectGeo(m.lat, m.lon);
      if (!p) continue;
      ctx.font = '500 11px "Microsoft YaHei", "Segoe UI", sans-serif';
      const label = `▲ ${m.name}`;
      const textW = ctx.measureText(label).width;
      if (!canPlace(p.sx - textW * 0.5, p.sy - 14, textW + 6, 15)) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha * 0.86;
      ctx.fillStyle = '#fcd34d';
      ctx.shadowColor = 'rgba(2, 6, 23, 0.95)';
      ctx.shadowBlur = 4;
      ctx.fillText(label, p.sx - textW * 0.5, p.sy - 6);
      ctx.restore();
    }

    // 4. Major Rivers
    for (const r of MAJOR_RIVERS) {
      const p = projectGeo(r.labelPos[0], r.labelPos[1]);
      if (!p) continue;
      ctx.font = 'italic 500 11px "Microsoft YaHei", "Segoe UI", sans-serif';
      const textW = ctx.measureText(r.name).width;
      if (!canPlace(p.sx - textW * 0.5, p.sy - 8, textW + 6, 14)) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha * 0.84;
      ctx.fillStyle = '#7dd3fc';
      ctx.shadowColor = 'rgba(2, 6, 23, 0.95)';
      ctx.shadowBlur = 4;
      ctx.fillText(r.name, p.sx - textW * 0.5, p.sy);
      ctx.restore();
    }
  }

  public start(): void {
    const loop = (ts: number) => {
      this.animFrameId = requestAnimationFrame(loop);

      if (this.config.paused) return;

      const minFrameMs = 1000 / Math.max(10, this.config.fpsLimit);
      const deltaMs = ts - this.lastRenderTime;
      if (deltaMs < minFrameMs) return;
      this.lastRenderTime = ts;

      const dt = Math.min(0.1, deltaMs / 1000);
      this.elapsedSec += dt;

      // Smooth damped camera zoom interpolation
      const zDiff = this.targetCamZ - this.camera.position.z;
      if (Math.abs(zDiff) > 0.0005) {
        this.camera.position.z += zDiff * Math.min(1, dt * 10);
        this.updateMoonCaptionPosition();
        const zoomRatio = Math.max(0, Math.min(1, (this.defaultCamZ - this.camera.position.z) / 2.2));
        this.earthUniforms.uZoomSharpness.value = zoomRatio;
      }

      // Rotation mode (pause auto-spin while user is actively dragging)
      if (this.config.rotationMode === 'rotate' && !this.isDragging) {
        this.currentRotY += this.config.rotationSpeed * DEG2RAD * dt;
        this.earthGroup.rotation.y = this.currentRotY;
      }

      // Subtle starfield drift
      this.starField.rotation.y += dt * 0.002;

      // Shader timers
      this.cloudUniforms.uTime.value = this.elapsedSec;
      this.auroraUniforms.uTime.value = this.elapsedSec;

      // Space station pulse animation
      if (this.issPulseRing) {
        const pulse = 1.0 + 0.35 * Math.sin(this.elapsedSec * 3.5);
        this.issPulseRing.scale.set(pulse, pulse, 1);
      }
      if (this.tiangongPulseRing) {
        const pulse = 1.0 + 0.35 * Math.sin(this.elapsedSec * 3.5 + 1.5);
        this.tiangongPulseRing.scale.set(pulse, pulse, 1);
      }

      // Animate flowing luminous comet ribbons along every ocean current
      if (this.config.layers.oceanCurrents && this.currentFlowRibbons) {
        const posAttr = this.currentFlowRibbons.geometry.getAttribute('position') as THREE.BufferAttribute;
        const colAttr = this.currentFlowRibbons.geometry.getAttribute('color') as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;
        const colArr = colAttr.array as Float32Array;

        const streaksPerCurrent = 8;
        const segsPerStreak = 6;
        const streakSpan = 0.085; // each glowing pulse spans ~8.5% of the current spline
        const rStream = EARTH_RADIUS * 1.0065;
        const p0 = new THREE.Vector3();
        const p1 = new THREE.Vector3();

        let segCursor = 0;
        for (let i = 0; i < this.currentFlowSplines.length; i++) {
          const { curve, isWarm } = this.currentFlowSplines[i];
          const rCol = isWarm ? 1.0 : 0.22;
          const gCol = isWarm ? 0.42 : 0.90;
          const bCol = isWarm ? 0.36 : 1.0;

          for (let b = 0; b < streaksPerCurrent; b++) {
            const headT = (this.elapsedSec * 0.065 + b / streaksPerCurrent + i * 0.11) % 1;
            for (let s = 0; s < segsPerStreak; s++) {
              const base = segCursor * 6;
              segCursor++;

              const t0 = headT - (s / segsPerStreak) * streakSpan;
              const t1 = headT - ((s + 1) / segsPerStreak) * streakSpan;
              if (t1 < 0 || t0 > 1) {
                posArr[base] = posArr[base + 1] = posArr[base + 2] = 0;
                posArr[base + 3] = posArr[base + 4] = posArr[base + 5] = 0;
                continue;
              }

              curve.getPoint(Math.max(0, Math.min(1, t0)), p0);
              curve.getPoint(Math.max(0, Math.min(1, t1)), p1);
              p0.normalize().multiplyScalar(rStream);
              p1.normalize().multiplyScalar(rStream);

              posArr[base] = p0.x;
              posArr[base + 1] = p0.y;
              posArr[base + 2] = p0.z;
              posArr[base + 3] = p1.x;
              posArr[base + 4] = p1.y;
              posArr[base + 5] = p1.z;

              // Bright glowing head tapering smoothly to transparent tail
              const f0 = Math.pow(1 - s / segsPerStreak, 1.5);
              const f1 = Math.pow(1 - (s + 1) / segsPerStreak, 1.5);
              colArr[base] = rCol * f0;
              colArr[base + 1] = gCol * f0;
              colArr[base + 2] = bCol * f0;
              colArr[base + 3] = rCol * f1;
              colArr[base + 4] = gCol * f1;
              colArr[base + 5] = bCol * f1;
            }
          }
        }
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
      }

      if (this.config.layers.birdMigration && this.flywayDots) {
        const posAttr = this.flywayDots.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const tmp = new THREE.Vector3();
        for (let i = 0; i < this.flywaySplines.length; i++) {
          const curve = this.flywaySplines[i];
          for (let b = 0; b < 7; b++) {
            const t = (this.elapsedSec * 0.06 + b / 7 + i * 0.19) % 1;
            curve.getPoint(t, tmp);
            tmp.normalize().multiplyScalar(EARTH_RADIUS * 1.012);
            const idx = (i * 7 + b) * 3;
            arr[idx] = tmp.x;
            arr[idx + 1] = tmp.y;
            arr[idx + 2] = tmp.z;
          }
        }
        posAttr.needsUpdate = true;
      }

      if (this.config.layers.tourism && this.tourismFlowDots) {
        const posAttr = this.tourismFlowDots.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const tmp = new THREE.Vector3();
        for (let i = 0; i < this.tourismArcCurves.length; i++) {
          const curve = this.tourismArcCurves[i].curve;
          for (let b = 0; b < 5; b++) {
            const t = (this.elapsedSec * 0.14 + b / 5 + i * 0.17) % 1;
            curve.getPoint(t, tmp);
            const idx = (i * 5 + b) * 3;
            arr[idx] = tmp.x;
            arr[idx + 1] = tmp.y;
            arr[idx + 2] = tmp.z;
          }
        }
        posAttr.needsUpdate = true;
      }

      if (this.config.layers.chunyun && this.chunyunFlowDots) {
        const posAttr = this.chunyunFlowDots.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const tmp = new THREE.Vector3();
        const dotsPerArc = 6;
        for (let i = 0; i < this.chunyunArcCurves.length; i++) {
          const curve = this.chunyunArcCurves[i].curve;
          for (let b = 0; b < dotsPerArc; b++) {
            const t = (this.elapsedSec * 0.22 + b / dotsPerArc + i * 0.13) % 1;
            curve.getPoint(t, tmp);
            const idx = (i * dotsPerArc + b) * 3;
            arr[idx] = tmp.x;
            arr[idx + 1] = tmp.y;
            arr[idx + 2] = tmp.z;
          }
        }
        posAttr.needsUpdate = true;
      }

      // Animate probe pin subtle pulse
      if (this.probePin && this.probePin.visible) {
        const pScale = 1.0 + 0.25 * Math.sin(this.elapsedSec * 4.5);
        this.probePin.scale.set(pScale, pScale, 1);
      }

      this.updateAstronomy(new Date());
      this.updateWindParticles(dt);
      this.updateRainParticles(dt);
      if (this.config.layers.flights) {
        // Throttle aircraft dead-reckoning to once every 2.0s to minimize CPU usage across thousands of flights
        this.flightAdvanceAccum += dt;
        if (this.flightAdvanceAccum >= 2.0) {
          advanceFlights(this.flightSnapshot, this.flightAdvanceAccum);
          this.flightAdvanceAccum = 0;
        }
      }

      this.renderer.render(this.scene, this.camera);
      this.drawLabels();
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  private hideFlightTooltip(): void {
    this.hoveredFlight = null;
    if (this.flightRouteDebounce !== null) {
      window.clearTimeout(this.flightRouteDebounce);
      this.flightRouteDebounce = null;
    }
    if (this.flightTooltipEl) {
      this.flightTooltipEl.style.display = 'none';
    }
  }

  private handleFlightHover(clientX: number, clientY: number): void {
    if (!this.config.layers.flights || this.visibleFlights.length === 0) {
      this.hideFlightTooltip();
      return;
    }

    const hitRadiusSq = 14 * 14;
    let best: FlightAircraft | null = null;
    let bestDistSq = hitRadiusSq;

    for (let i = 0; i < this.visibleFlights.length; i++) {
      const vf = this.visibleFlights[i];
      const dx = vf.sx - clientX;
      const dy = vf.sy - clientY;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        best = vf.ac;
      }
    }

    if (!best) {
      if (this.hoveredFlight) {
        this.hideFlightTooltip();
        this.renderer.domElement.style.cursor = 'grab';
      }
      return;
    }

    this.hoveredCursorX = clientX;
    this.hoveredCursorY = clientY;
    this.renderer.domElement.style.cursor = 'pointer';

    const changed = !this.hoveredFlight || this.hoveredFlight.icao24 !== best.icao24;
    this.hoveredFlight = best;

    const cached = getCachedFlightRoute(best.callsign);
    this.renderFlightTooltip(best, cached, cached === undefined);

    if (changed && cached === undefined) {
      if (this.flightRouteDebounce !== null) {
        window.clearTimeout(this.flightRouteDebounce);
      }
      const targetFlight = best;
      this.flightRouteDebounce = window.setTimeout(() => {
        void fetchFlightRoute(targetFlight.callsign).then((route) => {
          if (this.hoveredFlight && this.hoveredFlight.icao24 === targetFlight.icao24) {
            this.renderFlightTooltip(targetFlight, route, false);
          }
        });
      }, 150);
    }
  }

  private renderFlightTooltip(ac: FlightAircraft, route: FlightRouteInfo | undefined, loading: boolean): void {
    const el = this.flightTooltipEl;
    if (!el) return;

    const isZh = this.config.language === 'zh-CN' || this.config.language === 'zh-TW';
    const altKm = (ac.altitudeM / 1000).toFixed(1);
    const speedKmh = Math.round(ac.velocityMs * 3.6);
    const headingDeg = Math.round(ac.headingDeg);

    const flightTitle =
      route && route.found && route.callsignIata && route.callsignIata !== ac.callsign
        ? `✈ ${route.callsignIata} (${ac.callsign})`
        : `✈ ${ac.callsign || ac.icao24.toUpperCase()}`;

    const airlineStr = route && route.found && route.airlineName ? route.airlineName : ac.country || '';

    let routeHtml = '';
    if (route && route.found) {
      routeHtml = `
        <div class="ft-route">
          <div class="ft-airport">
            <span class="ft-iata">${route.originIata || '---'}</span>
            <span class="ft-city">${route.originCity || route.originName || ''}</span>
          </div>
          <span class="ft-arrow">→</span>
          <div class="ft-airport dest">
            <span class="ft-iata">${route.destIata || '---'}</span>
            <span class="ft-city">${route.destCity || route.destName || ''}</span>
          </div>
        </div>
      `;
    } else if (loading) {
      routeHtml = `<div class="ft-route-status">${isZh ? '正在查询出发地与目的地...' : 'Looking up origin & destination...'}</div>`;
    } else {
      routeHtml = `<div class="ft-route-status">${isZh ? '暂无公开航线信息 (通航/包机)' : 'Route unavailable (charter / GA)'}</div>`;
    }

    el.innerHTML = `
      <div class="ft-head">
        <span class="ft-callsign">${flightTitle}</span>
        <span class="ft-airline">${airlineStr}</span>
      </div>
      ${routeHtml}
      <div class="ft-meta">
        <span>${isZh ? '高度' : 'Alt'} ${altKm} km</span>
        <span>${isZh ? '速度' : 'Spd'} ${speedKmh} km/h</span>
        <span>${isZh ? '航向' : 'Hdg'} ${headingDeg}°</span>
      </div>
    `;

    el.style.display = 'block';
    const rect = el.getBoundingClientRect();
    let left = this.hoveredCursorX + 16;
    let top = this.hoveredCursorY + 16;
    if (left + rect.width > window.innerWidth - 12) {
      left = Math.max(12, this.hoveredCursorX - rect.width - 14);
    }
    if (top + rect.height > window.innerHeight - 12) {
      top = Math.max(12, this.hoveredCursorY - rect.height - 14);
    }
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }

  public stop(): void {
    cancelAnimationFrame(this.animFrameId);
  }
}
