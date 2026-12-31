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

// ================= 2. Complete Global Ocean Surface Currents (All 5 Major Gyres + 360° ACC) =================
export const OCEAN_CURRENTS: OceanCurrentDef[] = [
  // ---- North Pacific Gyre ----
  {
    name: '太平洋北赤道暖流',
    type: 'warm',
    coords: [[14, -108], [13, -125], [13, -145], [13, -165], [13, 175], [13, 155], [14, 138], [16, 126]]
  },
  {
    name: '黑潮暖流',
    type: 'warm',
    coords: [[16, 126], [21, 122], [26, 125], [31, 131], [34, 137], [36, 143], [38, 152]]
  },
  {
    name: '北太平洋暖流',
    type: 'warm',
    coords: [[38, 152], [40, 168], [41, -176], [42, -160], [43, -144], [44, -132]]
  },
  {
    name: '阿拉斯加暖流',
    type: 'warm',
    coords: [[44, -132], [50, -134], [56, -138], [59, -148], [55, -162]]
  },
  {
    name: '加利福尼亚寒流',
    type: 'cold',
    coords: [[44, -132], [39, -126], [33, -122], [26, -116], [19, -110], [14, -108]]
  },
  {
    name: '亲潮寒流',
    type: 'cold',
    coords: [[58, 166], [52, 160], [46, 153], [42, 147], [38, 144]]
  },
  {
    name: '太平洋赤道逆流',
    type: 'warm',
    coords: [[6, 132], [6, 155], [6, 178], [6, -160], [6, -135], [6, -110], [6, -90]]
  },

  // ---- South Pacific Gyre ----
  {
    name: '太平洋南赤道暖流',
    type: 'warm',
    coords: [[-4, -86], [-5, -105], [-6, -128], [-7, -152], [-8, -175], [-10, 168], [-14, 156]]
  },
  {
    name: '东澳大利亚暖流',
    type: 'warm',
    coords: [[-14, 156], [-21, 154], [-29, 154], [-36, 152], [-42, 154]]
  },
  {
    name: '南太平洋西风漂流',
    type: 'cold',
    coords: [[-42, 154], [-45, 172], [-46, -168], [-46, -142], [-45, -115], [-43, -90], [-40, -78]]
  },
  {
    name: '秘鲁寒流',
    type: 'cold',
    coords: [[-40, -78], [-32, -74], [-23, -73], [-14, -78], [-6, -83], [-4, -86]]
  },

  // ---- North Atlantic Gyre ----
  {
    name: '大西洋北赤道暖流',
    type: 'warm',
    coords: [[14, -22], [15, -36], [16, -50], [18, -64], [22, -76]]
  },
  {
    name: '墨西哥湾暖流',
    type: 'warm',
    coords: [[22, -76], [25, -80], [30, -79], [35, -74], [39, -66], [42, -52]]
  },
  {
    name: '北大西洋暖流',
    type: 'warm',
    coords: [[42, -52], [46, -38], [50, -24], [55, -14], [60, -6]]
  },
  {
    name: '挪威暖流',
    type: 'warm',
    coords: [[60, -6], [64, 2], [68, 10], [72, 20]]
  },
  {
    name: '加那利寒流',
    type: 'cold',
    coords: [[45, -14], [38, -13], [31, -15], [24, -18], [16, -21], [14, -22]]
  },
  {
    name: '东格陵兰寒流',
    type: 'cold',
    coords: [[74, -16], [68, -24], [62, -36], [59, -44]]
  },
  {
    name: '拉布拉多寒流',
    type: 'cold',
    coords: [[64, -62], [57, -56], [50, -51], [44, -52], [41, -58]]
  },

  // ---- South Atlantic Gyre ----
  {
    name: '大西洋南赤道暖流',
    type: 'warm',
    coords: [[-6, 8], [-6, -6], [-6, -20], [-8, -33]]
  },
  {
    name: '巴西暖流',
    type: 'warm',
    coords: [[-8, -33], [-16, -37], [-24, -42], [-33, -49], [-40, -52]]
  },
  {
    name: '福克兰寒流',
    type: 'cold',
    coords: [[-54, -64], [-48, -60], [-42, -56], [-38, -53]]
  },
  {
    name: '南大西洋寒流',
    type: 'cold',
    coords: [[-40, -52], [-42, -34], [-41, -14], [-38, 4], [-34, 15]]
  },
  {
    name: '本格拉寒流',
    type: 'cold',
    coords: [[-34, 15], [-26, 13], [-17, 10], [-9, 8], [-6, 8]]
  },

  // ---- Indian Ocean Gyre ----
  {
    name: '北印度洋季风暖流',
    type: 'warm',
    coords: [[6, 52], [11, 61], [12, 72], [9, 83], [6, 94]]
  },
  {
    name: '印度洋南赤道暖流',
    type: 'warm',
    coords: [[-12, 108], [-12, 90], [-12, 72], [-12, 54], [-13, 44]]
  },
  {
    name: '莫桑比克-阿古拉斯暖流',
    type: 'warm',
    coords: [[-13, 44], [-20, 38], [-27, 34], [-34, 27], [-39, 20], [-41, 34]]
  },
  {
    name: '西澳大利亚寒流',
    type: 'cold',
    coords: [[-42, 96], [-35, 108], [-27, 111], [-19, 110], [-12, 108]]
  },

  // ---- Complete 360° Antarctic Circumpolar Current ----
  {
    name: '南极绕极寒流 (大西洋段)',
    type: 'cold',
    coords: [[-56, -68], [-55, -40], [-53, -10], [-52, 20], [-52, 50]]
  },
  {
    name: '南极绕极寒流 (印度洋段)',
    type: 'cold',
    coords: [[-52, 50], [-53, 80], [-55, 112], [-56, 145], [-56, 178]]
  },
  {
    name: '南极绕极寒流 (太平洋段)',
    type: 'cold',
    coords: [[-56, 178], [-57, -155], [-57, -125], [-57, -95], [-56, -68]]
  }
];

// ================= 3. Complete Global Animal Migrations: Birds, Insects, Land Mammals & Marine (30 routes) =================
export interface AnimalMigrationDef {
  name: string;
  species: string;
  icon: string;
  kind: 'bird' | 'insect' | 'mammal' | 'marine';
  primary?: boolean;
  coords: Array<[number, number]>;
}

export const BIRD_FLYWAYS: AnimalMigrationDef[] = [
  // ---------- A. Migratory Birds (14 global flyways & key branches) ----------
  {
    name: '东亚-澳大利西亚通道',
    species: '斑尾塍鹬/勺嘴鹬/黑脸琵鹭',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[68, 170], [60, 152], [50, 136], [40, 122], [33, 120.5], [24, 118], [16, 110], [4, 104], [-7, 114], [-19, 130], [-34, 145], [-41, 172]]
  },
  {
    name: '西太平洋岛链鸟道',
    species: '白额鹱/红颈滨鹬/军舰鸟',
    icon: '🕊️',
    kind: 'bird',
    coords: [[62, 166], [52, 156], [42, 143], [34, 136], [25, 122], [15, 121], [3, 125], [-10, 138], [-27, 153]]
  },
  {
    name: '中国内陆湿地鸟道',
    species: '丹顶鹤/白鹤/鸿雁/大天鹅',
    icon: '🦢',
    kind: 'bird',
    primary: true,
    coords: [[56, 118], [46, 118], [38, 115], [30, 115], [23, 112], [15, 105], [6, 102]]
  },
  {
    name: '太平洋越洋鸟道',
    species: '斑尾塍鹬(不间断飞1.3万km)',
    icon: '🕊️',
    kind: 'bird',
    coords: [[64, -162], [50, -172], [32, -178], [12, 175], [-12, 172], [-36, 174]]
  },
  {
    name: '中亚-青藏鸟道',
    species: '斑头雁(飞越珠峰)/黑颈鹤/蓑羽鹤',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[70, 92], [60, 86], [48, 82], [38, 79], [28, 77], [18, 77], [8, 80]]
  },
  {
    name: '西亚-东非鸟道',
    species: '白鹳/草原雕/红脚隼',
    icon: '🦅',
    kind: 'bird',
    primary: true,
    coords: [[68, 56], [56, 50], [44, 46], [32, 42], [18, 41], [4, 38], [-12, 35], [-28, 28], [-34, 19]]
  },
  {
    name: '黑海-地中海鸟道',
    species: '白鹳/欧亚鹤/家燕',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[66, 30], [54, 28], [44, 29], [36, 24], [28, 18], [16, 14], [4, 16], [-12, 20]]
  },
  {
    name: '东大西洋鸟道',
    species: '红腹滨鹬/黑尾塍鹬/大雁',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[70, 18], [60, 6], [50, 0], [40, -8], [28, -14], [15, -17], [4, -5], [-16, 12], [-33, 18]]
  },
  {
    name: '格陵兰-西欧鸟道',
    species: '白颊黑雁/粉脚雁',
    icon: '🦢',
    kind: 'bird',
    coords: [[72, -32], [64, -18], [55, -5], [45, -4], [35, -6]]
  },
  {
    name: '美洲太平洋鸟道',
    species: '雪雁/黑雁/棕煌蜂鸟',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[68, -156], [56, -134], [44, -124], [32, -116], [20, -105], [8, -82], [-8, -78], [-24, -71], [-46, -73]]
  },
  {
    name: '美洲中部鸟道',
    species: '沙丘鹤/美洲白鹤/斯温森鹰',
    icon: '🦅',
    kind: 'bird',
    primary: true,
    coords: [[66, -116], [54, -108], [42, -102], [30, -98], [18, -94], [8, -78], [-10, -68], [-28, -62], [-44, -66]]
  },
  {
    name: '美洲密西西比鸟道',
    species: '加拿大雁/红喉北蜂鸟/林莺',
    icon: '🕊️',
    kind: 'bird',
    coords: [[64, -96], [50, -94], [38, -90], [28, -89], [16, -85], [4, -75], [-14, -60], [-32, -56]]
  },
  {
    name: '美洲大西洋鸟道',
    species: '红腹滨鹬/鱼鹰/黑头林莺',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[66, -70], [52, -64], [40, -73], [28, -80], [18, -70], [6, -58], [-10, -44], [-26, -48], [-42, -62]]
  },
  {
    name: '北极燕鸥两极跨洋线',
    species: '北极燕鸥(年飞7万km往返两极)',
    icon: '🕊️',
    kind: 'bird',
    primary: true,
    coords: [[72, -38], [50, -28], [22, -22], [0, -16], [-28, -12], [-58, -22]]
  },

  // ---------- B. Insect Migrations (5 iconic insect routes) ----------
  {
    name: '北美帝王蝶大迁徙',
    species: '帝王蝶(加拿大→墨西哥 4500km)',
    icon: '🦋',
    kind: 'insect',
    primary: true,
    coords: [[46, -79], [41, -86], [35, -93], [28, -98], [19.6, -100.3]]
  },
  {
    name: '跨印度洋蜻蜓迁徙',
    species: '薄翅蜻蜓(印度→东非 1.4万km)',
    icon: '🪰',
    kind: 'insect',
    primary: true,
    coords: [[22, 74], [12, 72], [4, 64], [-4, 52], [-6, 39]]
  },
  {
    name: '欧非小红蛱蝶迁徙',
    species: '小红蛱蝶(热带非洲→欧洲 1.2万km)',
    icon: '🦋',
    kind: 'insect',
    primary: true,
    coords: [[10, -6], [22, -8], [34, -5], [46, 3], [58, 12]]
  },
  {
    name: '东亚季风昆虫迁飞',
    species: '黏虫/稻飞虱/草地贪夜蛾',
    icon: '🦋',
    kind: 'insect',
    coords: [[18, 105], [24, 110], [31, 115], [38, 118], [45, 125]]
  },
  {
    name: '澳洲布冈夜蛾迁徙',
    species: '布冈夜蛾(昆士兰→澳洲雪山)',
    icon: '🦋',
    kind: 'insect',
    coords: [[-24, 147], [-29, 148], [-33, 148.5], [-36.4, 148.3]]
  },

  // ---------- C. Terrestrial Mammal Migrations (5 iconic land mammal routes) ----------
  {
    name: '塞伦盖蒂动物大迁徙',
    species: '角马(150万)/斑马/汤氏瞪羚',
    icon: '🦌',
    kind: 'mammal',
    primary: true,
    coords: [[-3.2, 35.1], [-2.5, 34.4], [-1.5, 35.1], [-2.2, 35.4], [-3.2, 35.1]]
  },
  {
    name: '可可西里藏羚羊迁徙',
    species: '藏羚羊(高原产羔往返迁徙)',
    icon: '🦌',
    kind: 'mammal',
    primary: true,
    coords: [[32.5, 90.5], [34.0, 91.8], [35.5, 93.2], [36.2, 92.5]]
  },
  {
    name: '北美北极驯鹿迁徙',
    species: '北美驯鹿(豪猪鹿群 5000km)',
    icon: '🦌',
    kind: 'mammal',
    primary: true,
    coords: [[64, -138], [67, -141], [69.5, -144], [68, -135]]
  },
  {
    name: '西伯利亚驯鹿迁徙',
    species: '欧亚驯鹿(泰梅尔大鹿群)',
    icon: '🦌',
    kind: 'mammal',
    coords: [[66, 94], [69, 92], [72.5, 96], [73.5, 102]]
  },
  {
    name: '中亚高鼻羚羊/黄羊迁徙',
    species: '赛加羚羊/蒙古黄羊',
    icon: '🦌',
    kind: 'mammal',
    coords: [[45, 62], [48, 66], [50, 72], [47, 76]]
  },

  // ---------- D. Marine Animal Migrations (6 iconic ocean migrations) ----------
  {
    name: '东太平洋灰鲸大迁徙',
    species: '灰鲸(白令海→墨西哥 2万km)',
    icon: '🐋',
    kind: 'marine',
    primary: true,
    coords: [[64, -170], [56, -158], [48, -128], [36, -123], [24, -112]]
  },
  {
    name: '南太平洋座头鲸洄游',
    species: '座头鲸(南极海域→大堡礁繁殖)',
    icon: '🐳',
    kind: 'marine',
    primary: true,
    coords: [[-62, 152], [-48, 154], [-35, 155], [-22, 152], [-17, 148]]
  },
  {
    name: '北大西洋蓝鲸/座头鲸洄游',
    species: '座头鲸/蓝鲸(冰岛→加勒比海)',
    icon: '🐋',
    kind: 'marine',
    primary: true,
    coords: [[64, -22], [50, -34], [36, -50], [24, -64], [18, -68]]
  },
  {
    name: '太平洋棱皮龟跨洋迁徙',
    species: '棱皮龟(印尼→美国加州 2万km)',
    icon: '🐢',
    kind: 'marine',
    primary: true,
    coords: [[-1, 134], [12, 152], [26, 175], [36, -155], [37, -124]]
  },
  {
    name: '北太平洋三文鱼洄游',
    species: '红大马哈鱼/太平洋鲑鱼产卵',
    icon: '🐟',
    kind: 'marine',
    primary: true,
    coords: [[46, 170], [50, -172], [55, -162], [59, -154], [61, -150]]
  },
  {
    name: '大西洋欧洲鳗鲡洄游',
    species: '欧洲鳗鲡(欧洲→马尾藻海产卵)',
    icon: '🐟',
    kind: 'marine',
    coords: [[52, -4], [44, -18], [36, -38], [28, -58], [26, -68]]
  }
];

// ================= 3b. Global Maritime Shipping Lanes =================
export const ECOLOGY_ROUTES: RouteDef[] = [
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
  {
    name: '巴拿马运河跨洋航线',
    kind: 'shipping',
    coords: [[35.5, 140.0], [25.0, -155.0], [14.0, -105.0], [9.1, -79.7], [20.0, -74.0], [40.6, -74.0]]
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
