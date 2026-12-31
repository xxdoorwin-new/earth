export interface IsohyetLevel {
  mm: number;
  label: string;
  colorHex: number;
  cssColor: string;
  opacity: number;
}

export interface IsohyetSegmentBatch {
  level: IsohyetLevel;
  /** Pairs of [lat0, lon0, lat1, lon1] */
  segments: number[];
  /** Selected label anchors along this contour */
  labelAnchors: Array<{ lat: number; lon: number }>;
}

export interface PrecipLandmark {
  name: string;
  value: string;
  icon: string;
  lat: number;
  lon: number;
  color: string;
  tier: 1 | 2;
}

export const ISOHYET_LEVELS: IsohyetLevel[] = [
  { mm: 200, label: '200mm', colorHex: 0xf59e0b, cssColor: '#fbbf24', opacity: 0.78 },
  { mm: 400, label: '400mm', colorHex: 0xa3e635, cssColor: '#bef264', opacity: 0.80 },
  { mm: 800, label: '800mm', colorHex: 0x22c55e, cssColor: '#4ade80', opacity: 0.86 },
  { mm: 1500, label: '1500mm', colorHex: 0x06b6d4, cssColor: '#22d3ee', opacity: 0.90 },
  { mm: 2500, label: '2500mm', colorHex: 0x3b82f6, cssColor: '#60a5fa', opacity: 0.94 },
  { mm: 3500, label: '3500mm', colorHex: 0xa855f7, cssColor: '#c084fc', opacity: 0.95 }
];

export const PRECIP_LANDMARKS: PrecipLandmark[] = [
  { name: '印度乞拉朋齐(世界雨极)', value: '~11800mm/年', icon: '🌧️', lat: 25.3, lon: 91.7, color: '#c084fc', tier: 1 },
  { name: '哥伦比亚乔科省(多雨极)', value: '~10000mm/年', icon: '🌧️', lat: 5.7, lon: -76.6, color: '#c084fc', tier: 1 },
  { name: '马来群岛/巴布亚雨带', value: '3000-4500mm', icon: '🌧️', lat: -2.0, lon: 118.0, color: '#60a5fa', tier: 1 },
  { name: '亚马孙热带雨林', value: '2500-3500mm', icon: '🌧️', lat: -3.5, lon: -62.0, color: '#60a5fa', tier: 1 },
  { name: '刚果盆地雨林', value: '1800-2500mm', icon: '🌧️', lat: 0.5, lon: 20.0, color: '#22d3ee', tier: 1 },
  { name: '秦岭-淮河800mm湿润线', value: '800mm/年', icon: '💧', lat: 33.2, lon: 112.0, color: '#4ade80', tier: 1 },
  { name: '华南/台湾多雨区', value: '1600-2500mm', icon: '🌧️', lat: 23.5, lon: 118.0, color: '#22d3ee', tier: 2 },
  { name: '日本太平洋沿岸', value: '1500-2200mm', icon: '💧', lat: 34.5, lon: 137.0, color: '#22d3ee', tier: 2 },
  { name: '西欧温带海洋湿润区', value: '800-1500mm', icon: '💧', lat: 53.0, lon: -2.0, color: '#4ade80', tier: 2 },
  { name: '北美西北太平洋雨岸', value: '2000-3000mm', icon: '🌧️', lat: 50.0, lon: -126.0, color: '#60a5fa', tier: 2 },
  { name: '智利阿塔卡马(世界旱极)', value: '<15mm/年', icon: '🏜️', lat: -23.5, lon: -69.5, color: '#fbbf24', tier: 1 },
  { name: '撒哈拉极旱核心', value: '<50mm/年', icon: '🏜️', lat: 23.0, lon: 13.0, color: '#fbbf24', tier: 1 },
  { name: '阿拉伯鲁卜哈利沙漠', value: '<60mm/年', icon: '🏜️', lat: 20.5, lon: 50.0, color: '#fbbf24', tier: 1 },
  { name: '塔克拉玛干/中亚旱区', value: '<80mm/年', icon: '🏜️', lat: 39.5, lon: 83.0, color: '#fbbf24', tier: 1 },
  { name: '澳大利亚中西部旱区', value: '<200mm/年', icon: '🏜️', lat: -24.5, lon: 129.0, color: '#fbbf24', tier: 1 },
  { name: '纳米布/卡拉哈里旱区', value: '<150mm/年', icon: '🏜️', lat: -24.0, lon: 16.0, color: '#fbbf24', tier: 2 },
  { name: '南极冰盖极地荒漠', value: '<150mm/年', icon: '❄️', lat: -78.0, lon: 20.0, color: '#fbbf24', tier: 2 }
];

interface PrecipGaussian {
  lat: number;
  lon: number;
  sLat: number;
  sLon: number;
  deltaMm: number;
}

// Regional annual precipitation anomalies (wet monsoon/rainforest peaks & dry desert troughs)
const PRECIP_ANOMALIES: PrecipGaussian[] = [
  // Wet Equatorial & Tropical Rainforests
  { lat: -2.0, lon: -63.0, sLat: 11, sLon: 16, deltaMm: 1550 },  // Amazon
  { lat: 5.5, lon: -77.0, sLat: 5, sLon: 5, deltaMm: 2400 },    // Colombia Choco
  { lat: 0.5, lon: 19.0, sLat: 8, sLon: 12, deltaMm: 1050 },    // Congo Basin
  { lat: 5.0, lon: -10.0, sLat: 5, sLon: 7, deltaMm: 1200 },    // West Africa Guinea Coast
  { lat: -1.5, lon: 115.0, sLat: 10, sLon: 22, deltaMm: 1850 }, // Indonesia / Borneo / Maritime Continent
  { lat: -4.5, lon: 142.0, sLat: 7, sLon: 12, deltaMm: 1900 },  // New Guinea

  // Asian Monsoon Belt (India, SE Asia, South China, Japan, Korea)
  { lat: 24.5, lon: 92.5, sLat: 7, sLon: 8, deltaMm: 2450 },    // NE India / Bangladesh / Myanmar
  { lat: 14.0, lon: 74.5, sLat: 6, sLon: 4, deltaMm: 1650 },    // India Western Ghats
  { lat: 15.0, lon: 103.0, sLat: 9, sLon: 10, deltaMm: 1100 },  // Indochina
  { lat: 24.5, lon: 115.5, sLat: 7.5, sLon: 10, deltaMm: 1050 },// South & SE China
  { lat: 34.5, lon: 136.0, sLat: 7, sLon: 8, deltaMm: 950 },    // Japan & Korea
  { lat: 14.0, lon: 122.0, sLat: 7, sLon: 6, deltaMm: 1350 },   // Philippines

  // Mid-Latitude Oceanic Wet Belts
  { lat: 52.0, lon: -128.0, sLat: 9, sLon: 7, deltaMm: 1550 },  // Pacific NW (BC/Alaska)
  { lat: -46.0, lon: -74.0, sLat: 8, sLon: 4, deltaMm: 1800 },  // Southern Chile Wet Coast
  { lat: 58.0, lon: 3.0, sLat: 10, sLon: 11, deltaMm: 620 },    // UK / Norway / West Europe
  { lat: -42.5, lon: 171.0, sLat: 6, sLon: 5, deltaMm: 1300 },  // New Zealand West Coast
  { lat: 34.0, lon: -84.0, sLat: 8, sLon: 11, deltaMm: 680 },   // SE United States

  // Major Global Dry & Desert Belts (negative anomalies)
  { lat: 23.0, lon: 13.0, sLat: 10, sLon: 24, deltaMm: -1050 }, // Sahara
  { lat: 22.0, lon: 47.0, sLat: 9, sLon: 13, deltaMm: -980 },   // Arabian Desert
  { lat: 31.0, lon: 62.0, sLat: 8, sLon: 12, deltaMm: -850 },   // Iran / Afghanistan / Thar
  { lat: 41.5, lon: 78.0, sLat: 8.5, sLon: 20, deltaMm: -760 }, // Central Asia / Taklamakan / Gobi
  { lat: 39.5, lon: 102.0, sLat: 6.5, sLon: 10, deltaMm: -580 },// Inner Mongolia / Hexi / Loess
  { lat: 33.0, lon: 88.0, sLat: 5.5, sLon: 9, deltaMm: -520 },  // Northern Tibetan Plateau
  { lat: -24.5, lon: 130.0, sLat: 9, sLon: 16, deltaMm: -860 }, // Australian Outback
  { lat: -21.0, lon: -70.0, sLat: 12, sLon: 6, deltaMm: -1050 },// Atacama & Peruvian Dry Coast
  { lat: -44.0, lon: -67.5, sLat: 8, sLon: 5, deltaMm: -580 },  // Patagonian Rain Shadow
  { lat: -23.0, lon: 17.0, sLat: 9, sLon: 9, deltaMm: -820 },   // Namib & Kalahari
  { lat: 33.0, lon: -112.0, sLat: 8, sLon: 10, deltaMm: -780 }, // SW US / Sonora Desert
  { lat: 72.0, lon: -40.0, sLat: 10, sLon: 25, deltaMm: -350 }, // Greenland Interior
  { lat: 64.0, lon: 115.0, sLat: 10, sLon: 32, deltaMm: -320 }, // East Siberia Continental Dry
  { lat: -80.0, lon: 0.0, sLat: 12, sLon: 180, deltaMm: -420 }  // Antarctica Polar Desert
];

function lonDiffDeg(a: number, b: number): number {
  let d = a - b;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/**
 * Evaluates a realistic global annual precipitation climatology (mm/year).
 */
export function sampleAnnualPrecipMm(lat: number, lon: number): number {
  const absLat = Math.abs(lat);
  // Zonal baseline: ITCZ wet peak near equator, subtropical dry belt around 24°, mid-lat storm track ~50°, polar dry
  const itcz = 1480 * Math.exp(-Math.pow(absLat / 13.5, 2));
  const subtropDry = -520 * Math.exp(-Math.pow((absLat - 25.5) / 10.5, 2));
  const midLatStorm = 680 * Math.exp(-Math.pow((absLat - 50.0) / 14.0, 2));
  const polarDrop = -320 * Math.exp(-Math.pow((absLat - 82.0) / 14.0, 2));

  let mm = 480 + itcz + subtropDry + midLatStorm + polarDrop;

  for (let i = 0; i < PRECIP_ANOMALIES.length; i++) {
    const g = PRECIP_ANOMALIES[i];
    const dLat = (lat - g.lat) / g.sLat;
    if (Math.abs(dLat) > 3.2) continue;
    const dLon = lonDiffDeg(lon, g.lon) / g.sLon;
    if (Math.abs(dLon) > 3.2) continue;
    mm += g.deltaMm * Math.exp(-0.5 * (dLat * dLat + dLon * dLon));
  }

  return Math.max(15, Math.min(5000, mm));
}

/**
 * Generates global annual precipitation contour lines (isohyets) via Marching Squares.
 */
export function buildPrecipitationIsohyets(): IsohyetSegmentBatch[] {
  const step = 2.5;
  const latMin = -80;
  const latMax = 80;
  const lonMin = -180;
  const lonMax = 180;

  const nLat = Math.round((latMax - latMin) / step) + 1;
  const nLon = Math.round((lonMax - lonMin) / step) + 1;

  const grid = new Float32Array(nLat * nLon);
  for (let r = 0; r < nLat; r++) {
    const lat = latMin + r * step;
    for (let c = 0; c < nLon; c++) {
      const lon = lonMin + c * step;
      grid[r * nLon + c] = sampleAnnualPrecipMm(lat, lon);
    }
  }

  const interp = (v0: number, v1: number, iso: number): number => {
    const dv = v1 - v0;
    if (Math.abs(dv) < 1e-6) return 0.5;
    return Math.max(0, Math.min(1, (iso - v0) / dv));
  };

  // Marching Squares lookup table: edge indices 0=bottom, 1=right, 2=top, 3=left
  const MS_TABLE: number[][][] = [
    [],
    [[3, 0]],
    [[0, 1]],
    [[3, 1]],
    [[1, 2]],
    [[3, 2], [0, 1]],
    [[0, 2]],
    [[3, 2]],
    [[2, 3]],
    [[0, 2]],
    [[0, 3], [1, 2]],
    [[1, 2]],
    [[1, 3]],
    [[0, 1]],
    [[3, 0]],
    []
  ];

  const batches: IsohyetSegmentBatch[] = [];

  for (const level of ISOHYET_LEVELS) {
    const iso = level.mm;
    const segments: number[] = [];
    const labelAnchors: Array<{ lat: number; lon: number }> = [];
    let segCounter = 0;

    for (let r = 0; r < nLat - 1; r++) {
      const lat0 = latMin + r * step;
      const lat1 = lat0 + step;
      for (let c = 0; c < nLon - 1; c++) {
        const lon0 = lonMin + c * step;
        const lon1 = lon0 + step;

        const v0 = grid[r * nLon + c];             // bottom-left (lat0, lon0)
        const v1 = grid[r * nLon + (c + 1)];       // bottom-right (lat0, lon1)
        const v2 = grid[(r + 1) * nLon + (c + 1)]; // top-right (lat1, lon1)
        const v3 = grid[(r + 1) * nLon + c];       // top-left (lat1, lon0)

        const idx =
          (v0 >= iso ? 1 : 0) |
          (v1 >= iso ? 2 : 0) |
          (v2 >= iso ? 4 : 0) |
          (v3 >= iso ? 8 : 0);

        const edges = MS_TABLE[idx];
        if (edges.length === 0) continue;

        const edgePoint = (e: number): [number, number] => {
          if (e === 0) return [lat0, lon0 + interp(v0, v1, iso) * step];
          if (e === 1) return [lat0 + interp(v1, v2, iso) * step, lon1];
          if (e === 2) return [lat1, lon0 + interp(v3, v2, iso) * step];
          return [lat0 + interp(v0, v3, iso) * step, lon0];
        };

        for (let k = 0; k < edges.length; k++) {
          const [eA, eB] = edges[k];
          const pA = edgePoint(eA);
          const pB = edgePoint(eB);
          segments.push(pA[0], pA[1], pB[0], pB[1]);

          // Sample a sparse subset of contour points for numeric isohyet labels (e.g., "800mm")
          if (segCounter % 42 === 12) {
            labelAnchors.push({
              lat: (pA[0] + pB[0]) * 0.5,
              lon: (pA[1] + pB[1]) * 0.5
            });
          }
          segCounter++;
        }
      }
    }

    batches.push({ level, segments, labelAnchors });
  }

  return batches;
}
