export interface CivilizationNode {
  name: string;
  icon: string;
  era: string;
  lat: number;
  lon: number;
  period: 'ancient' | 'classical' | 'modern';
  tier: 1 | 2;
}

export interface HumanGroupRegion {
  name: string;
  subLabel: string;
  lat: number;
  lon: number;
  color: string;
  radiusPx: number;
  tier: 1 | 2;
}

export interface ReligionRegion {
  name: string;
  icon: string;
  lat: number;
  lon: number;
  color: string;
  radiusPx: number;
  tier: 1 | 2;
}

export interface IndustryHub {
  name: string;
  products: string;
  icon: string;
  lat: number;
  lon: number;
  color: string;
  tier: 1 | 2 | 3;
}

export interface TourismSpot {
  name: string;
  icon: string;
  lat: number;
  lon: number;
  tier: 1 | 2;
}

export interface TourismFlow {
  label: string;
  from: [number, number]; // [lat, lon]
  to: [number, number];   // [lat, lon]
  primary?: boolean;
}

export interface ChunyunHub {
  name: string;
  role: string;
  lat: number;
  lon: number;
  isOrigin: boolean;
}

export interface ChunyunFlow {
  from: [number, number];
  to: [number, number];
  weight: number; // 1..3 (controls arc height & particle density)
}

export interface WorldCuisineItem {
  region: string;
  foodType: string;
  foods: string;
  icon: string;
  lat: number;
  lon: number;
  color: string;
  tier: 1 | 2 | 3;
}

export interface CommonwealthNode {
  name: string;
  status: string;
  kind: 'uk' | 'realm' | 'territory' | 'member';
  lat: number;
  lon: number;
  tier: 1 | 2 | 3;
}

export interface WorldLanguageRegion {
  name: string;
  family: string;
  speakers: string;
  lat: number;
  lon: number;
  color: string;
  radiusPx: number;
  tier: 1 | 2 | 3;
}

// ================= 1. World Civilization History & Silk Road =================
export const CIVILIZATION_NODES: CivilizationNode[] = [
  { name: '中华文明(黄河/长江)', icon: '🏯', era: '前2070–今', lat: 34.3, lon: 110.5, period: 'ancient', tier: 1 },
  { name: '美索不达米亚文明', icon: '🏺', era: '前3500–前539', lat: 32.5, lon: 44.4, period: 'ancient', tier: 1 },
  { name: '古埃及文明', icon: '🏛️', era: '前3100–前30', lat: 26.8, lon: 31.2, period: 'ancient', tier: 1 },
  { name: '古印度河/恒河文明', icon: '🏺', era: '前2600–今', lat: 27.5, lon: 73.0, period: 'ancient', tier: 1 },
  { name: '古希腊文明', icon: '🏛️', era: '前800–前146', lat: 38.0, lon: 23.7, period: 'classical', tier: 1 },
  { name: '古罗马帝国', icon: '🏛️', era: '前27–476', lat: 41.9, lon: 12.5, period: 'classical', tier: 1 },
  { name: '波斯帝国', icon: '🏛️', era: '前550–651', lat: 30.0, lon: 52.9, period: 'classical', tier: 1 },
  { name: '阿拉伯黄金时代', icon: '🕌', era: '622–1258', lat: 24.5, lon: 42.0, period: 'classical', tier: 1 },
  { name: '奥斯曼帝国', icon: '🕌', era: '1299–1922', lat: 40.5, lon: 31.0, period: 'classical', tier: 2 },
  { name: '高棉吴哥文明', icon: '🏛️', era: '802–1431', lat: 13.4, lon: 103.9, period: 'classical', tier: 2 },
  { name: '日本大和/江户文明', icon: '🏯', era: '300–今', lat: 35.0, lon: 135.8, period: 'classical', tier: 2 },
  { name: '蒙古草原帝国', icon: '🐎', era: '1206–1368', lat: 47.2, lon: 102.8, period: 'classical', tier: 2 },
  { name: '玛雅文明', icon: '🗿', era: '前2000–1697', lat: 19.5, lon: -89.0, period: 'ancient', tier: 1 },
  { name: '阿兹特克文明', icon: '🏛️', era: '1325–1521', lat: 19.4, lon: -99.1, period: 'classical', tier: 2 },
  { name: '印加帝国', icon: '🏔️', era: '1438–1533', lat: -13.5, lon: -72.0, period: 'classical', tier: 1 },
  { name: '阿克苏姆古国', icon: '🏛️', era: '100–940', lat: 14.1, lon: 38.7, period: 'classical', tier: 2 },
  { name: '西非马里/廷巴克图', icon: '🕌', era: '1235–1600', lat: 16.8, lon: -3.0, period: 'classical', tier: 2 },
  { name: '大津巴布韦文明', icon: '🗿', era: '1100–1450', lat: -20.3, lon: 30.9, period: 'classical', tier: 2 },
  { name: '欧洲文艺复兴', icon: '🎨', era: '1350–1650', lat: 43.8, lon: 11.2, period: 'modern', tier: 2 },
  { name: '大航海时代起点', icon: '⚓', era: '1415–1650', lat: 38.7, lon: -9.1, period: 'modern', tier: 2 },
  { name: '工业革命发源地', icon: '⚙️', era: '1760–1840', lat: 53.5, lon: -2.2, period: 'modern', tier: 1 },
  { name: '近现代北美文明圈', icon: '🗽', era: '1776–今', lat: 40.7, lon: -74.0, period: 'modern', tier: 1 }
];

// Historic Land & Maritime Silk Road exchange corridors
export const SILK_ROAD_PATHS: Array<Array<[number, number]>> = [
  // Overland Silk Road (Chang'an -> Hexi -> Tarim -> Samarkand -> Tehran -> Istanbul -> Rome)
  [[34.3, 108.9], [38.9, 100.4], [40.1, 94.7], [41.7, 86.1], [39.5, 76.0], [39.7, 67.0], [35.7, 51.4], [33.3, 44.4], [41.0, 29.0], [41.9, 12.5]],
  // Maritime Silk Road (Quanzhou -> Guangzhou -> Malacca -> Sri Lanka -> Red Sea -> Venice)
  [[24.9, 118.6], [22.5, 114.0], [10.0, 109.0], [1.3, 103.8], [6.5, 80.0], [19.0, 72.8], [12.8, 45.0], [30.0, 32.5], [45.4, 12.3]]
];

// ================= 2. World Macro Anthropological / Human Population Groups =================
export const HUMAN_GROUP_REGIONS: HumanGroupRegion[] = [
  { name: '东亚人群(黄种/东亚型)', subLabel: '汉/日/朝/蒙等', lat: 35.0, lon: 112.0, color: '#facc15', radiusPx: 38, tier: 1 },
  { name: '东南亚人群(马来/南岛型)', subLabel: '越/泰/印尼/菲', lat: 6.0, lon: 108.0, color: '#fde047', radiusPx: 32, tier: 1 },
  { name: '北亚与西伯利亚人群', subLabel: '斯拉夫/突厥/通古斯', lat: 58.0, lon: 95.0, color: '#93c5fd', radiusPx: 30, tier: 2 },
  { name: '中亚混合过渡区', subLabel: '突厥/波斯/东亚交融', lat: 43.0, lon: 67.0, color: '#fdba74', radiusPx: 26, tier: 2 },
  { name: '南亚人群(印度-雅利安/达罗毗荼)', subLabel: '印度/巴/孟', lat: 22.0, lon: 79.0, color: '#fb923c', radiusPx: 36, tier: 1 },
  { name: '西亚与北非人群(闪米特/波斯)', subLabel: '阿拉伯/波斯/土耳其', lat: 28.0, lon: 42.0, color: '#f59e0b', radiusPx: 34, tier: 1 },
  { name: '西欧与北欧人群(欧罗巴型)', subLabel: '日耳曼/凯尔特/拉丁', lat: 51.0, lon: 7.0, color: '#60a5fa', radiusPx: 32, tier: 1 },
  { name: '东欧与斯拉夫人群', subLabel: '俄/乌/波兰等', lat: 54.0, lon: 36.0, color: '#38bdf8', radiusPx: 30, tier: 1 },
  { name: '西非人群(尼日尔-刚果)', subLabel: '撒哈拉以南西非', lat: 8.5, lon: 2.0, color: '#a78bfa', radiusPx: 34, tier: 1 },
  { name: '东非人群(班图/库希特)', subLabel: '埃塞/肯尼亚/坦桑', lat: 1.0, lon: 37.0, color: '#c084fc', radiusPx: 32, tier: 1 },
  { name: '南部非洲人群(班图/多元)', subLabel: '南非/津巴布韦', lat: -24.0, lon: 25.0, color: '#8b5cf6', radiusPx: 28, tier: 2 },
  { name: '北美多元融合人群', subLabel: '欧裔/非裔/拉丁/亚裔', lat: 40.0, lon: -96.0, color: '#38bdf8', radiusPx: 38, tier: 1 },
  { name: '中美洲印欧混血人群', subLabel: '梅斯蒂索/原住民', lat: 20.0, lon: -100.0, color: '#34d399', radiusPx: 28, tier: 1 },
  { name: '安第斯美洲原住民/混血区', subLabel: '印第安/克丘亚', lat: -14.0, lon: -72.0, color: '#10b981', radiusPx: 28, tier: 2 },
  { name: '巴西多元融合人群', subLabel: '欧/非/原住民融合', lat: -14.0, lon: -50.0, color: '#2dd4bf', radiusPx: 34, tier: 1 },
  { name: '南锥体欧裔为主区', subLabel: '阿根廷/乌拉圭', lat: -35.0, lon: -63.0, color: '#60a5fa', radiusPx: 26, tier: 2 },
  { name: '澳新欧裔与原住民区', subLabel: '欧裔/原住民/毛利', lat: -27.0, lon: 136.0, color: '#38bdf8', radiusPx: 30, tier: 1 },
  { name: '太平洋岛民(南岛/美拉尼西亚)', subLabel: '波利尼西亚/巴新', lat: -8.0, lon: 155.0, color: '#f472b6', radiusPx: 24, tier: 2 },
  { name: '北极原住民(因纽特/萨米)', subLabel: '格陵兰/加拿大北极', lat: 68.0, lon: -65.0, color: '#cbd5e1', radiusPx: 22, tier: 2 }
];

// ================= 3. World Major Religion & Belief Regions =================
export const RELIGION_REGIONS: ReligionRegion[] = [
  { name: '东亚儒释道与世俗文化圈', icon: '☯️', lat: 34.0, lon: 112.0, color: '#facc15', radiusPx: 38, tier: 1 },
  { name: '藏传佛教聚集区', icon: '☸️', lat: 33.0, lon: 91.0, color: '#f59e0b', radiusPx: 28, tier: 1 },
  { name: '东南亚上座部佛教区', icon: '☸️', lat: 16.0, lon: 101.0, color: '#fbbf24', radiusPx: 28, tier: 1 },
  { name: '日韩佛教/神道/多元区', icon: '⛩️', lat: 36.2, lon: 136.5, color: '#fde047', radiusPx: 24, tier: 2 },
  { name: '印度教核心聚集区', icon: '🕉️', lat: 22.0, lon: 79.0, color: '#f97316', radiusPx: 38, tier: 1 },
  { name: '中东伊斯兰教核心区', icon: '☪️', lat: 24.5, lon: 44.0, color: '#22c55e', radiusPx: 36, tier: 1 },
  { name: '伊朗/伊拉克什叶派聚集区', icon: '☪️', lat: 32.5, lon: 51.0, color: '#10b981', radiusPx: 26, tier: 2 },
  { name: '北非伊斯兰教聚集区', icon: '☪️', lat: 27.0, lon: 10.0, color: '#22c55e', radiusPx: 36, tier: 1 },
  { name: '中亚/巴基斯坦伊斯兰区', icon: '☪️', lat: 35.0, lon: 68.0, color: '#16a34a', radiusPx: 30, tier: 1 },
  { name: '东南亚伊斯兰教区(印尼/马来)', icon: '☪️', lat: -2.0, lon: 112.0, color: '#22c55e', radiusPx: 32, tier: 1 },
  { name: '犹太教核心区(以色列)', icon: '✡️', lat: 31.5, lon: 35.0, color: '#38bdf8', radiusPx: 18, tier: 2 },
  { name: '西欧/南欧天主教与世俗区', icon: '✝️', lat: 45.5, lon: 5.0, color: '#60a5fa', radiusPx: 32, tier: 1 },
  { name: '北欧新教与高世俗区', icon: '✝️', lat: 60.0, lon: 15.0, color: '#93c5fd', radiusPx: 24, tier: 2 },
  { name: '东欧/俄罗斯东正教聚集区', icon: '☦️', lat: 55.0, lon: 42.0, color: '#818cf8', radiusPx: 36, tier: 1 },
  { name: '撒哈拉以南基督教/本土信仰区', icon: '✝️', lat: -8.0, lon: 24.0, color: '#60a5fa', radiusPx: 36, tier: 1 },
  { name: '北美基督教(新教/天主)区', icon: '✝️', lat: 40.0, lon: -96.0, color: '#3b82f6', radiusPx: 38, tier: 1 },
  { name: '拉丁美洲天主教聚集区', icon: '✝️', lat: -14.0, lon: -60.0, color: '#60a5fa', radiusPx: 38, tier: 1 },
  { name: '澳新基督教与世俗区', icon: '✝️', lat: -27.0, lon: 136.0, color: '#93c5fd', radiusPx: 28, tier: 1 }
];

// ================= 4. World City-Level Industrial & Manufacturing Hubs (80+ cities) =================
export const INDUSTRY_HUBS: IndustryHub[] = [
  // ---------- China: Automotive, Shipbuilding, White Appliances, Apparel/Footwear, Electromechanical, Electronics ----------
  { name: '上海', products: '新能源车/大型邮轮与LNG造船/芯片/大飞机', icon: '🚢', lat: 31.23, lon: 121.47, color: '#38bdf8', tier: 1 },
  { name: '深圳', products: '智能手机/无人机/比亚迪新能源车/通信电子', icon: '📱', lat: 22.54, lon: 114.06, color: '#facc15', tier: 1 },
  { name: '佛山顺德', products: '白色家电全球基地(空调/冰箱/微波炉)', icon: '🧊', lat: 22.84, lon: 113.28, color: '#67e8f9', tier: 1 },
  { name: '青岛', products: '白色家电(海尔/海信)/大型船舶/高铁装备', icon: '🧊', lat: 36.07, lon: 120.38, color: '#67e8f9', tier: 1 },
  { name: '泉州晋江', products: '中国鞋都(运动鞋服/服装鞋帽全球基地)', icon: '👟', lat: 24.81, lon: 118.58, color: '#f472b6', tier: 1 },
  { name: '长沙', products: '全球工程机械之都(三一/中联重科机电)', icon: '⚙️', lat: 28.23, lon: 112.94, color: '#fb923c', tier: 1 },
  { name: '长春', products: '中国汽车工业摇篮(一汽/红旗/重卡)', icon: '🚗', lat: 43.82, lon: 125.32, color: '#60a5fa', tier: 1 },
  { name: '大连', products: '超大型油轮/海工造船/重型机电', icon: '🚢', lat: 38.91, lon: 121.61, color: '#38bdf8', tier: 2 },
  { name: '南通', products: '大型集装箱船/海工平台/家纺纺织', icon: '🚢', lat: 32.01, lon: 120.86, color: '#38bdf8', tier: 3 },
  { name: '广州', products: '广汽新能源车/南沙造船/服装箱包', icon: '🚗', lat: 23.13, lon: 113.26, color: '#60a5fa', tier: 2 },
  { name: '珠海', products: '格力白色家电(空调)/精密电子', icon: '🧊', lat: 22.27, lon: 113.57, color: '#67e8f9', tier: 3 },
  { name: '合肥', products: '中国家电之都(冰箱/洗衣机)/新能源汽车', icon: '🧊', lat: 31.82, lon: 117.23, color: '#67e8f9', tier: 2 },
  { name: '重庆', products: '长安/赛力斯汽车/全球笔记本电脑制造', icon: '🚗', lat: 29.56, lon: 106.55, color: '#60a5fa', tier: 1 },
  { name: '武汉', products: '东风汽车/光电子激光/重型机电', icon: '🚗', lat: 30.59, lon: 114.31, color: '#60a5fa', tier: 2 },
  { name: '沈阳', products: '高端数控机床/重型机电/航空发动机', icon: '⚙️', lat: 41.81, lon: 123.43, color: '#fb923c', tier: 2 },
  { name: '徐州', products: '徐工大型工程机械与机电装备', icon: '⚙️', lat: 34.21, lon: 117.28, color: '#fb923c', tier: 3 },
  { name: '株洲', products: '中国电力机车与高铁牵引机电之都', icon: '🚄', lat: 27.83, lon: 113.13, color: '#fb923c', tier: 3 },
  { name: '绍兴柯桥', products: '亚洲最大轻纺城(纺织面料/服装)', icon: '👕', lat: 30.08, lon: 120.49, color: '#f472b6', tier: 2 },
  { name: '宁波', products: '慈溪小家电/注塑机电/精密模具/服装', icon: '⚙️', lat: 29.87, lon: 121.54, color: '#fb923c', tier: 2 },
  { name: '温州', products: '皮鞋鞋帽/乐清低压电器机电/眼镜', icon: '👟', lat: 28.00, lon: 120.70, color: '#f472b6', tier: 3 },
  { name: '义乌', products: '全球小商品/袜业针织/服饰配件', icon: '👕', lat: 29.31, lon: 120.07, color: '#f472b6', tier: 3 },
  { name: '东莞', products: '虎门服装鞋帽/智能手机/精密机电模具', icon: '📱', lat: 23.02, lon: 113.75, color: '#facc15', tier: 3 },
  { name: '苏州', products: '精密机电/芯片封测/光伏/丝绸纺织', icon: '⚙️', lat: 31.30, lon: 120.59, color: '#fb923c', tier: 2 },
  { name: '无锡', products: '集成电路/物联网机电/精密纺织机械', icon: '⚙️', lat: 31.49, lon: 120.31, color: '#fb923c', tier: 3 },
  { name: '杭州', products: '服装女装/数字安防电子/机器人机电', icon: '👕', lat: 30.27, lon: 120.16, color: '#f472b6', tier: 3 },
  { name: '保定', products: '长城汽车制造/风电光伏新能源机电', icon: '🚗', lat: 38.87, lon: 115.46, color: '#60a5fa', tier: 3 },
  { name: '芜湖', products: '奇瑞汽车出口基地/工业机器人', icon: '🚗', lat: 31.35, lon: 118.43, color: '#60a5fa', tier: 3 },
  { name: '柳州', products: '五菱新能源车/工程机械机电', icon: '🚗', lat: 24.33, lon: 109.43, color: '#60a5fa', tier: 3 },
  { name: '宁德', products: '宁德时代全球动力电池制造中心', icon: '🔋', lat: 26.67, lon: 119.55, color: '#4ade80', tier: 2 },
  { name: '西安', products: '隆基光伏/大飞机制造/汽车与存储芯片', icon: '✈️', lat: 34.34, lon: 108.94, color: '#a78bfa', tier: 2 },
  { name: '成都', products: '笔记本电脑/航空机电/医药电子', icon: '💻', lat: 30.57, lon: 104.07, color: '#facc15', tier: 2 },
  { name: '新竹', products: '台积电全球先进制程芯片晶圆代工', icon: '💻', lat: 24.81, lon: 120.97, color: '#38bdf8', tier: 1 },

  // ---------- Japan, South Korea, Southeast & South Asia ----------
  { name: '名古屋/丰田', products: '丰田汽车城/航空部件/精密机床', icon: '🚗', lat: 35.18, lon: 136.91, color: '#60a5fa', tier: 1 },
  { name: '东京/横滨', products: '工业机器人/半导体设备/精密光学机电', icon: '🤖', lat: 35.68, lon: 139.65, color: '#fb923c', tier: 1 },
  { name: '大阪/神户', products: '松下家电/川崎重工造船/机电装备', icon: '⚙️', lat: 34.69, lon: 135.50, color: '#fb923c', tier: 2 },
  { name: '长崎/今治', products: '三菱/今治大型商船与海工造船', icon: '🚢', lat: 32.75, lon: 129.88, color: '#38bdf8', tier: 3 },
  { name: '蔚山', products: '现代汽车/现代重工全球最大造船厂', icon: '🚢', lat: 35.54, lon: 129.31, color: '#38bdf8', tier: 1 },
  { name: '水原/平泽', products: '三星存储芯片/智能手机/显示面板', icon: '💻', lat: 37.26, lon: 127.03, color: '#facc15', tier: 1 },
  { name: '巨济', products: 'LNG运输船与深海海工造船基地', icon: '🚢', lat: 34.88, lon: 128.62, color: '#38bdf8', tier: 3 },
  { name: '河内/北宁', products: '智能手机与消费电子组装出口', icon: '📱', lat: 21.18, lon: 106.07, color: '#facc15', tier: 2 },
  { name: '胡志明市', products: '运动鞋帽/服装纺织/家具制造出口', icon: '👟', lat: 10.82, lon: 106.63, color: '#f472b6', tier: 1 },
  { name: '曼谷/罗勇', products: '东南亚汽车制造中心/空调家电/硬盘机电', icon: '🚗', lat: 12.68, lon: 101.28, color: '#60a5fa', tier: 2 },
  { name: '槟城', products: '全球芯片封装测试与精密电子重镇', icon: '💻', lat: 5.41, lon: 100.33, color: '#38bdf8', tier: 2 },
  { name: '新加坡', products: '海洋工程钻井平台/晶圆制造/炼化', icon: '🚢', lat: 1.35, lon: 103.82, color: '#38bdf8', tier: 2 },
  { name: '达卡', products: '全球第二大服装成衣制造与出口基地', icon: '👕', lat: 23.81, lon: 90.41, color: '#f472b6', tier: 1 },
  { name: '班加罗尔', products: '全球软件IT外包/航空电子/手机组装', icon: '💻', lat: 12.97, lon: 77.59, color: '#facc15', tier: 1 },
  { name: '浦那/金奈', products: '印度汽车与摩托车制造/智能手机组装', icon: '🚗', lat: 18.52, lon: 73.86, color: '#60a5fa', tier: 2 },
  { name: '海得拉巴', products: '全球仿制药与疫苗生物医药基地', icon: '💊', lat: 17.39, lon: 78.49, color: '#c084fc', tier: 2 },
  { name: '苏拉特', products: '全球钻石切割/合成纤维纺织服装', icon: '👕', lat: 21.17, lon: 72.83, color: '#f472b6', tier: 3 },

  // ---------- Europe & Russia & Middle East ----------
  { name: '斯图加特', products: '奔驰/保时捷汽车/博世精密机电', icon: '🚗', lat: 48.78, lon: 9.18, color: '#60a5fa', tier: 1 },
  { name: '慕尼黑', products: '宝马汽车/西门子机电与工业4.0', icon: '⚙️', lat: 48.14, lon: 11.58, color: '#fb923c', tier: 2 },
  { name: '沃尔夫斯堡', products: '大众汽车总部与欧洲最大汽车工厂', icon: '🚗', lat: 52.42, lon: 10.79, color: '#60a5fa', tier: 2 },
  { name: '汉堡', products: '空客客机总装/船舶海工/风电机电', icon: '✈️', lat: 53.55, lon: 9.99, color: '#a78bfa', tier: 2 },
  { name: '埃因霍温', products: 'ASML全球唯一EUV光刻机/飞利浦医疗', icon: '🔬', lat: 51.44, lon: 5.47, color: '#a78bfa', tier: 1 },
  { name: '图卢兹', products: '空客(Airbus)大飞机全球总装总部', icon: '✈️', lat: 43.60, lon: 1.44, color: '#a78bfa', tier: 1 },
  { name: '圣纳泽尔', products: '大西洋造船厂(全球最大豪华邮轮)', icon: '🚢', lat: 47.27, lon: -2.21, color: '#38bdf8', tier: 3 },
  { name: '巴黎', products: '高端奢侈品服装皮具/核电与航空装备', icon: '👕', lat: 48.86, lon: 2.35, color: '#f472b6', tier: 2 },
  { name: '米兰', products: '世界时尚之都(高端服装鞋帽/工业设计)', icon: '👟', lat: 45.46, lon: 9.19, color: '#f472b6', tier: 1 },
  { name: '都灵/摩德纳', products: '菲亚特/法拉利超跑/工业机器人机电', icon: '🚗', lat: 45.07, lon: 7.69, color: '#60a5fa', tier: 2 },
  { name: '蒙法尔科内', products: '芬坎蒂尼巨型豪华邮轮造船基地', icon: '🚢', lat: 45.81, lon: 13.53, color: '#38bdf8', tier: 3 },
  { name: '德比', products: '罗罗(Rolls-Royce)航空发动机/轨道机电', icon: '✈️', lat: 52.92, lon: -1.47, color: '#a78bfa', tier: 2 },
  { name: '剑桥', products: 'ARM芯片架构研发/生物制药', icon: '💻', lat: 52.21, lon: 0.12, color: '#38bdf8', tier: 2 },
  { name: '巴塞罗那', products: '汽车制造/西欧服装纺织/化工医药', icon: '🚗', lat: 41.39, lon: 2.17, color: '#60a5fa', tier: 2 },
  { name: '巴塞尔', products: '罗氏/诺华全球顶级生物制药中心', icon: '💊', lat: 47.56, lon: 7.59, color: '#c084fc', tier: 2 },
  { name: '哥德堡', products: '沃尔沃汽车与重卡/SKF精密轴承机电', icon: '🚗', lat: 57.71, lon: 11.97, color: '#60a5fa', tier: 2 },
  { name: '弗罗茨瓦夫', products: '欧洲白色家电(冰箱/洗衣机)与动力电池', icon: '🧊', lat: 51.11, lon: 17.04, color: '#67e8f9', tier: 2 },
  { name: '布尔萨', products: '土耳其汽车/白色家电(Beko)/纺织服装', icon: '🧊', lat: 40.19, lon: 29.06, color: '#67e8f9', tier: 2 },
  { name: '圣彼得堡', products: '核动力破冰船造船/汽轮机重型机电', icon: '🚢', lat: 59.93, lon: 30.36, color: '#38bdf8', tier: 2 },
  { name: '叶卡捷琳堡', products: '乌拉尔重型冶金机电与铁路装备', icon: '⚙️', lat: 56.84, lon: 60.61, color: '#fb923c', tier: 2 },

  // ---------- Americas & Africa & Oceania ----------
  { name: '底特律', products: '美国汽车城(福特/通用/斯泰兰蒂斯)', icon: '🚗', lat: 42.33, lon: -83.05, color: '#60a5fa', tier: 1 },
  { name: '西雅图', products: '波音(Boeing)民航大飞机总装基地', icon: '✈️', lat: 47.61, lon: -122.33, color: '#a78bfa', tier: 1 },
  { name: '圣何塞(硅谷)', products: '英伟达/苹果/英特尔AI芯片与软件', icon: '💻', lat: 37.34, lon: -121.89, color: '#38bdf8', tier: 1 },
  { name: '奥斯汀', products: '特斯拉超级工厂/半导体晶圆/航天科技', icon: '🚗', lat: 30.27, lon: -97.74, color: '#60a5fa', tier: 1 },
  { name: '芝加哥/密尔沃基', products: '卡特彼勒工程机械/工业机电/医疗设备', icon: '⚙️', lat: 41.88, lon: -87.63, color: '#fb923c', tier: 2 },
  { name: '波士顿', products: '生物医药创新/精密机器人机电', icon: '💊', lat: 42.36, lon: -71.06, color: '#c084fc', tier: 2 },
  { name: '纽波特纽斯', products: '美国大型航母与核潜艇造船基地', icon: '🚢', lat: 37.09, lon: -76.47, color: '#38bdf8', tier: 3 },
  { name: '蒙特雷', products: '北美白色家电(冰箱/洗衣机)/汽车机电', icon: '🧊', lat: 25.69, lon: -100.32, color: '#67e8f9', tier: 1 },
  { name: '瓜达拉哈拉', products: '电子代工/精密机电/医疗器械', icon: '📱', lat: 20.66, lon: -103.35, color: '#facc15', tier: 3 },
  { name: '圣保罗', products: '巴航工业支线客机/汽车/白色家电/机电', icon: '✈️', lat: -23.55, lon: -46.63, color: '#a78bfa', tier: 1 },
  { name: '丹吉尔', products: '北非汽车组装/线束机电/服装出口', icon: '🚗', lat: 35.76, lon: -5.83, color: '#60a5fa', tier: 2 },
  { name: '约翰内斯堡', products: '非洲矿业重型机电/汽车组装/化工', icon: '⚙️', lat: -26.20, lon: 28.05, color: '#fb923c', tier: 2 }
];

// ================= 5. World Top Tourist Destinations & Global Outbound Tourism Flows =================
export const TOURISM_SPOTS: TourismSpot[] = [
  // Asia
  { name: '北京故宫/长城', icon: '🏯', lat: 39.92, lon: 116.40, tier: 1 },
  { name: '九寨沟/成都', icon: '🏞️', lat: 33.20, lon: 103.92, tier: 2 },
  { name: '桂林/张家界', icon: '⛰️', lat: 25.27, lon: 110.29, tier: 2 },
  { name: '三亚热带海湾', icon: '🏝️', lat: 18.25, lon: 109.51, tier: 2 },
  { name: '京都/富士山', icon: '⛩️', lat: 35.01, lon: 135.77, tier: 1 },
  { name: '济州岛/首尔', icon: '🌸', lat: 33.50, lon: 126.53, tier: 2 },
  { name: '曼谷/普吉岛', icon: '🏝️', lat: 7.88, lon: 98.39, tier: 1 },
  { name: '巴厘岛', icon: '🏝️', lat: -8.41, lon: 115.19, tier: 1 },
  { name: '马尔代夫', icon: '🏖️', lat: 3.20, lon: 73.22, tier: 1 },
  { name: '吴哥窟', icon: '🏛️', lat: 13.41, lon: 103.87, tier: 2 },
  { name: '泰姬陵', icon: '🕌', lat: 27.18, lon: 78.04, tier: 1 },
  { name: '迪拜哈利法塔', icon: '🏙️', lat: 25.20, lon: 55.27, tier: 1 },
  { name: '卡帕多奇亚', icon: '🎈', lat: 38.64, lon: 34.83, tier: 1 },

  // Europe
  { name: '巴黎埃菲尔铁塔', icon: '🗼', lat: 48.86, lon: 2.35, tier: 1 },
  { name: '罗马/威尼斯', icon: '🏛️', lat: 41.90, lon: 12.50, tier: 1 },
  { name: '瑞士少女峰', icon: '🏔️', lat: 46.55, lon: 7.98, tier: 1 },
  { name: '希腊圣托里尼', icon: '🏖️', lat: 36.39, lon: 25.46, tier: 1 },
  { name: '巴塞罗那圣家堂', icon: '⛪', lat: 41.40, lon: 2.17, tier: 1 },
  { name: '伦敦大本钟', icon: '🎡', lat: 51.50, lon: -0.12, tier: 1 },
  { name: '冰岛极光/蓝湖', icon: '🌌', lat: 64.15, lon: -21.94, tier: 1 },
  { name: '布拉格/维也纳', icon: '🏰', lat: 50.08, lon: 14.44, tier: 2 },

  // Africa
  { name: '埃及金字塔', icon: '🔺', lat: 29.98, lon: 31.13, tier: 1 },
  { name: '肯尼亚塞伦盖蒂', icon: '🦁', lat: -1.50, lon: 35.14, tier: 1 },
  { name: '开普敦好望角', icon: '🏔️', lat: -34.36, lon: 18.47, tier: 2 },
  { name: '摩洛哥马拉喀什', icon: '🕌', lat: 31.63, lon: -7.98, tier: 2 },

  // Americas
  { name: '纽约自由女神', icon: '🗽', lat: 40.69, lon: -74.04, tier: 1 },
  { name: '奥兰多/迈阿密', icon: '🎢', lat: 28.54, lon: -81.38, tier: 2 },
  { name: '黄石/科罗拉多大峡谷', icon: '🏜️', lat: 36.10, lon: -112.11, tier: 1 },
  { name: '夏威夷瓦胡岛', icon: '🌺', lat: 21.31, lon: -157.86, tier: 1 },
  { name: '墨西哥坎昆', icon: '🏖️', lat: 21.16, lon: -86.85, tier: 1 },
  { name: '加拿大班夫公园', icon: '🏔️', lat: 51.18, lon: -115.57, tier: 2 },
  { name: '秘鲁马丘比丘', icon: '🏔️', lat: -13.16, lon: -72.55, tier: 1 },
  { name: '里约基督像', icon: '🏖️', lat: -22.95, lon: -43.21, tier: 1 },
  { name: '巴塔哥尼亚冰川', icon: '🧊', lat: -50.49, lon: -73.05, tier: 2 },

  // Oceania
  { name: '悉尼歌剧院', icon: '🎭', lat: -33.86, lon: 151.22, tier: 1 },
  { name: '澳大利亚大堡礁', icon: '🐠', lat: -18.29, lon: 147.70, tier: 1 },
  { name: '新西兰皇后镇', icon: '🏔️', lat: -45.03, lon: 168.66, tier: 1 },
  { name: '大溪地/斐济', icon: '🏝️', lat: -17.65, lon: -149.43, tier: 2 }
];

// Real-world major outbound tourism corridors (Origin -> Popular Destinations)
export const TOURISM_FLOWS: TourismFlow[] = [
  // China outbound
  { label: '中国→东南亚(泰/新/巴厘)', from: [31.2, 121.5], to: [7.9, 98.4], primary: true },
  { label: '中国→日韩(京都/首尔)', from: [39.9, 116.4], to: [35.0, 135.8], primary: true },
  { label: '中国→西欧(法/瑞/意)', from: [31.2, 121.5], to: [48.8, 2.3], primary: true },
  { label: '中国→澳新(悉尼/皇后镇)', from: [23.1, 113.3], to: [-33.9, 151.2] },
  // Japan / Korea outbound
  { label: '日韩→夏威夷/关岛', from: [35.7, 139.7], to: [21.3, -157.9], primary: true },
  { label: '日韩→东南亚度假', from: [37.5, 127.0], to: [13.7, 100.5] },
  // Europe outbound
  { label: '英德北欧→地中海(西/意/希)', from: [52.0, 8.0], to: [39.5, 14.0], primary: true },
  { label: '欧洲→泰国/巴厘/马尔代夫', from: [50.0, 8.0], to: [3.2, 73.2], primary: true },
  { label: '欧洲→美国纽约/迈阿密', from: [51.5, -0.1], to: [40.7, -74.0], primary: true },
  // Russia outbound
  { label: '俄罗斯→土耳其/埃及/迪拜', from: [55.8, 37.6], to: [38.6, 34.8], primary: true },
  { label: '俄罗斯→泰国普吉岛', from: [55.8, 37.6], to: [7.9, 98.4] },
  // US & Canada outbound
  { label: '美加→墨西哥坎昆/加勒比', from: [40.7, -74.0], to: [21.2, -86.8], primary: true },
  { label: '美国→欧洲(英/法/意)', from: [40.7, -74.0], to: [48.8, 2.3], primary: true },
  { label: '美国→夏威夷/日本', from: [34.0, -118.2], to: [21.3, -157.9] },
  // India & Australia outbound
  { label: '印度→迪拜/新加坡/泰国', from: [28.6, 77.2], to: [25.2, 55.3], primary: true },
  { label: '澳洲→巴厘岛/新西兰/日本', from: [-33.9, 151.2], to: [-8.4, 115.2], primary: true }
];

// ================= 6. China Chunyun (Spring Festival) Population Migration =================
export const CHUNYUN_HUBS: ChunyunHub[] = [
  { name: '珠三角(广深莞)', role: '核心迁出极', lat: 22.8, lon: 113.6, isOrigin: true },
  { name: '长三角(沪苏杭)', role: '核心迁出极', lat: 31.2, lon: 121.0, isOrigin: true },
  { name: '京津冀(京津)', role: '北方迁出极', lat: 39.7, lon: 116.7, isOrigin: true },
  { name: '成渝双城圈', role: '西部核心枢纽', lat: 30.1, lon: 105.3, isOrigin: true },
  { name: '河南(郑州/周口)', role: '第一返乡大省', lat: 34.5, lon: 113.8, isOrigin: false },
  { name: '安徽(合肥/阜阳)', role: '主力返乡省', lat: 32.5, lon: 116.5, isOrigin: false },
  { name: '湖南(长沙/衡阳)', role: '主力返乡省', lat: 27.8, lon: 112.6, isOrigin: false },
  { name: '湖北(武汉)', role: '中部中转枢纽', lat: 30.6, lon: 114.3, isOrigin: false },
  { name: '广西(南宁/玉林)', role: '华南返乡省', lat: 22.8, lon: 108.8, isOrigin: false },
  { name: '江西(南昌/赣州)', role: '华东/华南返乡', lat: 27.5, lon: 115.5, isOrigin: false },
  { name: '贵州(贵阳)', role: '西南返乡省', lat: 26.6, lon: 106.6, isOrigin: false },
  { name: '山东(济南/临沂)', role: '华北返乡省', lat: 36.2, lon: 117.6, isOrigin: false },
  { name: '东北(沈/长/哈)', role: '东北返乡方向', lat: 43.8, lon: 125.3, isOrigin: false },
  { name: '西北(西安/兰州)', role: '西北枢纽', lat: 34.3, lon: 108.9, isOrigin: false }
];

export const CHUNYUN_FLOWS: ChunyunFlow[] = [
  // Pearl River Delta (Guangzhou/Shenzhen/Dongguan) -> Inland Hometowns
  { from: [22.8, 113.6], to: [27.8, 112.6], weight: 3 }, // -> Hunan
  { from: [22.8, 113.6], to: [22.8, 108.8], weight: 3 }, // -> Guangxi
  { from: [22.8, 113.6], to: [27.5, 115.5], weight: 3 }, // -> Jiangxi
  { from: [22.8, 113.6], to: [30.1, 105.3], weight: 3 }, // -> Sichuan / Chongqing
  { from: [22.8, 113.6], to: [30.6, 114.3], weight: 3 }, // -> Hubei
  { from: [22.8, 113.6], to: [34.5, 113.8], weight: 2 }, // -> Henan
  { from: [22.8, 113.6], to: [26.6, 106.6], weight: 2 }, // -> Guizhou
  { from: [22.8, 113.6], to: [25.5, 118.6], weight: 2 }, // -> Fujian
  { from: [22.8, 113.6], to: [20.0, 110.2], weight: 2 }, // -> Hainan

  // Yangtze River Delta (Shanghai/Suzhou/Hangzhou/Ningbo) -> Inland Hometowns
  { from: [31.2, 121.0], to: [32.5, 116.5], weight: 3 }, // -> Anhui
  { from: [31.2, 121.0], to: [34.5, 113.8], weight: 3 }, // -> Henan
  { from: [31.2, 121.0], to: [34.2, 117.3], weight: 3 }, // -> Northern Jiangsu (Xuzhou)
  { from: [31.2, 121.0], to: [30.6, 114.3], weight: 3 }, // -> Hubei
  { from: [31.2, 121.0], to: [27.5, 115.5], weight: 2 }, // -> Jiangxi
  { from: [31.2, 121.0], to: [30.1, 105.3], weight: 3 }, // -> Sichuan / Chongqing
  { from: [31.2, 121.0], to: [36.2, 117.6], weight: 2 }, // -> Shandong
  { from: [31.2, 121.0], to: [27.8, 112.6], weight: 2 }, // -> Hunan
  { from: [31.2, 121.0], to: [26.6, 106.6], weight: 2 }, // -> Guizhou
  { from: [31.2, 121.0], to: [45.8, 126.5], weight: 1 }, // -> Heilongjiang

  // Beijing-Tianjin-Hebei -> North & Northeast Hometowns
  { from: [39.7, 116.7], to: [38.0, 114.5], weight: 3 }, // -> Hebei
  { from: [39.7, 116.7], to: [36.2, 117.6], weight: 3 }, // -> Shandong
  { from: [39.7, 116.7], to: [34.5, 113.8], weight: 3 }, // -> Henan
  { from: [39.7, 116.7], to: [41.8, 123.4], weight: 3 }, // -> Liaoning (Shenyang)
  { from: [39.7, 116.7], to: [45.8, 126.5], weight: 2 }, // -> Jilin / Heilongjiang
  { from: [39.7, 116.7], to: [37.9, 112.5], weight: 2 }, // -> Shanxi
  { from: [39.7, 116.7], to: [40.8, 111.7], weight: 2 }, // -> Inner Mongolia
  { from: [39.7, 116.7], to: [34.3, 108.9], weight: 2 }, // -> Shaanxi

  // Western & Xinjiang Corridors
  { from: [30.1, 105.3], to: [34.3, 108.9], weight: 2 }, // Chengdu/Chongqing -> Xi'an
  { from: [30.1, 105.3], to: [25.0, 102.7], weight: 2 }, // Chengdu/Chongqing -> Kunming
  { from: [43.8, 87.6], to: [36.1, 103.8], weight: 2 },  // Urumqi -> Lanzhou
  { from: [36.1, 103.8], to: [34.5, 113.8], weight: 2 }  // Lanzhou -> Zhengzhou
];

// ================= 7. World Cuisine & Regional Staple Foods Distribution =================
// Color legend:
//   #facc15 = 米饭/稻作主食 | #fb923c = 面食/麦作/面包 | #4ade80 = 玉米/薯类/杂粮/木薯
//   #f87171 = 烤肉/肉食/乳制品 | #38bdf8 = 海鲜/鱼类主食
export const WORLD_CUISINES: WorldCuisineItem[] = [
  // ---------- 中国各省区主食与地域美食 ----------
  { region: '中国东北', foodType: '米饭/炖菜', foods: '东北大米·铁锅炖·锅包肉·酸菜白肉', icon: '🍚', lat: 45.2, lon: 126.5, color: '#facc15', tier: 2 },
  { region: '京津冀', foodType: '面食/烤肉', foods: '炸酱面·北京烤鸭·铜锅涮肉·煎饼果子', icon: '🍜', lat: 39.9, lon: 116.4, color: '#fb923c', tier: 1 },
  { region: '山东胶东', foodType: '面食/海鲜', foods: '大馒头·煎饼卷大葱·鲅鱼饺子', icon: '🥟', lat: 36.7, lon: 118.8, color: '#fb923c', tier: 3 },
  { region: '山西', foodType: '面食主食', foods: '刀削面·猫耳朵·莜面栲栳栳', icon: '🍜', lat: 37.9, lon: 112.5, color: '#fb923c', tier: 2 },
  { region: '河南中原', foodType: '面食/汤类', foods: '烩面·胡辣汤·蒸馍', icon: '🍜', lat: 34.8, lon: 113.7, color: '#fb923c', tier: 3 },
  { region: '陕西关中', foodType: '面食/馍类', foods: '肉夹馍·羊肉泡馍·油泼面·凉皮', icon: '🥙', lat: 34.3, lon: 108.9, color: '#fb923c', tier: 2 },
  { region: '甘肃兰州', foodType: '面食/牛羊', foods: '兰州牛肉拉面·手抓羊肉', icon: '🍜', lat: 36.1, lon: 103.8, color: '#fb923c', tier: 3 },
  { region: '新疆', foodType: '面食/烤肉/抓饭', foods: '馕·手抓饭·大盘鸡·烤包子·拌面', icon: '🍖', lat: 43.8, lon: 87.6, color: '#f87171', tier: 2 },
  { region: '内蒙古', foodType: '肉食/乳制品', foods: '手把肉·烤全羊·咸奶茶·莜面', icon: '🥩', lat: 41.5, lon: 111.7, color: '#f87171', tier: 3 },
  { region: '青藏高原', foodType: '杂粮主食', foods: '青稞糌粑·酥油茶·风干牦牛肉', icon: '🥣', lat: 29.7, lon: 91.1, color: '#4ade80', tier: 2 },
  { region: '江南(沪苏浙)', foodType: '米饭/面点', foods: '粳米饭·小笼包·生煎·阳春面·本帮菜', icon: '🥟', lat: 31.2, lon: 120.8, color: '#facc15', tier: 1 },
  { region: '湖北武汉', foodType: '面食/米饭', foods: '热干面·排骨藕汤·三鲜豆皮', icon: '🍜', lat: 30.6, lon: 114.3, color: '#fb923c', tier: 3 },
  { region: '湖南', foodType: '米饭/米粉', foods: '湘菜米饭·米粉·剁椒鱼头·臭豆腐', icon: '🍚', lat: 28.2, lon: 112.9, color: '#facc15', tier: 3 },
  { region: '江西', foodType: '米饭/米粉', foods: '南昌拌粉·瓦罐汤·赣菜米饭', icon: '🍜', lat: 28.7, lon: 115.9, color: '#facc15', tier: 3 },
  { region: '川渝', foodType: '米饭/面/火锅', foods: '麻辣火锅·重庆小面·担担面·回锅肉', icon: '🍲', lat: 30.4, lon: 105.0, color: '#facc15', tier: 1 },
  { region: '云南', foodType: '米线/米饭', foods: '过桥米线·饵块·汽锅鸡·野生菌', icon: '🍜', lat: 25.0, lon: 102.7, color: '#facc15', tier: 3 },
  { region: '贵州', foodType: '米粉/酸汤', foods: '酸汤鱼·羊肉粉·肠旺面·糯米饭', icon: '🍲', lat: 26.6, lon: 106.7, color: '#facc15', tier: 3 },
  { region: '广东港澳', foodType: '米饭/米制品', foods: '煲仔饭·肠粉·云吞面·早茶点心·烧腊', icon: '🍚', lat: 23.1, lon: 113.3, color: '#facc15', tier: 1 },
  { region: '广西', foodType: '米粉主食', foods: '螺蛳粉·桂林米粉·老友粉', icon: '🍜', lat: 23.8, lon: 108.8, color: '#facc15', tier: 3 },
  { region: '福建台湾', foodType: '米饭/海鲜', foods: '卤肉饭·沙茶面·牛肉面·佛跳墙·海蛎煎', icon: '🍚', lat: 25.0, lon: 119.8, color: '#38bdf8', tier: 2 },
  { region: '海南', foodType: '米饭/粉类', foods: '文昌鸡饭·海南粉·椰子鸡', icon: '🍚', lat: 19.6, lon: 110.2, color: '#facc15', tier: 3 },

  // ---------- 东亚其他地区 ----------
  { region: '日本', foodType: '米饭/海鲜/面', foods: '寿司·拉面·乌冬·天妇罗·味噌汤', icon: '🍣', lat: 35.7, lon: 139.7, color: '#38bdf8', tier: 1 },
  { region: '韩国/朝鲜', foodType: '米饭/发酵菜', foods: '拌饭·泡菜汤·冷面·烤肉·紫菜包饭', icon: '🍚', lat: 37.5, lon: 127.0, color: '#facc15', tier: 1 },
  { region: '蒙古国', foodType: '肉食/乳制品', foods: '手抓羊肉·石头烤肉·馅饼·奶茶', icon: '🍖', lat: 47.9, lon: 106.9, color: '#f87171', tier: 2 },

  // ---------- 东南亚 ----------
  { region: '越南', foodType: '米粉/法棍', foods: '越南河粉(Pho)·春卷·越式法棍', icon: '🍜', lat: 21.0, lon: 105.8, color: '#facc15', tier: 1 },
  { region: '泰国', foodType: '米饭/米粉', foods: '泰国香米·冬阴功·泰式炒河粉·绿咖喱', icon: '🍛', lat: 13.8, lon: 100.5, color: '#facc15', tier: 1 },
  { region: '缅甸', foodType: '米饭/米粉', foods: '鱼汤米线(Mohinga)·茶叶沙拉·米饭', icon: '🍜', lat: 19.7, lon: 96.1, color: '#facc15', tier: 3 },
  { region: '老挝/柬埔寨', foodType: '糯米主食', foods: '糯米饭·阿莫克鱼·青木瓜沙拉', icon: '🍚', lat: 14.5, lon: 104.9, color: '#facc15', tier: 3 },
  { region: '新马(星马)', foodType: '米饭/面食', foods: '椰浆饭·海南鸡饭·叻沙·肉骨茶', icon: '🍚', lat: 2.2, lon: 102.5, color: '#facc15', tier: 2 },
  { region: '印度尼西亚', foodType: '米饭/烤串', foods: '印尼炒饭·仁当牛肉·沙嗲烤串', icon: '🍛', lat: -6.2, lon: 106.8, color: '#facc15', tier: 1 },
  { region: '菲律宾', foodType: '米饭/炖肉', foods: '蒜蓉米饭·阿多波炖肉·烤乳猪', icon: '🍚', lat: 14.6, lon: 121.0, color: '#facc15', tier: 2 },

  // ---------- 南亚 ----------
  { region: '北印度', foodType: '面饼/咖喱', foods: '馕(Naan)·全麦薄饼·黄油鸡·香饭', icon: '🍛', lat: 28.6, lon: 77.2, color: '#fb923c', tier: 1 },
  { region: '南印度', foodType: '米食/煎饼', foods: '稻米·多萨米饼(Dosa)·伊德利米糕', icon: '🍚', lat: 13.1, lon: 80.2, color: '#facc15', tier: 2 },
  { region: '巴基斯坦', foodType: '面饼/米饭/烤肉', foods: '手抓香饭(Biryani)·烤肉串·恰帕提饼', icon: '🍖', lat: 31.5, lon: 74.3, color: '#fb923c', tier: 2 },
  { region: '孟加拉国', foodType: '米饭/鱼类', foods: '稻米配淡水鱼咖喱·扁豆汤(Dal)', icon: '🐟', lat: 23.8, lon: 90.4, color: '#facc15', tier: 3 },
  { region: '斯里兰卡', foodType: '米饭/咖喱', foods: '红米饭·椰浆咖喱·碗状米饼', icon: '🍛', lat: 7.0, lon: 80.0, color: '#facc15', tier: 3 },
  { region: '尼泊尔', foodType: '米饭/扁豆', foods: '扁豆米饭餐(Dal Bhat)·莫莫饺子', icon: '🍚', lat: 27.7, lon: 85.3, color: '#facc15', tier: 3 },

  // ---------- 中亚与高加索 ----------
  { region: '乌兹别克/中亚', foodType: '抓饭/面饼', foods: '乌兹别克抓饭(Plov)·馕·烤包子', icon: '🍚', lat: 41.3, lon: 69.2, color: '#fb923c', tier: 1 },
  { region: '哈萨克斯坦', foodType: '肉食/面片', foods: '马肉面片(别什巴尔马克)·马奶酒', icon: '🍖', lat: 48.0, lon: 67.0, color: '#f87171', tier: 2 },
  { region: '高加索/格鲁吉亚', foodType: '面包/面食', foods: '奶酪船饼(Khachapuri)·灌汤大饺子', icon: '🥖', lat: 41.7, lon: 44.8, color: '#fb923c', tier: 3 },

  // ---------- 中东与西亚 ----------
  { region: '土耳其', foodType: '烤肉/面饼', foods: '旋转烤肉(Kebab)·芝麻圈·土耳其披萨', icon: '🥙', lat: 39.9, lon: 32.8, color: '#f87171', tier: 1 },
  { region: '伊朗(波斯)', foodType: '米饭/烤肉', foods: '藏红花米饭·波斯烤肉·石榴炖鸡', icon: '🍚', lat: 35.7, lon: 51.4, color: '#facc15', tier: 2 },
  { region: '黎凡特(黎/约)', foodType: '面饼/豆泥', foods: '皮塔饼·鹰嘴豆泥·炸豆丸·沙威玛', icon: '🥙', lat: 33.9, lon: 35.5, color: '#fb923c', tier: 2 },
  { region: '阿拉伯半岛', foodType: '米饭/烤肉', foods: '卡布萨香料手抓饭(Kabsa)·曼迪焖肉', icon: '🍛', lat: 24.7, lon: 46.7, color: '#facc15', tier: 1 },

  // ---------- 欧洲 ----------
  { region: '英国/爱尔兰', foodType: '土豆/面包/鱼', foods: '炸鱼薯条·牧羊人派·烤牛肉配布丁', icon: '🐟', lat: 53.0, lon: -2.0, color: '#4ade80', tier: 1 },
  { region: '法国', foodType: '面包/炖菜', foods: '法棍·可颂·红酒炖牛肉·奶酪·鱼汤', icon: '🥖', lat: 48.8, lon: 2.3, color: '#fb923c', tier: 1 },
  { region: '意大利', foodType: '面食/披萨', foods: '意大利面·那不勒斯披萨·意式烩饭', icon: '🍕', lat: 41.9, lon: 12.5, color: '#fb923c', tier: 1 },
  { region: '西班牙', foodType: '米饭/海鲜', foods: '西班牙海鲜饭(Paella)·火腿·塔帕斯', icon: '🥘', lat: 40.4, lon: -3.7, color: '#facc15', tier: 1 },
  { region: '葡萄牙', foodType: '海鲜/米饭', foods: '盐渍鳕鱼(Bacalhau)·海鲜饭·蛋挞', icon: '🐟', lat: 38.7, lon: -9.1, color: '#38bdf8', tier: 3 },
  { region: '德国/奥地利', foodType: '面包/香肠/土豆', foods: '黑麦面包·德式香肠·烤猪肘·土豆泥', icon: '🥨', lat: 50.1, lon: 10.5, color: '#fb923c', tier: 1 },
  { region: '瑞士/比荷', foodType: '奶酪/土豆', foods: '奶酪火锅·比利时薯条与华夫饼', icon: '🧀', lat: 48.5, lon: 6.2, color: '#fb923c', tier: 3 },
  { region: '北欧(瑞/挪/丹)', foodType: '黑麦/海鲜/土豆', foods: '瑞典肉丸·开放式黑麦三明治·腌三文鱼', icon: '🐟', lat: 59.3, lon: 14.0, color: '#38bdf8', tier: 2 },
  { region: '冰岛', foodType: '海鲜/羊肉', foods: '鳕鱼干·羊肉汤·黑麦面包', icon: '🐟', lat: 64.9, lon: -19.0, color: '#38bdf8', tier: 3 },
  { region: '波兰/中东欧', foodType: '面食/炖肉', foods: '波兰饺子(Pierogi)·匈牙利炖牛肉', icon: '🥟', lat: 50.1, lon: 19.9, color: '#fb923c', tier: 2 },
  { region: '俄罗斯/东欧', foodType: '面包/汤/土豆', foods: '罗宋汤·黑面包·俄式饺子·薄饼', icon: '🍲', lat: 55.8, lon: 37.6, color: '#fb923c', tier: 1 },
  { region: '希腊/巴尔干', foodType: '面饼/烤肉', foods: '希腊烤肉卷(Gyros)·穆萨卡·橄榄奶酪', icon: '🥙', lat: 38.0, lon: 23.7, color: '#fb923c', tier: 2 },

  // ---------- 非洲 ----------
  { region: '埃及', foodType: '豆类/杂粮/饼', foods: '柯沙里杂粮饭(Koshari)·蚕豆泥·大饼', icon: '🥣', lat: 30.0, lon: 31.2, color: '#4ade80', tier: 2 },
  { region: '摩洛哥/北非', foodType: '粗麦/炖锅', foods: '古斯古斯粗麦粉(Couscous)·塔吉锅', icon: '🍲', lat: 33.6, lon: -6.8, color: '#fb923c', tier: 1 },
  { region: '西非(尼/加/塞)', foodType: '木薯/米饭', foods: '富富木薯团(Fufu)·乔洛夫红饭(Jollof)', icon: '🥣', lat: 7.5, lon: 2.0, color: '#4ade80', tier: 1 },
  { region: '埃塞俄比亚', foodType: '杂粮薄饼', foods: '英吉拉酸面薄饼(Injera)·香料炖肉', icon: '🫓', lat: 9.0, lon: 38.7, color: '#4ade80', tier: 1 },
  { region: '东非(肯/坦/乌)', foodType: '玉米/香蕉', foods: '乌伽黎玉米糊(Ugali)·炭火烤肉·蒸香蕉', icon: '🌽', lat: -1.3, lon: 36.8, color: '#4ade80', tier: 1 },
  { region: '中非(刚果)', foodType: '木薯/芭蕉', foods: '木薯叶炖菜·烤芭蕉·木薯团', icon: '🍠', lat: -3.5, lon: 18.5, color: '#4ade80', tier: 2 },
  { region: '南非/南部非洲', foodType: '玉米糊/烤肉', foods: '玉米粥(Pap)·南非烤肉(Braai)·风干牛肉', icon: '🥩', lat: -26.2, lon: 28.0, color: '#f87171', tier: 1 },

  // ---------- 北美洲 ----------
  { region: '美国东北部', foodType: '面包/快餐', foods: '汉堡·纽约披萨·热狗·蛤蜊浓汤', icon: '🍔', lat: 40.7, lon: -74.0, color: '#fb923c', tier: 1 },
  { region: '美国南部/德州', foodType: '烤肉/玉米/米', foods: '德州烟熏BBQ·炸鸡华夫·秋葵杂烩饭', icon: '🍖', lat: 30.3, lon: -95.4, color: '#f87171', tier: 2 },
  { region: '加拿大', foodType: '土豆/海鲜', foods: '肉汁奶酪薯条(Poutine)·枫糖·大西洋龙虾', icon: '🍟', lat: 45.5, lon: -73.6, color: '#4ade80', tier: 2 },
  { region: '墨西哥', foodType: '玉米/豆类', foods: '玉米饼塔可(Taco)·玉米粽·卷饼·黑豆', icon: '🌮', lat: 19.4, lon: -99.1, color: '#4ade80', tier: 1 },

  // ---------- 中南美洲与加勒比 ----------
  { region: '加勒比海', foodType: '米饭/豆/芭蕉', foods: '黑豆米饭·牙买加香料烤鸡·炸芭蕉', icon: '🍚', lat: 19.5, lon: -77.5, color: '#facc15', tier: 2 },
  { region: '哥伦比亚/委内瑞拉', foodType: '玉米饼/米饭', foods: '阿雷帕玉米饼(Arepa)·黑豆米饭拼盘', icon: '🌽', lat: 6.2, lon: -72.0, color: '#4ade80', tier: 2 },
  { region: '秘鲁/安第斯', foodType: '土豆/藜麦/海鲜', foods: '酸橘汁腌鱼(Ceviche)·安第斯土豆·藜麦', icon: '🐟', lat: -12.0, lon: -77.0, color: '#38bdf8', tier: 1 },
  { region: '巴西', foodType: '米饭/黑豆/烤肉', foods: '巴西黑豆饭(Feijoada)·巴西烤肉·木薯粉', icon: '🍖', lat: -15.8, lon: -47.9, color: '#f87171', tier: 1 },
  { region: '阿根廷/乌拉圭', foodType: '烤肉/面食', foods: '炭烤牛肉(Asado)·烤肉馅饼·意面', icon: '🥩', lat: -34.6, lon: -58.4, color: '#f87171', tier: 1 },
  { region: '智利', foodType: '玉米/海鲜', foods: '玉米肉派·海鲜汤·烤牛肉', icon: '🌽', lat: -33.4, lon: -70.6, color: '#4ade80', tier: 3 },

  // ---------- 大洋洲 ----------
  { region: '澳大利亚', foodType: '烤肉/肉派/海鲜', foods: '澳式肉派·炭火烧烤·维吉麦吐司·海鲜', icon: '🥧', lat: -33.9, lon: 151.2, color: '#f87171', tier: 1 },
  { region: '新西兰', foodType: '烤肉/海鲜', foods: '毛利地炉烤肉(Hangi)·烤羊排·绿唇贻贝', icon: '🍖', lat: -41.3, lon: 174.8, color: '#f87171', tier: 2 },
  { region: '太平洋岛国', foodType: '根茎/海鲜', foods: '芋头·面包果·夏威夷生鱼盖饭(Poke)', icon: '🍠', lat: -17.8, lon: 177.9, color: '#4ade80', tier: 2 }
];

// ================= 8. British Crown Realms, Overseas Territories & Commonwealth of Nations =================
// kind: 'uk' = 英国本土 | 'realm' = 英联邦王国(共戴英王为国家元首, 15国)
//       'territory' = 英国海外领土/皇家属地 | 'member' = 其余英联邦成员国(独立共和国/本土君主)
export const COMMONWEALTH_NODES: CommonwealthNode[] = [
  // United Kingdom
  { name: '英国(联合王国)', status: '英联邦核心·英王驻地', kind: 'uk', lat: 51.51, lon: -0.13, tier: 1 },

  // 14 Overseas Commonwealth Realms (share King Charles III as Head of State)
  { name: '加拿大', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 56.13, lon: -106.35, tier: 1 },
  { name: '澳大利亚', status: '英联邦王国(共戴英王)', kind: 'realm', lat: -25.27, lon: 133.78, tier: 1 },
  { name: '新西兰', status: '英联邦王国(共戴英王)', kind: 'realm', lat: -40.90, lon: 174.89, tier: 1 },
  { name: '巴布亚新几内亚', status: '英联邦王国(共戴英王)', kind: 'realm', lat: -6.31, lon: 143.96, tier: 1 },
  { name: '牙买加', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 18.11, lon: -77.30, tier: 1 },
  { name: '巴哈马', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 25.03, lon: -77.40, tier: 1 },
  { name: '伯利兹', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 17.19, lon: -88.50, tier: 2 },
  { name: '所罗门群岛', status: '英联邦王国(共戴英王)', kind: 'realm', lat: -9.65, lon: 160.16, tier: 2 },
  { name: '图瓦卢', status: '英联邦王国(共戴英王)', kind: 'realm', lat: -7.11, lon: 177.65, tier: 2 },
  { name: '安提瓜和巴布达', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 17.06, lon: -61.80, tier: 3 },
  { name: '格林纳达', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 12.12, lon: -61.68, tier: 3 },
  { name: '圣基茨和尼维斯', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 17.36, lon: -62.78, tier: 3 },
  { name: '圣卢西亚', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 13.91, lon: -60.98, tier: 3 },
  { name: '圣文森特和格林纳丁斯', status: '英联邦王国(共戴英王)', kind: 'realm', lat: 12.98, lon: -61.29, tier: 3 },

  // British Overseas Territories (Direct Crown Sovereignty)
  { name: '福克兰群岛(马岛)', status: '英国海外领土', kind: 'territory', lat: -51.80, lon: -59.52, tier: 1 },
  { name: '直布罗陀', status: '英国海外领土', kind: 'territory', lat: 36.14, lon: -5.35, tier: 2 },
  { name: '百慕大', status: '英国海外领土', kind: 'territory', lat: 32.31, lon: -64.75, tier: 2 },
  { name: '开曼群岛', status: '英国海外领土', kind: 'territory', lat: 19.31, lon: -81.25, tier: 2 },
  { name: '英属维尔京群岛', status: '英国海外领土', kind: 'territory', lat: 18.42, lon: -64.64, tier: 3 },
  { name: '圣赫勒拿/阿森松', status: '英国海外领土', kind: 'territory', lat: -15.97, lon: -5.70, tier: 2 },
  { name: '皮特凯恩群岛', status: '英国海外领土', kind: 'territory', lat: -25.07, lon: -130.10, tier: 3 },

  // Other Major Commonwealth of Nations Members (Independent Republics / Own Monarchs)
  { name: '印度', status: '英联邦成员国(共和国)', kind: 'member', lat: 21.00, lon: 78.96, tier: 1 },
  { name: '巴基斯坦', status: '英联邦成员国(共和国)', kind: 'member', lat: 30.38, lon: 69.35, tier: 2 },
  { name: '孟加拉国', status: '英联邦成员国(共和国)', kind: 'member', lat: 23.68, lon: 90.36, tier: 2 },
  { name: '斯里兰卡', status: '英联邦成员国(共和国)', kind: 'member', lat: 7.87, lon: 80.77, tier: 2 },
  { name: '马来西亚', status: '英联邦成员国(本土君主)', kind: 'member', lat: 4.21, lon: 101.98, tier: 1 },
  { name: '新加坡', status: '英联邦成员国(共和国)', kind: 'member', lat: 1.35, lon: 103.82, tier: 1 },
  { name: '文莱', status: '英联邦成员国(苏丹)', kind: 'member', lat: 4.54, lon: 114.73, tier: 3 },
  { name: '南非', status: '英联邦成员国(共和国)', kind: 'member', lat: -28.48, lon: 24.68, tier: 1 },
  { name: '尼日利亚', status: '英联邦成员国(共和国)', kind: 'member', lat: 9.08, lon: 8.68, tier: 1 },
  { name: '肯尼亚', status: '英联邦成员国(共和国)', kind: 'member', lat: -0.02, lon: 37.91, tier: 1 },
  { name: '加纳', status: '英联邦成员国(共和国)', kind: 'member', lat: 7.95, lon: -1.02, tier: 2 },
  { name: '坦桑尼亚', status: '英联邦成员国(共和国)', kind: 'member', lat: -6.37, lon: 34.89, tier: 2 },
  { name: '乌干达', status: '英联邦成员国(共和国)', kind: 'member', lat: 1.37, lon: 32.29, tier: 3 },
  { name: '赞比亚', status: '英联邦成员国(共和国)', kind: 'member', lat: -13.13, lon: 27.85, tier: 2 },
  { name: '博茨瓦纳', status: '英联邦成员国(共和国)', kind: 'member', lat: -22.33, lon: 24.68, tier: 2 },
  { name: '纳米比亚', status: '英联邦成员国(共和国)', kind: 'member', lat: -22.96, lon: 18.49, tier: 3 },
  { name: '毛里求斯', status: '英联邦成员国(共和国)', kind: 'member', lat: -20.35, lon: 57.55, tier: 2 },
  { name: '塞浦路斯', status: '英联邦成员国(共和国)', kind: 'member', lat: 35.13, lon: 33.43, tier: 2 },
  { name: '马耳他', status: '英联邦成员国(共和国)', kind: 'member', lat: 35.94, lon: 14.38, tier: 3 },
  { name: '斐济', status: '英联邦成员国(共和国)', kind: 'member', lat: -17.71, lon: 178.07, tier: 2 },
  { name: '圭亚那', status: '英联邦成员国(共和国)', kind: 'member', lat: 4.86, lon: -58.93, tier: 2 },
  { name: '特立尼达和多巴哥', status: '英联邦成员国(共和国)', kind: 'member', lat: 10.69, lon: -61.22, tier: 3 },
  { name: '巴巴多斯', status: '英联邦成员国(2021改共和)', kind: 'member', lat: 13.19, lon: -59.54, tier: 3 }
];

// ================= 9. World Major Languages & Speaker Population Distribution =================
// Color legend by Language Family:
//   #facc15 = 汉藏语系 | #38bdf8 = 印欧语系(日耳曼/罗曼/斯拉夫/印度-伊朗)
//   #f59e0b = 亚非语系 | #2dd4bf = 南岛语系 | #a78bfa = 尼日尔-刚果语系
//   #fb7185 = 日韩/突厥语族 | #4ade80 = 达罗毗荼/南亚/壮侗语系
export const WORLD_LANGUAGES: WorldLanguageRegion[] = [
  // Sino-Tibetan
  { name: '汉语(普通话/官话)', family: '汉藏语系', speakers: '11.4亿人', lat: 35.0, lon: 112.5, color: '#facc15', radiusPx: 46, tier: 1 },
  { name: '粤语/吴语/闽语区', family: '汉藏语系', speakers: '2.5亿+人', lat: 24.5, lon: 116.5, color: '#fde047', radiusPx: 26, tier: 2 },
  { name: '缅甸语/藏缅语族', family: '汉藏语系', speakers: '6500万人', lat: 21.5, lon: 95.5, color: '#eab308', radiusPx: 20, tier: 2 },

  // Indo-European (English, Spanish, Hindi/Urdu, Bengali, French, Portuguese, Russian, German, Persian, etc.)
  { name: '英语(北美核心区)', family: '印欧·日耳曼', speakers: '全球15亿人', lat: 40.0, lon: -96.0, color: '#38bdf8', radiusPx: 46, tier: 1 },
  { name: '英语(英伦发源地)', family: '印欧·日耳曼', speakers: '7000万人', lat: 53.5, lon: -1.8, color: '#38bdf8', radiusPx: 22, tier: 2 },
  { name: '英语(澳新大洋洲)', family: '印欧·日耳曼', speakers: '3200万人', lat: -27.0, lon: 136.0, color: '#38bdf8', radiusPx: 30, tier: 1 },
  { name: '印地语/乌尔都语', family: '印欧·印度语支', speakers: '8.5亿人', lat: 26.5, lon: 77.5, color: '#60a5fa', radiusPx: 42, tier: 1 },
  { name: '孟加拉语', family: '印欧·印度语支', speakers: '2.7亿人', lat: 23.6, lon: 89.8, color: '#60a5fa', radiusPx: 28, tier: 1 },
  { name: '西班牙语(拉美主力)', family: '印欧·罗曼', speakers: '全球5.6亿人', lat: 18.0, lon: -98.0, color: '#818cf8', radiusPx: 36, tier: 1 },
  { name: '西班牙语(安第斯/南美)', family: '印欧·罗曼', speakers: '2.1亿人', lat: -22.0, lon: -66.0, color: '#818cf8', radiusPx: 34, tier: 1 },
  { name: '西班牙语(伊比利亚)', family: '印欧·罗曼', speakers: '4800万人', lat: 40.2, lon: -3.7, color: '#818cf8', radiusPx: 20, tier: 2 },
  { name: '葡萄牙语(巴西主力)', family: '印欧·罗曼', speakers: '全球2.6亿人', lat: -14.0, lon: -50.0, color: '#6366f1', radiusPx: 38, tier: 1 },
  { name: '法语(西欧核心)', family: '印欧·罗曼', speakers: '全球3.1亿人', lat: 46.8, lon: 2.5, color: '#93c5fd', radiusPx: 24, tier: 1 },
  { name: '法语(西非/中非法语区)', family: '印欧·罗曼', speakers: '1.6亿+人', lat: 11.5, lon: -3.5, color: '#93c5fd', radiusPx: 32, tier: 1 },
  { name: '俄语(欧亚通用语)', family: '印欧·斯拉夫', speakers: '2.55亿人', lat: 57.5, lon: 55.0, color: '#0ea5e9', radiusPx: 44, tier: 1 },
  { name: '德语(德/奥/瑞)', family: '印欧·日耳曼', speakers: '1.35亿人', lat: 50.5, lon: 10.5, color: '#38bdf8', radiusPx: 24, tier: 1 },
  { name: '意大利语', family: '印欧·罗曼', speakers: '6800万人', lat: 42.5, lon: 12.5, color: '#818cf8', radiusPx: 18, tier: 2 },
  { name: '波兰语/西斯拉夫', family: '印欧·斯拉夫', speakers: '6000万人', lat: 51.8, lon: 19.5, color: '#0ea5e9', radiusPx: 18, tier: 3 },
  { name: '波斯语(伊朗/阿富汗)', family: '印欧·伊朗语支', speakers: '1.1亿人', lat: 33.5, lon: 56.0, color: '#3b82f6', radiusPx: 28, tier: 1 },

  // Afro-Asiatic
  { name: '阿拉伯语(中东/阿拉伯)', family: '亚非语系', speakers: '全球3.8亿人', lat: 24.5, lon: 43.0, color: '#f59e0b', radiusPx: 36, tier: 1 },
  { name: '阿拉伯语(北非马格里布)', family: '亚非语系', speakers: '1.5亿人', lat: 30.5, lon: 8.0, color: '#f59e0b', radiusPx: 34, tier: 1 },
  { name: '豪萨语(西非通用语)', family: '亚非语系', speakers: '8000万人', lat: 12.5, lon: 8.5, color: '#fbbf24', radiusPx: 22, tier: 2 },
  { name: '阿姆哈拉语/埃塞诸语', family: '亚非语系', speakers: '6000万人', lat: 9.0, lon: 39.5, color: '#fbbf24', radiusPx: 22, tier: 2 },

  // Austronesian
  { name: '印尼语/马来语', family: '南岛语系', speakers: '2.9亿人', lat: -2.0, lon: 112.0, color: '#2dd4bf', radiusPx: 38, tier: 1 },
  { name: '菲律宾语(他加禄语)', family: '南岛语系', speakers: '8300万人', lat: 13.5, lon: 122.0, color: '#14b8a6', radiusPx: 22, tier: 2 },

  // Niger-Congo
  { name: '斯瓦希里语(东非通用语)', family: '尼日尔-刚果', speakers: '1.5亿人', lat: -3.5, lon: 36.5, color: '#a78bfa', radiusPx: 32, tier: 1 },
  { name: '约鲁巴语/伊博语', family: '尼日尔-刚果', speakers: '8000万人', lat: 7.0, lon: 5.5, color: '#c084fc', radiusPx: 22, tier: 2 },
  { name: '班图/祖鲁/科萨诸语', family: '尼日尔-刚果', speakers: '9000万+人', lat: -23.0, lon: 25.0, color: '#8b5cf6', radiusPx: 30, tier: 1 },

  // Japonic, Koreanic & Turkic
  { name: '日语', family: '日本语系', speakers: '1.25亿人', lat: 36.2, lon: 138.5, color: '#fb7185', radiusPx: 26, tier: 1 },
  { name: '韩语/朝鲜语', family: '朝鲜语系', speakers: '8200万人', lat: 37.5, lon: 127.5, color: '#f43f5e', radiusPx: 22, tier: 1 },
  { name: '土耳其语', family: '突厥语族', speakers: '9000万人', lat: 39.2, lon: 35.0, color: '#fb7185', radiusPx: 24, tier: 1 },
  { name: '中亚突厥语(乌兹别克/哈萨克)', family: '突厥语族', speakers: '7500万人', lat: 44.5, lon: 67.5, color: '#fda4af', radiusPx: 28, tier: 2 },

  // Dravidian, Austroasiatic & Kra-Dai
  { name: '泰米尔/泰卢固语(南印)', family: '达罗毗荼语系', speakers: '2.5亿人', lat: 13.0, lon: 78.5, color: '#4ade80', radiusPx: 28, tier: 1 },
  { name: '越南语', family: '南亚语系', speakers: '8600万人', lat: 16.5, lon: 107.0, color: '#22c55e', radiusPx: 22, tier: 2 },
  { name: '泰语/老挝语', family: '壮侗语系', speakers: '7000万人', lat: 15.2, lon: 101.2, color: '#34d399', radiusPx: 22, tier: 2 }
];
