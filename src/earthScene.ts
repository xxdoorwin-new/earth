import * as THREE from 'three';
import { getMoonInfo, getSubsolarPoint } from './astronomy';
import {
  aqiToColor,
  ECOLOGY_ROUTES,
  OCEAN_CURRENTS,
  TECTONIC_PLATES,
  type CityAQI,
  type EarthquakeEvent,
  type NaturalEvent,
  type SubseaNetworkData
} from './ecologyService';
import { advanceFlights, type FlightSnapshot } from './flightService';
import { MAJOR_CITIES, MAJOR_MOUNTAINS, MAJOR_RIVERS } from './geoData';
import { altitudeKmToGlobeRadius, type TrackedSatellite } from './satelliteService';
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
  private flightSnapshot: FlightSnapshot = { aircraft: [], updatedAt: 0, source: 'cache' };

  private satellitePoints!: THREE.Points;
  private trackedSatellites: TrackedSatellite[] = [];

  private geologyGroup = new THREE.Group();
  private earthquakes: EarthquakeEvent[] = [];
  private naturalEvents: NaturalEvent[] = [];
  private cityAQIs: CityAQI[] = [];

  private oceanCurrentsGroup = new THREE.Group();
  private currentFlowSplines: Array<{ curve: THREE.CatmullRomCurve3; isWarm: boolean }> = [];
  private currentFlowDots!: THREE.Points;

  private routesGroup = new THREE.Group();
  private flywaySplines: THREE.CatmullRomCurve3[] = [];
  private flywayDots!: THREE.Points;
  private subseaCablesMesh: THREE.LineSegments | null = null;
  private subseaNodesMesh: THREE.Points | null = null;
  private subseaNetwork: SubseaNetworkData | null = null;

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
    this.buildEcologyRoutes();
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
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging || !this.isInteractive()) return;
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
      this.routesGroup.remove(this.subseaCablesMesh);
      this.subseaCablesMesh.geometry.dispose();
    }
    if (this.subseaNodesMesh) {
      this.routesGroup.remove(this.subseaNodesMesh);
      this.subseaNodesMesh.geometry.dispose();
    }

    const rCable = EARTH_RADIUS * 1.0045;
    const cablePositions: number[] = [];
    const cableColors: number[] = [];
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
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
          if (Math.abs(lon1 - lon0) > 120) continue; // skip antimeridian wrap jump
          latLonToVec3(lat0, lon0, rCable, vA);
          latLonToVec3(lat1, lon1, rCable, vB);
          cablePositions.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z);
          cableColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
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
    this.routesGroup.add(this.subseaCablesMesh);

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
    this.routesGroup.add(this.subseaNodesMesh);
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
    const r = EARTH_RADIUS * 1.005;
    const warmMat = new THREE.LineBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const coldMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });

    for (const cur of OCEAN_CURRENTS) {
      const pts = cur.coords.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 8).map((p) => p.normalize().multiplyScalar(r));
      this.oceanCurrentsGroup.add(
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), cur.type === 'warm' ? warmMat : coldMat)
      );
      this.currentFlowSplines.push({ curve, isWarm: cur.type === 'warm' });
    }

    // Animated flowing current beads (6 beads per current)
    const count = this.currentFlowSplines.length * 6;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < this.currentFlowSplines.length; i++) {
      const isWarm = this.currentFlowSplines[i].isWarm;
      for (let b = 0; b < 6; b++) {
        const idx = (i * 6 + b) * 3;
        col[idx] = isWarm ? 1.0 : 0.35;
        col[idx + 1] = isWarm ? 0.55 : 0.92;
        col[idx + 2] = isWarm ? 0.45 : 1.0;
      }
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dotGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.currentFlowDots = new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({
        size: 0.024,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.oceanCurrentsGroup.add(this.currentFlowDots);
    this.oceanCurrentsGroup.visible = false;
    this.earthGroup.add(this.oceanCurrentsGroup);
  }

  private buildEcologyRoutes(): void {
    const flywayMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    const shipMat = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });
    const cableMat = new THREE.LineBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });

    for (const route of ECOLOGY_ROUTES) {
      const r =
        route.kind === 'flyway'
          ? EARTH_RADIUS * 1.011
          : route.kind === 'shipping'
            ? EARTH_RADIUS * 1.005
            : EARTH_RADIUS * 1.004;
      const pts = route.coords.map(([lat, lon]) => latLonToVec3(lat, lon, r));
      const curve = new THREE.CatmullRomCurve3(pts);
      const smooth = curve.getPoints(pts.length * 8).map((p) => p.normalize().multiplyScalar(r));
      const mat = route.kind === 'flyway' ? flywayMat : route.kind === 'shipping' ? shipMat : cableMat;
      this.routesGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(smooth), mat));
      if (route.kind === 'flyway') {
        this.flywaySplines.push(curve);
      }
    }

    // Animated migrating bird flock dots along flyways
    const flockCount = this.flywaySplines.length * 7;
    const pos = new Float32Array(flockCount * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.flywayDots = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0x6ee7b7,
        size: 0.022,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.routesGroup.add(this.flywayDots);
    this.routesGroup.visible = false;
    this.earthGroup.add(this.routesGroup);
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
    this.routesGroup.visible = config.layers.migrationAndRoutes;
    this.moonGroup.visible = config.layers.moon;

    this.renderer.domElement.style.cursor = this.isInteractive() ? 'grab' : 'default';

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
      !this.config.layers.migrationAndRoutes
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

    // 1b. Live Commercial Passenger Aircraft (rotated to true screen heading + callsigns when zoomed in)
    if (this.config.layers.flights && this.flightSnapshot.aircraft.length > 0) {
      const showCallsigns = this.camera.position.z < 2.65;
      const rPlane = EARTH_RADIUS * 1.008;
      const list = this.flightSnapshot.aircraft;
      const planeScale = this.camera.position.z < 2.4 ? 1.15 : 0.85;

      for (let i = 0; i < list.length; i++) {
        const ac = list[i];
        const p = projectGeo(ac.lat, ac.lon, rPlane);
        if (!p) continue;

        // Project a short step ahead along the aircraft's true heading to get exact 2D screen angle
        const hdgRad = ac.headingDeg * DEG2RAD;
        const aheadLat = Math.max(-84, Math.min(84, ac.lat + Math.cos(hdgRad) * 0.45));
        const aheadLon = ac.lon + (Math.sin(hdgRad) * 0.45) / Math.max(0.2, Math.cos(ac.lat * DEG2RAD));
        const pAhead = projectGeo(aheadLat, aheadLon, rPlane);
        const screenAngle = pAhead ? Math.atan2(pAhead.sy - p.sy, pAhead.sx - p.sx) : 0;

        ctx.save();
        ctx.translate(p.sx, p.sy);
        ctx.rotate(screenAngle);
        ctx.globalAlpha = Math.min(0.95, p.alpha * 0.92);

        // Subtle short contrail behind aircraft
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-4 * planeScale, 0);
        ctx.lineTo(-12 * planeScale, 0);
        ctx.stroke();

        // Crisp mini airliner silhouette (nose pointing +X)
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(5.2 * planeScale, 0);
        ctx.lineTo(1.0 * planeScale, -1.1 * planeScale);
        ctx.lineTo(-1.2 * planeScale, -4.6 * planeScale);
        ctx.lineTo(-2.4 * planeScale, -4.4 * planeScale);
        ctx.lineTo(-1.3 * planeScale, -1.0 * planeScale);
        ctx.lineTo(-4.2 * planeScale, -0.7 * planeScale);
        ctx.lineTo(-5.2 * planeScale, -2.1 * planeScale);
        ctx.lineTo(-5.8 * planeScale, -1.9 * planeScale);
        ctx.lineTo(-5.1 * planeScale, 0);
        ctx.lineTo(-5.8 * planeScale, 1.9 * planeScale);
        ctx.lineTo(-5.2 * planeScale, 2.1 * planeScale);
        ctx.lineTo(-4.2 * planeScale, 0.7 * planeScale);
        ctx.lineTo(-1.3 * planeScale, 1.0 * planeScale);
        ctx.lineTo(-2.4 * planeScale, 4.4 * planeScale);
        ctx.lineTo(-1.2 * planeScale, 4.6 * planeScale);
        ctx.lineTo(1.0 * planeScale, 1.1 * planeScale);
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

    // 1c. Real-time Artificial Satellites labels (BeiDou / Weather / GPS; more shown when zoomed in)
    if (this.config.layers.satellites && this.trackedSatellites.length > 0) {
      const showStarlinkNames = this.camera.position.z < 2.2;
      for (let i = 0; i < this.trackedSatellites.length; i++) {
        const s = this.trackedSatellites[i];
        if (!s.valid) continue;
        if (s.group === 'starlink' && !showStarlinkNames) continue;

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

        if (eq.mag >= 5.3 || this.camera.position.z < 2.8) {
          ctx.globalAlpha = p.alpha * 0.92;
          ctx.font = '600 10px "Segoe UI", "Microsoft YaHei", sans-serif';
          const tag = `M${eq.mag.toFixed(1)}`;
          const tw = ctx.measureText(tag).width;
          if (canPlace(p.sx + 6, p.sy - 6, tw + 4, 12)) {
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

    // 1e. Ocean Current Chinese Names
    if (this.config.layers.oceanCurrents) {
      for (const cur of OCEAN_CURRENTS) {
        const mid = cur.coords[Math.floor(cur.coords.length / 2)];
        const p = projectGeo(mid[0], mid[1], EARTH_RADIUS * 1.006);
        if (!p) continue;
        ctx.font = '500 10.5px "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(cur.name).width;
        if (!canPlace(p.sx - tw * 0.5, p.sy - 7, tw + 6, 14)) continue;
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.9;
        ctx.fillStyle = cur.type === 'warm' ? '#fda4af' : '#67e8f9';
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 4;
        ctx.fillText(cur.name, p.sx - tw * 0.5, p.sy);
        ctx.restore();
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

    // 1g. Subsea Landing Station Network Node labels when zoomed in closely
    if (this.config.layers.migrationAndRoutes && this.subseaNetwork && this.camera.position.z < 2.55) {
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

      // Animate ocean current flow beads & migrating bird flyway dots
      if (this.config.layers.oceanCurrents && this.currentFlowDots) {
        const posAttr = this.currentFlowDots.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const tmp = new THREE.Vector3();
        for (let i = 0; i < this.currentFlowSplines.length; i++) {
          const curve = this.currentFlowSplines[i].curve;
          for (let b = 0; b < 6; b++) {
            const t = (this.elapsedSec * 0.08 + b / 6 + i * 0.13) % 1;
            curve.getPoint(t, tmp);
            tmp.normalize().multiplyScalar(EARTH_RADIUS * 1.0065);
            const idx = (i * 6 + b) * 3;
            arr[idx] = tmp.x;
            arr[idx + 1] = tmp.y;
            arr[idx + 2] = tmp.z;
          }
        }
        posAttr.needsUpdate = true;
      }

      if (this.config.layers.migrationAndRoutes && this.flywayDots) {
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

      // Animate probe pin subtle pulse
      if (this.probePin && this.probePin.visible) {
        const pScale = 1.0 + 0.25 * Math.sin(this.elapsedSec * 4.5);
        this.probePin.scale.set(pScale, pScale, 1);
      }

      this.updateAstronomy(new Date());
      this.updateWindParticles(dt);
      this.updateRainParticles(dt);
      if (this.config.layers.flights) {
        advanceFlights(this.flightSnapshot, dt);
      }

      this.renderer.render(this.scene, this.camera);
      this.drawLabels();
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.animFrameId);
  }
}
