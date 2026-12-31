export interface TransportCorridor {
  name: string;
  kind: 'rail' | 'highway';
  points: Array<[number, number]>; // [lat, lon]
  primary?: boolean;
}

export interface TransportHub {
  name: string;
  role: string;
  kind: 'rail-highway' | 'rail' | 'highway';
  lat: number;
  lon: number;
  tier: 1 | 2 | 3;
}

// ================= 1. World Major Railway & High-Speed Rail Corridors =================
export const WORLD_RAILWAYS: TransportCorridor[] = [
  // Intercontinental Eurasia
  {
    name: '中欧班列(亚欧大陆桥)',
    kind: 'rail',
    primary: true,
    points: [
      [30.6, 104.1], [34.3, 108.9], [36.1, 103.8], [43.8, 87.6], [45.2, 82.6],
      [43.2, 76.9], [51.2, 71.4], [55.8, 37.6], [53.9, 27.6], [52.2, 21.0],
      [52.5, 13.4], [51.4, 6.8], [51.9, 4.5]
    ]
  },
  {
    name: '西伯利亚大铁路',
    kind: 'rail',
    primary: true,
    points: [
      [55.8, 37.6], [56.8, 60.6], [55.0, 73.4], [55.0, 82.9], [56.0, 92.9],
      [52.3, 104.3], [52.0, 113.5], [48.5, 135.1], [43.1, 131.9]
    ]
  },
  // China "Eight Vertical & Eight Horizontal" Core HSR Trunk Lines
  {
    name: '京广高铁',
    kind: 'rail',
    primary: true,
    points: [[39.9, 116.4], [38.0, 114.5], [34.8, 113.7], [30.6, 114.3], [28.2, 113.0], [23.1, 113.3], [22.3, 114.2]]
  },
  {
    name: '京沪高铁',
    kind: 'rail',
    primary: true,
    points: [[39.9, 116.4], [39.1, 117.2], [36.7, 117.0], [34.3, 117.2], [32.1, 118.8], [31.2, 121.5]]
  },
  {
    name: '沪昆高铁',
    kind: 'rail',
    points: [[31.2, 121.5], [30.3, 120.2], [28.7, 115.9], [28.2, 113.0], [26.6, 106.7], [25.0, 102.7]]
  },
  {
    name: '京哈高铁',
    kind: 'rail',
    points: [[39.9, 116.4], [41.8, 123.4], [43.9, 125.3], [45.8, 126.5], [49.6, 117.4]]
  },
  {
    name: '沿海高铁通道',
    kind: 'rail',
    points: [[31.2, 121.5], [29.9, 121.5], [26.1, 119.3], [24.5, 118.1], [22.5, 114.1]]
  },
  {
    name: '沪汉蓉/沿江高铁',
    kind: 'rail',
    points: [[31.2, 121.5], [32.1, 118.8], [31.8, 117.2], [30.6, 114.3], [29.6, 106.5], [30.7, 104.1]]
  },
  {
    name: '青藏铁路',
    kind: 'rail',
    points: [[36.6, 101.8], [36.4, 94.9], [31.5, 92.1], [29.7, 91.1]]
  },
  {
    name: '中老泰铁路',
    kind: 'rail',
    points: [[25.0, 102.7], [21.9, 101.3], [19.9, 102.1], [18.0, 102.6], [13.8, 100.5]]
  },
  // Japan & Korea High-Speed Rail
  {
    name: '日本新干线',
    kind: 'rail',
    primary: true,
    points: [[43.1, 141.3], [40.8, 140.7], [38.3, 140.9], [35.7, 139.7], [35.2, 136.9], [34.7, 135.5], [33.6, 130.4], [31.6, 130.6]]
  },
  {
    name: '韩国KTX高铁',
    kind: 'rail',
    points: [[37.6, 127.0], [36.3, 127.4], [35.9, 128.6], [35.2, 129.1]]
  },
  // Europe High-Speed Rail Network (Eurostar / TGV / ICE / AVE / Frecciarossa)
  {
    name: '欧洲西线高铁(欧星/TGV/AVE)',
    kind: 'rail',
    primary: true,
    points: [[51.5, -0.1], [48.9, 2.3], [45.8, 4.8], [41.4, 2.2], [40.4, -3.7], [37.4, -6.0]]
  },
  {
    name: '欧洲中欧高铁(ICE/东方快车线)',
    kind: 'rail',
    primary: true,
    points: [[48.9, 2.3], [50.8, 4.4], [50.9, 6.9], [50.1, 8.7], [48.1, 11.6], [48.2, 16.4], [47.5, 19.0], [44.4, 26.1], [41.0, 29.0]]
  },
  {
    name: '欧洲南北高铁(德-瑞-意)',
    kind: 'rail',
    points: [[53.6, 10.0], [50.1, 8.7], [47.4, 8.5], [45.5, 9.2], [41.9, 12.5], [40.9, 14.3]]
  },
  // India Golden Quadrilateral Railways
  {
    name: '印度黄金四边形铁路',
    kind: 'rail',
    primary: true,
    points: [[28.6, 77.2], [23.0, 72.6], [19.1, 72.9], [13.1, 80.3], [22.6, 88.4], [25.4, 81.8], [28.6, 77.2]]
  },
  // North America Transcontinental & Northeast Corridor Rail
  {
    name: '美国东北走廊与东岸铁路',
    kind: 'rail',
    points: [[42.4, -71.1], [40.7, -74.0], [38.9, -77.0], [33.7, -84.4], [25.8, -80.2]]
  },
  {
    name: '美国横贯东西铁路干线',
    kind: 'rail',
    primary: true,
    points: [[40.7, -74.0], [41.9, -87.6], [41.3, -95.9], [39.7, -105.0], [40.8, -111.9], [37.8, -122.4]]
  },
  {
    name: '美国南部货运铁路走廊',
    kind: 'rail',
    points: [[41.9, -87.6], [39.1, -94.6], [32.8, -96.8], [31.8, -106.5], [34.1, -118.2]]
  },
  {
    name: '加拿大太平洋铁路',
    kind: 'rail',
    primary: true,
    points: [[45.5, -73.6], [43.7, -79.4], [49.9, -97.1], [51.0, -114.1], [49.3, -123.1]]
  },
  // Africa Railways
  {
    name: '埃及尼罗河铁路',
    kind: 'rail',
    points: [[31.2, 29.9], [30.0, 31.2], [25.7, 32.6], [24.1, 32.9]]
  },
  {
    name: '东非蒙内/坦赞铁路',
    kind: 'rail',
    points: [[9.0, 38.7], [11.6, 43.1]]
  },
  {
    name: '蒙内与坦赞铁路干线',
    kind: 'rail',
    points: [[-1.3, 36.8], [-4.0, 39.7], [-6.8, 39.3], [-15.4, 28.3]]
  },
  {
    name: '南非主干铁路',
    kind: 'rail',
    points: [[-33.9, 18.4], [-29.1, 26.2], [-26.2, 28.0], [-29.9, 31.0]]
  },
  // Australia Transcontinental Rail
  {
    name: '澳洲印度洋-太平洋铁路',
    kind: 'rail',
    primary: true,
    points: [[-33.9, 151.2], [-34.9, 138.6], [-30.8, 121.5], [-32.0, 115.9]]
  },
  {
    name: '澳洲甘号南北铁路',
    kind: 'rail',
    points: [[-34.9, 138.6], [-23.7, 133.9], [-12.5, 130.8]]
  }
];

// ================= 2. World Major Intercontinental Highways & Expressways =================
export const WORLD_HIGHWAYS: TransportCorridor[] = [
  // Pan-American Highway (World's Longest Road Network)
  {
    name: '泛美公路(北美段)',
    kind: 'highway',
    primary: true,
    points: [
      [64.8, -147.7], [60.7, -135.1], [49.3, -123.1], [47.6, -122.3], [37.8, -122.4],
      [34.1, -118.2], [25.7, -100.3], [19.4, -99.1], [14.6, -90.5], [9.0, -79.5]
    ]
  },
  {
    name: '泛美公路(南美段)',
    kind: 'highway',
    primary: true,
    points: [
      [4.7, -74.1], [-0.2, -78.5], [-12.0, -77.0], [-18.5, -70.3],
      [-33.4, -70.7], [-34.6, -58.4], [-45.9, -67.5], [-54.8, -68.3]
    ]
  },
  // South America Atlantic Highway
  {
    name: '巴西大西洋沿海高速(BR-101/116)',
    kind: 'highway',
    points: [[-8.1, -34.9], [-13.0, -38.5], [-22.9, -43.2], [-23.6, -46.6], [-30.0, -51.2], [-34.6, -58.4]]
  },
  // US Interstate Highway System
  {
    name: '美国I-90/I-80横贯洲际高速',
    kind: 'highway',
    primary: true,
    points: [[42.4, -71.1], [41.5, -81.7], [41.9, -87.6], [43.5, -96.7], [45.8, -108.5], [47.6, -122.3]]
  },
  {
    name: '美国I-10南部洲际高速',
    kind: 'highway',
    points: [[30.3, -81.7], [30.0, -90.1], [29.8, -95.4], [31.8, -106.5], [33.4, -112.1], [34.1, -118.2]]
  },
  {
    name: '美国I-95东海岸高速',
    kind: 'highway',
    points: [[44.8, -68.8], [40.7, -74.0], [38.9, -77.0], [32.1, -81.1], [25.8, -80.2]]
  },
  // European E-Road Network
  {
    name: '欧洲E40亚欧超级公路',
    kind: 'highway',
    primary: true,
    points: [
      [50.9, 1.9], [50.8, 4.4], [51.0, 13.7], [50.1, 19.9], [50.5, 30.5],
      [48.7, 44.5], [41.3, 69.2], [43.2, 76.9], [50.3, 83.5]
    ]
  },
  {
    name: '欧洲E15西欧南北高速',
    kind: 'highway',
    points: [[55.9, -3.2], [51.5, -0.1], [48.9, 2.3], [45.8, 4.8], [41.4, 2.2], [36.1, -5.4]]
  },
  {
    name: '欧洲E35中欧南北高速',
    kind: 'highway',
    points: [[52.4, 4.9], [50.1, 8.7], [47.6, 7.6], [45.5, 9.2], [41.9, 12.5]]
  },
  // Asian Highway Network (AH1) & China National Expressways
  {
    name: '泛亚公路AH1(东京-伊斯坦布尔)',
    kind: 'highway',
    primary: true,
    points: [
      [35.7, 139.7], [37.6, 127.0], [41.8, 123.4], [39.9, 116.4], [34.8, 113.7],
      [28.2, 113.0], [23.1, 113.3], [21.0, 105.8], [13.8, 100.5], [16.8, 96.2],
      [23.8, 90.4], [28.6, 77.2], [33.7, 73.1], [34.5, 69.2], [35.7, 51.4], [41.0, 29.0]
    ]
  },
  {
    name: '中国G30连霍高速(横贯东西)',
    kind: 'highway',
    primary: true,
    points: [[34.6, 119.2], [34.8, 113.7], [34.3, 108.9], [36.1, 103.8], [40.1, 94.7], [43.8, 87.6], [44.2, 80.4]]
  },
  {
    name: '中国G318川藏/沪蓉公路',
    kind: 'highway',
    points: [[31.2, 121.5], [30.6, 114.3], [29.6, 106.5], [30.7, 104.1], [29.7, 94.4], [29.7, 91.1]]
  },
  {
    name: '中国G15沈海沿海高速',
    kind: 'highway',
    points: [[41.8, 123.4], [38.9, 121.6], [36.1, 120.4], [31.2, 121.5], [26.1, 119.3], [23.1, 113.3], [20.0, 110.3]]
  },
  // Trans-African Highway Network
  {
    name: '泛非4号公路(开罗-开普敦)',
    kind: 'highway',
    primary: true,
    points: [
      [30.0, 31.2], [15.6, 32.5], [9.0, 38.7], [-1.3, 36.8], [-6.2, 35.7],
      [-15.4, 28.3], [-24.6, 25.9], [-26.2, 28.0], [-33.9, 18.4]
    ]
  },
  {
    name: '泛非8号公路(拉各斯-蒙巴萨)',
    kind: 'highway',
    points: [[6.5, 3.4], [3.9, 11.5], [4.4, 18.6], [0.5, 25.2], [0.3, 32.6], [-1.3, 36.8], [-4.0, 39.7]]
  },
  {
    name: '北非沿海公路(TAH 1)',
    kind: 'highway',
    points: [[33.6, -7.6], [36.8, 3.1], [36.8, 10.2], [32.9, 13.2], [30.0, 31.2]]
  },
  // Australia Highway 1 (World's Longest National Highway Loop)
  {
    name: '澳大利亚1号环岛高速',
    kind: 'highway',
    primary: true,
    points: [
      [-33.9, 151.2], [-27.5, 153.0], [-16.9, 145.8], [-12.5, 130.8],
      [-17.9, 122.2], [-32.0, 115.9], [-34.9, 138.6], [-37.8, 145.0], [-33.9, 151.2]
    ]
  }
];

// ================= 3. Global Major Rail & Highway Transport Hub Cities =================
export const TRANSPORT_HUBS: TransportHub[] = [
  // China Core Rail & Highway Hubs
  { name: '郑州', role: '中国米字形高铁心脏', kind: 'rail-highway', lat: 34.75, lon: 113.65, tier: 1 },
  { name: '武汉', role: '九省通衢铁水公枢纽', kind: 'rail-highway', lat: 30.59, lon: 114.31, tier: 1 },
  { name: '北京', role: '北方高铁/高速总枢纽', kind: 'rail-highway', lat: 39.90, lon: 116.41, tier: 1 },
  { name: '上海', role: '长三角铁路公路核心', kind: 'rail-highway', lat: 31.23, lon: 121.47, tier: 1 },
  { name: '广州', role: '华南高铁与公路枢纽', kind: 'rail-highway', lat: 23.13, lon: 113.26, tier: 1 },
  { name: '西安', role: '西北铁路/中欧班列枢纽', kind: 'rail-highway', lat: 34.26, lon: 108.94, tier: 2 },
  { name: '成都', role: '西南铁路与中欧班列极', kind: 'rail-highway', lat: 30.67, lon: 104.07, tier: 2 },
  { name: '重庆', role: '西部陆海新通道枢纽', kind: 'rail-highway', lat: 29.56, lon: 106.55, tier: 2 },
  { name: '乌鲁木齐', role: '亚欧大陆桥西出门户', kind: 'rail-highway', lat: 43.82, lon: 87.62, tier: 2 },
  { name: '兰州', role: '西北十字铁路咽喉', kind: 'rail', lat: 36.06, lon: 103.83, tier: 3 },
  { name: '沈阳', role: '东北铁路/高速枢纽', kind: 'rail-highway', lat: 41.80, lon: 123.43, tier: 2 },
  { name: '哈尔滨', role: '东北亚铁路门户', kind: 'rail', lat: 45.80, lon: 126.53, tier: 3 },
  { name: '南京', role: '华东铁路过江核心', kind: 'rail-highway', lat: 32.06, lon: 118.80, tier: 3 },
  { name: '昆明', role: '泛亚中老铁路起点', kind: 'rail', lat: 25.04, lon: 102.71, tier: 2 },

  // Asia Hubs
  { name: '东京', role: '世界最繁忙轨道枢纽', kind: 'rail-highway', lat: 35.68, lon: 139.77, tier: 1 },
  { name: '首尔', role: '韩国KTX与高速中枢', kind: 'rail-highway', lat: 37.57, lon: 126.98, tier: 2 },
  { name: '曼谷', role: '中南半岛泛亚枢纽', kind: 'rail-highway', lat: 13.76, lon: 100.50, tier: 2 },
  { name: '新德里', role: '印度铁路网核心枢纽', kind: 'rail-highway', lat: 28.61, lon: 77.21, tier: 1 },
  { name: '孟买', role: '南亚西海岸铁路枢纽', kind: 'rail', lat: 19.08, lon: 72.88, tier: 2 },
  { name: '阿拉木图', role: '中亚陆路过境枢纽', kind: 'rail-highway', lat: 43.24, lon: 76.89, tier: 2 },
  { name: '伊斯坦布尔', role: '亚欧跨海峡陆路枢纽', kind: 'rail-highway', lat: 41.01, lon: 28.98, tier: 1 },

  // Europe Hubs
  { name: '莫斯科', role: '西伯利亚大铁路起点', kind: 'rail-highway', lat: 55.76, lon: 37.62, tier: 1 },
  { name: '巴黎', role: '法国TGV放射网核心', kind: 'rail-highway', lat: 48.86, lon: 2.35, tier: 1 },
  { name: '法兰克福', role: '欧洲十字路网/ICE中枢', kind: 'rail-highway', lat: 50.11, lon: 8.68, tier: 1 },
  { name: '杜伊斯堡/鹿特丹', role: '中欧班列欧洲终点枢纽', kind: 'rail-highway', lat: 51.43, lon: 6.76, tier: 2 },
  { name: '伦敦', role: '英吉利海峡欧洲之星门户', kind: 'rail-highway', lat: 51.51, lon: -0.13, tier: 2 },
  { name: '米兰', role: '跨阿尔卑斯铁路枢纽', kind: 'rail-highway', lat: 45.46, lon: 9.19, tier: 2 },
  { name: '马德里', role: '伊比利亚AVE高铁中枢', kind: 'rail-highway', lat: 40.42, lon: -3.70, tier: 2 },
  { name: '维也纳', role: '中东欧铁路与高速枢纽', kind: 'rail-highway', lat: 48.21, lon: 16.37, tier: 3 },
  { name: '华沙', role: '中欧陆路过境枢纽', kind: 'rail-highway', lat: 52.23, lon: 21.01, tier: 2 },

  // North America Hubs
  { name: '芝加哥', role: '北美第一大铁路总枢纽', kind: 'rail-highway', lat: 41.88, lon: -87.63, tier: 1 },
  { name: '纽约', role: '北美东岸轨道/高速核心', kind: 'rail-highway', lat: 40.71, lon: -74.01, tier: 1 },
  { name: '洛杉矶', role: '北美西岸多式联运枢纽', kind: 'rail-highway', lat: 34.05, lon: -118.24, tier: 1 },
  { name: '休斯顿', role: '美南洲际高速与铁路枢纽', kind: 'rail-highway', lat: 29.76, lon: -95.37, tier: 2 },
  { name: '亚特兰大', role: '美国东南部高速与铁路极', kind: 'rail-highway', lat: 33.75, lon: -84.39, tier: 2 },
  { name: '多伦多', role: '加拿大铁路与401高速枢纽', kind: 'rail-highway', lat: 43.65, lon: -79.38, tier: 2 },
  { name: '墨西哥城', role: '泛美公路中美洲核心', kind: 'highway', lat: 19.43, lon: -99.13, tier: 1 },

  // South America, Africa & Oceania Hubs
  { name: '圣保罗', role: '南美最大公路与轨道枢纽', kind: 'rail-highway', lat: -23.55, lon: -46.63, tier: 1 },
  { name: '布宜诺斯艾利斯', role: '南美铁路网与泛美终点', kind: 'rail-highway', lat: -34.60, lon: -58.38, tier: 1 },
  { name: '开罗', role: '泛非公路与北非铁路起点', kind: 'rail-highway', lat: 30.04, lon: 31.24, tier: 1 },
  { name: '内罗毕', role: '东非蒙内铁路与泛非枢纽', kind: 'rail-highway', lat: -1.29, lon: 36.82, tier: 1 },
  { name: '约翰内斯堡', role: '南部非洲铁路与高速核心', kind: 'rail-highway', lat: -26.20, lon: 28.05, tier: 1 },
  { name: '悉尼', role: '澳洲东岸铁路与1号高速极', kind: 'rail-highway', lat: -33.87, lon: 151.21, tier: 1 },
  { name: '阿德莱德', role: '澳洲东西南北铁路交汇点', kind: 'rail', lat: -34.93, lon: 138.60, tier: 2 }
];
