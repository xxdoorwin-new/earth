export interface PopulationCluster {
  name: string;
  lat: number;
  lon: number;
  /** Population in millions */
  popM: number;
  tier: 1 | 2;
}

export interface WildlifeHabitat {
  name: string;
  icon: string;
  lat: number;
  lon: number;
  region: string;
  category: 'mammal' | 'aquatic' | 'plant';
  tier: 1 | 2 | 3;
}

export interface CountryGDP {
  name: string;
  lat: number;
  lon: number;
  /** Nominal GDP in trillion USD */
  gdpT: number;
  rank: number;
}

export interface MineralDeposit {
  name: string;
  icon: string;
  lat: number;
  lon: number;
  category: 'energy' | 'rareEarth' | 'precious' | 'metal' | 'nonmetal';
  tier: 1 | 2 | 3;
}

export interface AgriFisheryItem {
  name: string;
  icon: string;
  lat: number;
  lon: number;
  category: 'crop' | 'fruit' | 'fishery';
  /** Concise production summary, e.g. '产2.08亿t' */
  prod: string;
  /** Concise consumption/export summary, e.g. '消1.55亿t' */
  cons: string;
  tier: 1 | 2 | 3;
}

// ================= 1. Global Major Population Density Clusters (~65 regions) =================
export const POPULATION_CLUSTERS: PopulationCluster[] = [
  // East Asia
  { name: '长三角城市群', lat: 31.2, lon: 120.8, popM: 145, tier: 1 },
  { name: '珠三角/粤港澳', lat: 22.9, lon: 113.5, popM: 86, tier: 1 },
  { name: '京津冀城市群', lat: 39.5, lon: 116.6, popM: 110, tier: 1 },
  { name: '成渝双城圈', lat: 30.1, lon: 105.3, popM: 96, tier: 1 },
  { name: '中原人口带', lat: 34.7, lon: 114.0, popM: 105, tier: 1 },
  { name: '长江中游(武汉/长沙)', lat: 29.8, lon: 113.8, popM: 72, tier: 2 },
  { name: '山东半岛', lat: 36.4, lon: 118.8, popM: 75, tier: 2 },
  { name: '东北平原', lat: 43.2, lon: 124.8, popM: 68, tier: 2 },
  { name: '台湾西部走廊', lat: 24.4, lon: 120.8, popM: 23, tier: 2 },
  { name: '东京首都圈', lat: 35.7, lon: 139.7, popM: 37, tier: 1 },
  { name: '京阪神都市圈', lat: 34.7, lon: 135.5, popM: 19, tier: 2 },
  { name: '首尔首都圈', lat: 37.5, lon: 127.0, popM: 26, tier: 1 },

  // South & Southeast Asia
  { name: '恒河平原人口带', lat: 26.8, lon: 81.5, popM: 450, tier: 1 },
  { name: '孟加拉三角洲', lat: 23.6, lon: 90.2, popM: 175, tier: 1 },
  { name: '印度河平原', lat: 30.5, lon: 72.5, popM: 180, tier: 1 },
  { name: '孟买-浦那走廊', lat: 19.0, lon: 73.1, popM: 42, tier: 1 },
  { name: '南印度(班加罗尔/金奈)', lat: 13.0, lon: 78.8, popM: 88, tier: 2 },
  { name: '爪哇岛', lat: -7.1, lon: 109.5, popM: 155, tier: 1 },
  { name: '吕宋/马尼拉圈', lat: 14.6, lon: 121.0, popM: 32, tier: 1 },
  { name: '红河/湄公河三角洲', lat: 10.8, lon: 106.5, popM: 45, tier: 2 },
  { name: '曼谷湄南河平原', lat: 13.8, lon: 100.5, popM: 22, tier: 2 },
  { name: '马来半岛西岸', lat: 3.1, lon: 101.7, popM: 18, tier: 2 },

  // Europe & Middle East
  { name: '莱茵-鲁尔/比荷卢', lat: 51.2, lon: 6.5, popM: 48, tier: 1 },
  { name: '伦敦-英格兰', lat: 52.0, lon: -1.0, popM: 56, tier: 1 },
  { name: '巴黎盆地', lat: 48.8, lon: 2.3, popM: 20, tier: 2 },
  { name: '意大利波河平原', lat: 45.4, lon: 10.2, popM: 28, tier: 2 },
  { name: '伊比利亚沿海', lat: 40.4, lon: -3.5, popM: 30, tier: 2 },
  { name: '莫斯科都市圈', lat: 55.8, lon: 37.6, popM: 22, tier: 1 },
  { name: '伊斯坦布尔海峡', lat: 41.0, lon: 29.0, popM: 22, tier: 1 },
  { name: '伊朗北部/德黑兰', lat: 35.7, lon: 51.4, popM: 24, tier: 2 },
  { name: '美索不达米亚平原', lat: 33.3, lon: 44.4, popM: 32, tier: 2 },

  // Africa
  { name: '尼罗河谷与三角洲', lat: 29.5, lon: 31.2, popM: 108, tier: 1 },
  { name: '尼日利亚/几内亚湾', lat: 6.8, lon: 4.5, popM: 140, tier: 1 },
  { name: '埃塞俄比亚高原', lat: 9.0, lon: 38.8, popM: 95, tier: 1 },
  { name: '东非大湖区', lat: -1.5, lon: 33.5, popM: 115, tier: 1 },
  { name: '刚果金沙萨圈', lat: -4.4, lon: 15.3, popM: 22, tier: 2 },
  { name: '南非豪登省', lat: -26.2, lon: 28.0, popM: 16, tier: 2 },
  { name: '马格里布沿海', lat: 35.5, lon: 2.0, popM: 52, tier: 2 },

  // Americas & Oceania
  { name: '北美东海岸走廊', lat: 40.5, lon: -74.5, popM: 58, tier: 1 },
  { name: '北美五大湖工业带', lat: 42.3, lon: -84.0, popM: 48, tier: 2 },
  { name: '加州沿海都市带', lat: 35.5, lon: -119.5, popM: 38, tier: 1 },
  { name: '德州三角都市区', lat: 30.8, lon: -96.5, popM: 25, tier: 2 },
  { name: '墨西哥中部高原', lat: 19.5, lon: -99.5, popM: 46, tier: 1 },
  { name: '圣保罗-里约走廊', lat: -23.2, lon: -45.2, popM: 42, tier: 1 },
  { name: '拉普拉塔河口', lat: -34.6, lon: -58.4, popM: 18, tier: 2 },
  { name: '哥伦比亚安第斯谷地', lat: 5.0, lon: -74.5, popM: 26, tier: 2 },
  { name: '澳大利亚东南沿海', lat: -35.5, lon: 148.5, popM: 16, tier: 2 }
];

// ================= 2. Global Iconic Biodiversity: Mammals, Aquatic/Fish & Plants (110+ species) =================
export const WILDLIFE_HABITATS: WildlifeHabitat[] = [
  // ---------- A. Terrestrial Mammals, Birds & Reptiles ----------
  // Asia
  { name: '大熊猫', icon: '🐼', lat: 31.2, lon: 103.2, region: '四川/秦岭', category: 'mammal', tier: 1 },
  { name: '东北虎', icon: '🐅', lat: 44.5, lon: 132.5, region: '东北/远东', category: 'mammal', tier: 1 },
  { name: '雪豹', icon: '🐆', lat: 35.5, lon: 88.0, region: '青藏高原', category: 'mammal', tier: 1 },
  { name: '藏羚羊', icon: '🦌', lat: 34.8, lon: 93.5, region: '可可西里', category: 'mammal', tier: 2 },
  { name: '川金丝猴', icon: '🐒', lat: 32.8, lon: 105.5, region: '秦巴山区', category: 'mammal', tier: 3 },
  { name: '丹顶鹤', icon: '🦩', lat: 47.2, lon: 124.2, region: '扎龙湿地', category: 'mammal', tier: 2 },
  { name: '小熊猫', icon: '🦊', lat: 27.8, lon: 99.5, region: '横断山脉', category: 'mammal', tier: 3 },
  { name: '亚洲象', icon: '🐘', lat: 21.5, lon: 101.2, region: '云南/中南半岛', category: 'mammal', tier: 1 },
  { name: '孟加拉虎', icon: '🐯', lat: 22.0, lon: 89.0, region: '孙德尔本斯', category: 'mammal', tier: 1 },
  { name: '印度犀牛', icon: '🦏', lat: 26.6, lon: 93.3, region: '阿萨姆', category: 'mammal', tier: 2 },
  { name: '绿孔雀', icon: '🦚', lat: 18.5, lon: 99.0, region: '东南亚林区', category: 'mammal', tier: 3 },
  { name: '红毛猩猩', icon: '🦧', lat: 0.8, lon: 114.5, region: '婆罗洲雨林', category: 'mammal', tier: 1 },
  { name: '马来熊', icon: '🐻', lat: 3.5, lon: 102.0, region: '马来半岛', category: 'mammal', tier: 3 },
  { name: '科莫多巨蜥', icon: '🦎', lat: -8.6, lon: 119.5, region: '小巽他群岛', category: 'mammal', tier: 2 },
  { name: '日本雪猴', icon: '🐒', lat: 36.7, lon: 138.4, region: '日本本州', category: 'mammal', tier: 2 },
  { name: '双峰骆驼', icon: '🐫', lat: 43.0, lon: 98.0, region: '戈壁荒漠', category: 'mammal', tier: 2 },

  // Oceania & Antarctica
  { name: '袋鼠', icon: '🦘', lat: -26.5, lon: 135.0, region: '澳洲内陆', category: 'mammal', tier: 1 },
  { name: '考拉', icon: '🐨', lat: -31.5, lon: 151.0, region: '澳洲东岸', category: 'mammal', tier: 1 },
  { name: '鸭嘴兽', icon: '🦫', lat: -36.5, lon: 147.0, region: '澳洲东南部', category: 'mammal', tier: 2 },
  { name: '袋熊', icon: '🦡', lat: -42.0, lon: 146.5, region: '塔斯马尼亚', category: 'mammal', tier: 3 },
  { name: '几维鸟', icon: '🥝', lat: -41.5, lon: 173.5, region: '新西兰', category: 'mammal', tier: 2 },
  { name: '帝企鹅', icon: '🐧', lat: -72.0, lon: 20.0, region: '南极冰架', category: 'mammal', tier: 1 },
  { name: '帝企鹅', icon: '🐧', lat: -74.0, lon: 165.0, region: '罗斯海', category: 'mammal', tier: 2 },

  // Africa & Middle East
  { name: '非洲狮', icon: '🦁', lat: -2.3, lon: 34.8, region: '塞伦盖蒂', category: 'mammal', tier: 1 },
  { name: '非洲象', icon: '🐘', lat: -19.0, lon: 23.0, region: '奥卡万戈', category: 'mammal', tier: 1 },
  { name: '长颈鹿', icon: '🦒', lat: -1.5, lon: 37.5, region: '东非草原', category: 'mammal', tier: 1 },
  { name: '斑马', icon: '🦓', lat: -6.0, lon: 35.0, region: '坦桑尼亚', category: 'mammal', tier: 2 },
  { name: '黑犀牛', icon: '🦏', lat: -21.0, lon: 16.0, region: '纳米比亚', category: 'mammal', tier: 2 },
  { name: '河马', icon: '🦛', lat: -12.0, lon: 28.0, region: '赞比西河', category: 'mammal', tier: 3 },
  { name: '猎豹', icon: '🐆', lat: -16.0, lon: 20.0, region: '南部非洲草原', category: 'mammal', tier: 3 },
  { name: '山地大猩猩', icon: '🦍', lat: -1.4, lon: 29.5, region: '刚果盆地', category: 'mammal', tier: 1 },
  { name: '环尾狐猴', icon: '🐒', lat: -19.5, lon: 46.8, region: '马达加斯加', category: 'mammal', tier: 2 },
  { name: '单峰骆驼', icon: '🐪', lat: 23.5, lon: 14.0, region: '撒哈拉沙漠', category: 'mammal', tier: 1 },
  { name: '阿拉伯羚羊', icon: '🦌', lat: 22.0, lon: 50.0, region: '阿拉伯半岛', category: 'mammal', tier: 2 },

  // Europe & Arctic
  { name: '北极熊', icon: '🐻‍❄️', lat: 77.5, lon: 18.0, region: '斯瓦尔巴群岛', category: 'mammal', tier: 1 },
  { name: '北极熊', icon: '🐻‍❄️', lat: 60.0, lon: -92.0, region: '哈德逊湾', category: 'mammal', tier: 1 },
  { name: '北极狐', icon: '🦊', lat: 69.0, lon: -42.0, region: '格陵兰苔原', category: 'mammal', tier: 2 },
  { name: '驯鹿', icon: '🦌', lat: 67.5, lon: 26.0, region: '拉普兰苔原', category: 'mammal', tier: 1 },
  { name: '棕熊', icon: '🐻', lat: 61.5, lon: 105.0, region: '西伯利亚泰加林', category: 'mammal', tier: 1 },
  { name: '欧亚灰狼', icon: '🐺', lat: 53.0, lon: 24.0, region: '中东欧森林', category: 'mammal', tier: 2 },
  { name: '欧洲野牛', icon: '🦬', lat: 52.7, lon: 23.8, region: '比亚沃维耶扎', category: 'mammal', tier: 3 },
  { name: '阿尔卑斯羱羊', icon: '🐐', lat: 46.3, lon: 8.5, region: '阿尔卑斯', category: 'mammal', tier: 2 },

  // Americas
  { name: '北美灰熊', icon: '🐻', lat: 62.0, lon: -146.0, region: '阿拉斯加', category: 'mammal', tier: 1 },
  { name: '美洲野牛', icon: '🦬', lat: 44.5, lon: -108.0, region: '黄石/大平原', category: 'mammal', tier: 1 },
  { name: '加拿大海狸', icon: '🦫', lat: 53.0, lon: -105.0, region: '加拿大湖区', category: 'mammal', tier: 3 },
  { name: '白头海雕', icon: '🦅', lat: 52.0, lon: -124.0, region: '北美西岸', category: 'mammal', tier: 2 },
  { name: '密西西比鳄', icon: '🐊', lat: 29.8, lon: -91.0, region: '路易斯安那湿地', category: 'mammal', tier: 3 },
  { name: '美洲豹', icon: '🐆', lat: -4.5, lon: -63.0, region: '亚马逊雨林', category: 'mammal', tier: 1 },
  { name: '金刚鹦鹉', icon: '🦜', lat: -8.0, lon: -56.0, region: '亚马逊流域', category: 'mammal', tier: 2 },
  { name: '树懒', icon: '🦥', lat: 2.0, lon: -68.0, region: '南美雨林', category: 'mammal', tier: 2 },
  { name: '水豚', icon: '🦫', lat: -17.5, lon: -57.0, region: '潘塔纳尔湿地', category: 'mammal', tier: 2 },
  { name: '羊驼', icon: '🦙', lat: -16.5, lon: -69.5, region: '安第斯高原', category: 'mammal', tier: 1 },
  { name: '安第斯神鹰', icon: '🦅', lat: -33.0, lon: -70.0, region: '安第斯山脉', category: 'mammal', tier: 2 },
  { name: '加拉帕戈斯象龟', icon: '🐢', lat: -0.6, lon: -90.5, region: '加拉帕戈斯', category: 'mammal', tier: 2 },

  // ---------- B. Aquatic Animals, Whales & Fish ----------
  { name: '蓝鲸', icon: '🐋', lat: 26.0, lon: -145.0, region: '北太平洋', category: 'aquatic', tier: 1 },
  { name: '座头鲸', icon: '🐳', lat: -38.0, lon: 162.0, region: '塔斯曼海', category: 'aquatic', tier: 1 },
  { name: '虎鲸', icon: '🐋', lat: 56.0, lon: -32.0, region: '北大西洋', category: 'aquatic', tier: 1 },
  { name: '抹香鲸', icon: '🐳', lat: -22.0, lon: 78.0, region: '印度洋深海', category: 'aquatic', tier: 2 },
  { name: '独角鲸', icon: '🐋', lat: 73.0, lon: -68.0, region: '巴芬湾北极海', category: 'aquatic', tier: 2 },
  { name: '白鲸', icon: '🐳', lat: 71.0, lon: 55.0, region: '巴伦支海', category: 'aquatic', tier: 2 },
  { name: '海象', icon: '🦭', lat: 66.0, lon: -170.0, region: '白令海峡', category: 'aquatic', tier: 2 },
  { name: '大白鲨', icon: '🦈', lat: -35.5, lon: 20.0, region: '好望角海域', category: 'aquatic', tier: 1 },
  { name: '鲸鲨', icon: '🦈', lat: 10.5, lon: 124.0, region: '菲律宾珊瑚海', category: 'aquatic', tier: 1 },
  { name: '双髻鲨', icon: '🦈', lat: 5.5, lon: -87.0, region: '东太平洋', category: 'aquatic', tier: 3 },
  { name: '蝠鲼(魔鬼鱼)', icon: '🐠', lat: 3.5, lon: 73.0, region: '马尔代夫海域', category: 'aquatic', tier: 2 },
  { name: '蓝鳍金枪鱼', icon: '🐟', lat: 32.0, lon: 152.0, region: '西北太平洋', category: 'aquatic', tier: 1 },
  { name: '蓝鳍金枪鱼', icon: '🐟', lat: 36.5, lon: 14.0, region: '地中海', category: 'aquatic', tier: 2 },
  { name: '太平洋三文鱼', icon: '🐟', lat: 54.0, lon: -158.0, region: '阿拉斯加湾', category: 'aquatic', tier: 1 },
  { name: '太平洋三文鱼', icon: '🐟', lat: 53.0, lon: 159.0, region: '勘察加海域', category: 'aquatic', tier: 2 },
  { name: '大西洋鳕鱼', icon: '🐟', lat: 46.0, lon: -50.0, region: '纽芬兰渔场', category: 'aquatic', tier: 2 },
  { name: '秘鲁鳀鱼', icon: '🐟', lat: -12.0, lon: -80.0, region: '秘鲁渔场', category: 'aquatic', tier: 2 },
  { name: '小丑鱼/珊瑚鱼', icon: '🐠', lat: -18.2, lon: 147.7, region: '大堡礁', category: 'aquatic', tier: 1 },
  { name: '绿海龟', icon: '🐢', lat: 12.0, lon: 128.0, region: '珊瑚三角海域', category: 'aquatic', tier: 2 },
  { name: '棱皮龟', icon: '🐢', lat: 15.0, lon: -65.0, region: '加勒比海', category: 'aquatic', tier: 3 },
  { name: '宽吻海豚', icon: '🐬', lat: 24.0, lon: -42.0, region: '中大西洋', category: 'aquatic', tier: 2 },
  { name: '长江江豚', icon: '🐬', lat: 29.5, lon: 116.2, region: '鄱阳湖/长江', category: 'aquatic', tier: 2 },
  { name: '中华鲟', icon: '🐟', lat: 31.0, lon: 122.4, region: '长江口/东海', category: 'aquatic', tier: 3 },
  { name: '湄公河巨鲶', icon: '🐟', lat: 13.0, lon: 105.5, region: '湄公河流域', category: 'aquatic', tier: 3 },
  { name: '亚马逊食人鱼', icon: '🐟', lat: -3.2, lon: -60.5, region: '亚马逊河', category: 'aquatic', tier: 2 },
  { name: '粉红河豚', icon: '🐬', lat: -3.5, lon: -66.0, region: '亚马逊河', category: 'aquatic', tier: 3 },
  { name: '帝王蟹', icon: '🦀', lat: 57.5, lon: -168.0, region: '白令海', category: 'aquatic', tier: 2 },
  { name: '波士顿龙虾', icon: '🦞', lat: 42.5, lon: -69.5, region: '缅因湾', category: 'aquatic', tier: 3 },
  { name: '巨型章鱼', icon: '🐙', lat: 46.0, lon: -127.0, region: '东北太平洋', category: 'aquatic', tier: 3 },
  { name: '大王乌贼', icon: '🦑', lat: -44.0, lon: 175.0, region: '新西兰深海', category: 'aquatic', tier: 3 },
  { name: '海獭', icon: '🦦', lat: 36.5, lon: -122.5, region: '加州海藻林', category: 'aquatic', tier: 3 },

  // ---------- C. Iconic Plants, Trees & Flora Biomes ----------
  // Asia
  { name: '四川竹林', icon: '🎋', lat: 29.0, lon: 104.8, region: '川南蜀南竹海', category: 'plant', tier: 2 },
  { name: '古银杏林', icon: '🌿', lat: 34.5, lon: 118.0, region: '华东/华中', category: 'plant', tier: 2 },
  { name: '塔里木胡杨林', icon: '🌳', lat: 41.0, lon: 84.0, region: '新疆塔里木', category: 'plant', tier: 1 },
  { name: '云南古茶树', icon: '🍵', lat: 22.8, lon: 100.8, region: '普洱/西双版纳', category: 'plant', tier: 3 },
  { name: '喜马拉雅杜鹃', icon: '🌺', lat: 28.0, lon: 87.5, region: '喜马拉雅南麓', category: 'plant', tier: 3 },
  { name: '日本樱花林', icon: '🌸', lat: 35.0, lon: 136.0, region: '日本列岛', category: 'plant', tier: 1 },
  { name: '婆罗洲热带雨林', icon: '🌴', lat: 1.5, lon: 116.5, region: '东南亚雨林', category: 'plant', tier: 2 },
  { name: '泰国椰林红树林', icon: '🌴', lat: 8.5, lon: 99.0, region: '马来半岛', category: 'plant', tier: 3 },

  // Oceania
  { name: '澳大利亚桉树林', icon: '🌳', lat: -33.5, lon: 149.5, region: '大分水岭', category: 'plant', tier: 1 },
  { name: '新西兰贝壳杉', icon: '🌲', lat: -35.8, lon: 173.8, region: '新西兰北岛', category: 'plant', tier: 3 },

  // Africa & Middle East
  { name: '猴面包树', icon: '🌳', lat: -20.2, lon: 44.5, region: '马达加斯加', category: 'plant', tier: 1 },
  { name: '非洲金合欢树', icon: '🌳', lat: -4.0, lon: 36.5, region: '东非稀树草原', category: 'plant', tier: 2 },
  { name: '刚果热带雨林', icon: '🌴', lat: 0.5, lon: 22.0, region: '刚果盆地', category: 'plant', tier: 1 },
  { name: '撒哈拉枣椰绿洲', icon: '🌴', lat: 28.0, lon: 3.0, region: '北非绿洲', category: 'plant', tier: 2 },
  { name: '南非帝王花', icon: '🌺', lat: -33.8, lon: 19.2, region: '好望角植物区', category: 'plant', tier: 2 },

  // Europe & Arctic
  { name: '西伯利亚泰加林', icon: '🌲', lat: 60.5, lon: 88.0, region: '西伯利亚针叶林', category: 'plant', tier: 1 },
  { name: '地中海橄榄树', icon: '🫒', lat: 38.5, lon: 22.5, region: '地中海沿岸', category: 'plant', tier: 1 },
  { name: '荷兰郁金香', icon: '🌷', lat: 52.3, lon: 4.5, region: '西欧低地', category: 'plant', tier: 2 },
  { name: '阿尔卑斯冷杉', icon: '🌲', lat: 47.0, lon: 11.0, region: '中欧山地', category: 'plant', tier: 3 },
  { name: '北极苔原藓类', icon: '🌿', lat: 69.5, lon: 75.0, region: '北极冻原', category: 'plant', tier: 2 },

  // Americas
  { name: '加州红杉林', icon: '🌲', lat: 41.2, lon: -124.0, region: '北美太平洋岸', category: 'plant', tier: 1 },
  { name: '加拿大糖枫林', icon: '🍁', lat: 45.8, lon: -74.5, region: '圣劳伦斯河谷', category: 'plant', tier: 1 },
  { name: '巨人柱仙人掌', icon: '🌵', lat: 32.0, lon: -111.5, region: '索诺兰沙漠', category: 'plant', tier: 1 },
  { name: '佛罗里达红树林', icon: '🌿', lat: 25.4, lon: -80.9, region: '大沼泽地', category: 'plant', tier: 3 },
  { name: '亚马逊热带雨林', icon: '🌴', lat: -3.0, lon: -65.0, region: '地球之肺', category: 'plant', tier: 1 },
  { name: '亚马逊王莲', icon: '🪷', lat: -2.5, lon: -58.0, region: '亚马逊水域', category: 'plant', tier: 2 },
  { name: '巴西橡胶树', icon: '🌳', lat: -9.5, lon: -67.0, region: '巴西亚马逊', category: 'plant', tier: 3 },
  { name: '智利南洋杉', icon: '🌲', lat: -38.5, lon: -71.5, region: '南安第斯', category: 'plant', tier: 3 }
];

// ================= 3. Global Top 50+ Economies Nominal GDP (Trillion USD) =================
export const COUNTRY_GDPS: CountryGDP[] = [
  { name: '美国', lat: 39.0, lon: -98.0, gdpT: 29.2, rank: 1 },
  { name: '中国', lat: 35.0, lon: 105.0, gdpT: 18.8, rank: 2 },
  { name: '德国', lat: 51.2, lon: 10.4, gdpT: 4.7, rank: 3 },
  { name: '日本', lat: 36.2, lon: 138.2, gdpT: 4.1, rank: 4 },
  { name: '印度', lat: 22.0, lon: 79.0, gdpT: 3.9, rank: 5 },
  { name: '英国', lat: 54.0, lon: -2.0, gdpT: 3.6, rank: 6 },
  { name: '法国', lat: 46.6, lon: 2.2, gdpT: 3.2, rank: 7 },
  { name: '意大利', lat: 42.8, lon: 12.6, gdpT: 2.4, rank: 8 },
  { name: '加拿大', lat: 56.0, lon: -106.0, gdpT: 2.24, rank: 9 },
  { name: '巴西', lat: -14.2, lon: -51.9, gdpT: 2.19, rank: 10 },
  { name: '俄罗斯', lat: 60.0, lon: 95.0, gdpT: 2.18, rank: 11 },
  { name: '韩国', lat: 36.5, lon: 127.8, gdpT: 1.87, rank: 12 },
  { name: '墨西哥', lat: 23.6, lon: -102.5, gdpT: 1.85, rank: 13 },
  { name: '澳大利亚', lat: -25.3, lon: 133.8, gdpT: 1.80, rank: 14 },
  { name: '西班牙', lat: 40.4, lon: -3.7, gdpT: 1.73, rank: 15 },
  { name: '印尼', lat: -2.5, lon: 118.0, gdpT: 1.40, rank: 16 },
  { name: '土耳其', lat: 39.0, lon: 35.2, gdpT: 1.34, rank: 17 },
  { name: '荷兰', lat: 52.3, lon: 5.3, gdpT: 1.22, rank: 18 },
  { name: '沙特', lat: 24.0, lon: 45.0, gdpT: 1.11, rank: 19 },
  { name: '瑞士', lat: 46.8, lon: 8.2, gdpT: 0.94, rank: 20 },
  { name: '波兰', lat: 52.0, lon: 19.1, gdpT: 0.86, rank: 21 },
  { name: '比利时', lat: 50.8, lon: 4.5, gdpT: 0.66, rank: 22 },
  { name: '瑞典', lat: 62.0, lon: 15.0, gdpT: 0.61, rank: 23 },
  { name: '阿根廷', lat: -38.4, lon: -63.6, gdpT: 0.60, rank: 24 },
  { name: '爱尔兰', lat: 53.4, lon: -8.2, gdpT: 0.56, rank: 25 },
  { name: '阿联酋', lat: 24.2, lon: 54.4, gdpT: 0.55, rank: 26 },
  { name: '新加坡', lat: 1.35, lon: 103.8, gdpT: 0.53, rank: 27 },
  { name: '泰国', lat: 15.8, lon: 101.0, gdpT: 0.53, rank: 28 },
  { name: '奥地利', lat: 47.5, lon: 14.5, gdpT: 0.53, rank: 29 },
  { name: '以色列', lat: 31.5, lon: 34.8, gdpT: 0.53, rank: 30 },
  { name: '挪威', lat: 61.5, lon: 9.0, gdpT: 0.50, rank: 31 },
  { name: '菲律宾', lat: 12.8, lon: 122.0, gdpT: 0.47, rank: 32 },
  { name: '越南', lat: 16.0, lon: 107.8, gdpT: 0.47, rank: 33 },
  { name: '孟加拉', lat: 23.7, lon: 90.4, gdpT: 0.45, rank: 34 },
  { name: '马来西亚', lat: 4.2, lon: 102.0, gdpT: 0.44, rank: 35 },
  { name: '伊朗', lat: 32.4, lon: 53.7, gdpT: 0.43, rank: 36 },
  { name: '哥伦比亚', lat: 4.6, lon: -74.1, gdpT: 0.42, rank: 37 },
  { name: '丹麦', lat: 56.0, lon: 9.5, gdpT: 0.41, rank: 38 },
  { name: '南非', lat: -29.0, lon: 24.0, gdpT: 0.40, rank: 39 },
  { name: '埃及', lat: 26.8, lon: 30.8, gdpT: 0.38, rank: 40 },
  { name: '巴基斯坦', lat: 30.4, lon: 69.3, gdpT: 0.37, rank: 41 },
  { name: '智利', lat: -35.6, lon: -71.5, gdpT: 0.33, rank: 42 },
  { name: '芬兰', lat: 64.0, lon: 26.0, gdpT: 0.31, rank: 43 },
  { name: '哈萨克斯坦', lat: 48.0, lon: 67.0, gdpT: 0.29, rank: 44 },
  { name: '秘鲁', lat: -9.2, lon: -75.0, gdpT: 0.28, rank: 45 },
  { name: '新西兰', lat: -41.5, lon: 172.5, gdpT: 0.26, rank: 46 },
  { name: '尼日利亚', lat: 9.1, lon: 8.7, gdpT: 0.25, rank: 47 },
  { name: '希腊', lat: 39.1, lon: 22.9, gdpT: 0.25, rank: 48 }
];

// ================= 4. Global Major Mineral & Energy Deposits (65+ world-class sites) =================
export const MINERAL_DEPOSITS: MineralDeposit[] = [
  // ---- A. Oil & Natural Gas (Energy) ----
  { name: '沙特加瓦尔油田', icon: '🛢️', lat: 25.4, lon: 49.6, category: 'energy', tier: 1 },
  { name: '卡塔尔北方大气田', icon: '🔥', lat: 26.2, lon: 51.8, category: 'energy', tier: 2 },
  { name: '伊拉克巴士拉油田', icon: '🛢️', lat: 30.5, lon: 47.4, category: 'energy', tier: 2 },
  { name: '西西伯利亚油气田', icon: '🛢️', lat: 61.5, lon: 74.0, category: 'energy', tier: 1 },
  { name: '里海巴库油气田', icon: '🛢️', lat: 40.4, lon: 50.2, category: 'energy', tier: 2 },
  { name: '北海油气田', icon: '🛢️', lat: 58.5, lon: 2.0, category: 'energy', tier: 1 },
  { name: '美国二叠纪页岩油', icon: '🛢️', lat: 31.8, lon: -102.4, category: 'energy', tier: 1 },
  { name: '墨西哥湾油气田', icon: '🛢️', lat: 27.5, lon: -91.0, category: 'energy', tier: 2 },
  { name: '加拿大阿尔伯塔油砂', icon: '🛢️', lat: 56.8, lon: -111.5, category: 'energy', tier: 1 },
  { name: '委内瑞拉重油带', icon: '🛢️', lat: 8.8, lon: -64.5, category: 'energy', tier: 1 },
  { name: '巴西盐下深海油田', icon: '🛢️', lat: -24.5, lon: -42.5, category: 'energy', tier: 2 },
  { name: '尼日尔三角洲油田', icon: '🛢️', lat: 5.0, lon: 6.2, category: 'energy', tier: 2 },
  { name: '利比亚锡尔特油田', icon: '🛢️', lat: 29.5, lon: 18.5, category: 'energy', tier: 3 },
  { name: '大庆油田', icon: '🛢️', lat: 46.6, lon: 125.0, category: 'energy', tier: 1 },
  { name: '塔里木油气田', icon: '🔥', lat: 41.2, lon: 83.0, category: 'energy', tier: 2 },
  { name: '澳洲西北陆架天然气', icon: '🔥', lat: -19.5, lon: 116.0, category: 'energy', tier: 2 },

  // ---- B. Rare Earth Elements ----
  { name: '白云鄂博稀土', icon: '⚛️', lat: 41.8, lon: 110.0, category: 'rareEarth', tier: 1 },
  { name: '赣州重稀土', icon: '⚛️', lat: 25.8, lon: 115.0, category: 'rareEarth', tier: 1 },
  { name: '四川冕宁稀土', icon: '⚛️', lat: 28.5, lon: 102.2, category: 'rareEarth', tier: 3 },
  { name: '美国芒廷帕斯稀土', icon: '⚛️', lat: 35.5, lon: -115.5, category: 'rareEarth', tier: 1 },
  { name: '澳洲韦尔德山稀土', icon: '⚛️', lat: -28.9, lon: 122.5, category: 'rareEarth', tier: 1 },
  { name: '缅甸克钦稀土', icon: '⚛️', lat: 26.0, lon: 97.5, category: 'rareEarth', tier: 2 },
  { name: '格陵兰科瓦内湾稀土', icon: '⚛️', lat: 61.0, lon: -46.0, category: 'rareEarth', tier: 2 },
  { name: '巴西阿腊沙稀土/铌', icon: '⚛️', lat: -19.6, lon: -46.9, category: 'rareEarth', tier: 2 },
  { name: '越南莱州稀土', icon: '⚛️', lat: 22.4, lon: 103.5, category: 'rareEarth', tier: 3 },

  // ---- C. Gold, Silver & Platinum Group ----
  { name: '南非金矿/铂金带', icon: '🪙', lat: -26.2, lon: 27.6, category: 'precious', tier: 1 },
  { name: '山东胶东金矿', icon: '🪙', lat: 37.3, lon: 120.4, category: 'precious', tier: 2 },
  { name: '澳洲卡尔古利金矿', icon: '🪙', lat: -30.8, lon: 121.5, category: 'precious', tier: 1 },
  { name: '美国内华达金矿带', icon: '🪙', lat: 40.9, lon: -116.4, category: 'precious', tier: 1 },
  { name: '乌兹别克穆龙套金矿', icon: '🪙', lat: 41.5, lon: 64.6, category: 'precious', tier: 1 },
  { name: '西伯利亚奥林匹亚金矿', icon: '🪙', lat: 59.9, lon: 92.9, category: 'precious', tier: 2 },
  { name: '印尼格拉斯伯格金铜', icon: '🪙', lat: -4.1, lon: 137.1, category: 'precious', tier: 1 },
  { name: '加纳阿散蒂金矿', icon: '🪙', lat: 6.2, lon: -1.7, category: 'precious', tier: 2 },
  { name: '秘鲁亚纳科查金矿', icon: '🪙', lat: -7.0, lon: -78.5, category: 'precious', tier: 2 },
  { name: '墨西哥萨卡特卡斯银矿', icon: '🪙', lat: 22.8, lon: -102.6, category: 'precious', tier: 2 },
  { name: '诺里尔斯克钯/镍矿', icon: '🪙', lat: 69.3, lon: 88.2, category: 'precious', tier: 1 },

  // ---- D. Strategic Industrial Metals (Li, Co, Fe, Cu, Ni, U, Al, W, Sn) ----
  { name: '南美锂三角', icon: '🔋', lat: -22.0, lon: -67.5, category: 'metal', tier: 1 },
  { name: '澳洲格林布什锂矿', icon: '🔋', lat: -33.8, lon: 116.1, category: 'metal', tier: 1 },
  { name: '刚果(金)钴铜矿带', icon: '🔋', lat: -10.7, lon: 25.5, category: 'metal', tier: 1 },
  { name: '澳洲皮尔巴拉铁矿', icon: '⚙️', lat: -22.5, lon: 118.5, category: 'metal', tier: 1 },
  { name: '巴西卡拉加斯铁矿', icon: '⚙️', lat: -6.1, lon: -50.2, category: 'metal', tier: 1 },
  { name: '智利埃斯孔迪达铜矿', icon: '⚙️', lat: -24.3, lon: -69.1, category: 'metal', tier: 1 },
  { name: '秘鲁安第斯铜矿带', icon: '⚙️', lat: -14.0, lon: -72.3, category: 'metal', tier: 2 },
  { name: '赞比亚铜带', icon: '⚙️', lat: -12.8, lon: 28.2, category: 'metal', tier: 3 },
  { name: '印尼苏拉威西红土镍', icon: '⚙️', lat: -2.5, lon: 121.4, category: 'metal', tier: 1 },
  { name: '几内亚铝土矿', icon: '⚙️', lat: 11.0, lon: -14.0, category: 'metal', tier: 2 },
  { name: '澳洲韦帕铝土矿', icon: '⚙️', lat: -12.6, lon: 141.9, category: 'metal', tier: 3 },
  { name: '中国鞍山铁矿', icon: '⚙️', lat: 41.1, lon: 123.0, category: 'metal', tier: 2 },
  { name: '赣南钨矿(世界钨都)', icon: '⚙️', lat: 25.5, lon: 114.4, category: 'metal', tier: 2 },
  { name: '云南个旧锡矿', icon: '⚙️', lat: 23.4, lon: 103.2, category: 'metal', tier: 3 },
  { name: '哈萨克斯坦铀矿', icon: '☢️', lat: 44.5, lon: 67.5, category: 'metal', tier: 1 },
  { name: '加拿大阿萨巴斯卡铀矿', icon: '☢️', lat: 57.8, lon: -105.0, category: 'metal', tier: 2 },
  { name: '瑞典基律纳铁矿', icon: '⚙️', lat: 67.8, lon: 20.2, category: 'metal', tier: 2 },

  // ---- E. Non-metallic Minerals (Diamonds, Coal, Potash, Phosphate, Graphite) ----
  { name: '博茨瓦纳金刚石矿', icon: '💎', lat: -21.3, lon: 25.4, category: 'nonmetal', tier: 1 },
  { name: '雅库特米尔金刚石', icon: '💎', lat: 62.5, lon: 114.0, category: 'nonmetal', tier: 1 },
  { name: '南非金伯利钻石', icon: '💎', lat: -28.7, lon: 24.8, category: 'nonmetal', tier: 2 },
  { name: '山西/陕北煤炭基地', icon: '🪨', lat: 38.8, lon: 111.5, category: 'nonmetal', tier: 1 },
  { name: '澳洲昆士兰煤炭', icon: '🪨', lat: -23.5, lon: 148.5, category: 'nonmetal', tier: 2 },
  { name: '印尼加里曼丹煤炭', icon: '🪨', lat: -1.5, lon: 116.0, category: 'nonmetal', tier: 3 },
  { name: '摩洛哥世界最大磷矿', icon: '🧪', lat: 32.9, lon: -6.9, category: 'nonmetal', tier: 1 },
  { name: '加拿大萨省钾盐矿', icon: '🧪', lat: 52.1, lon: -106.6, category: 'nonmetal', tier: 1 },
  { name: '白俄罗斯/乌拉尔钾盐', icon: '🧪', lat: 53.0, lon: 27.5, category: 'nonmetal', tier: 2 },
  { name: '黑龙江鸡西石墨矿', icon: '✏️', lat: 45.3, lon: 130.9, category: 'nonmetal', tier: 3 },
  { name: '莫桑比克天然石墨', icon: '✏️', lat: -13.5, lon: 38.5, category: 'nonmetal', tier: 3 }
];

// ================= 5. Global Detailed Crops, Fruits & Fisheries (90+ region & cultivar specific items) =================
export const AGRI_FISHERY_ITEMS: AgriFisheryItem[] = [
  // ---------- A. China Detailed Crops, Fruits & Fisheries ----------
  // Crops
  { name: '五常/三江平原粳稻', icon: '🌾', lat: 45.8, lon: 130.5, category: 'crop', prod: '产2800万t', cons: '销往全国', tier: 1 },
  { name: '松嫩平原玉米/大豆', icon: '🌽', lat: 44.2, lon: 125.2, category: 'crop', prod: '玉米8500万t', cons: '大豆1200万t', tier: 1 },
  { name: '黄淮海冬小麦带', icon: '🌾', lat: 34.8, lon: 114.6, category: 'crop', prod: '产6800万t', cons: '占全国50%', tier: 1 },
  { name: '洞庭/鄱阳湖籼稻', icon: '🌾', lat: 28.8, lon: 114.5, category: 'crop', prod: '产4500万t', cons: '南方主粮', tier: 1 },
  { name: '新疆天山长绒棉', icon: '☁️', lat: 41.2, lon: 83.2, category: 'crop', prod: '产560万t', cons: '占全国90%+', tier: 1 },
  { name: '广西崇左甘蔗糖区', icon: '🎋', lat: 22.4, lon: 107.4, category: 'crop', prod: '产7200万t', cons: '占全国60%+', tier: 2 },
  { name: '川鄂油菜籽产区', icon: '🌼', lat: 30.8, lon: 108.5, category: 'crop', prod: '产950万t', cons: '菜籽油主力', tier: 3 },
  { name: '山东寿光设施蔬菜', icon: '🥬', lat: 36.9, lon: 118.8, category: 'crop', prod: '产9000万t', cons: '全国菜篮子', tier: 2 },
  { name: '云南普洱/西湖龙井茶', icon: '🍵', lat: 23.0, lon: 101.0, category: 'crop', prod: '全国355万t', cons: '消240万t', tier: 3 },
  { name: '福建安溪铁观音/岩茶', icon: '🍵', lat: 25.1, lon: 118.2, category: 'crop', prod: '产55万t', cons: '乌龙茶核心', tier: 3 },

  // Fruits
  { name: '洛川/烟台富士苹果', icon: '🍎', lat: 36.2, lon: 109.5, category: 'fruit', prod: '全国4900万t', cons: '消4700万t', tier: 1 },
  { name: '吐鲁番无核葡萄/哈密瓜', icon: '🍇', lat: 42.9, lon: 89.2, category: 'fruit', prod: '葡萄350万t', cons: '全国鲜食干果', tier: 2 },
  { name: '阿克苏苹果/库尔勒香梨', icon: '🍐', lat: 41.2, lon: 80.3, category: 'fruit', prod: '产240万t', cons: '高端鲜果', tier: 3 },
  { name: '江西赣南脐橙', icon: '🍊', lat: 25.8, lon: 114.9, category: 'fruit', prod: '产260万t', cons: '全国鲜销', tier: 2 },
  { name: '广西百色芒果/武鸣沃柑', icon: '🥭', lat: 23.8, lon: 107.6, category: 'fruit', prod: '柑橘1800万t', cons: '芒果130万t', tier: 2 },
  { name: '广东茂名/增城荔枝', icon: '🍒', lat: 21.7, lon: 110.9, category: 'fruit', prod: '产310万t', cons: '占全球50%+', tier: 2 },
  { name: '四川安岳柠檬/蒲江猕猴桃', icon: '🍋', lat: 30.1, lon: 105.3, category: 'fruit', prod: '柠檬60万t', cons: '占全国70%', tier: 3 },
  { name: '海南三亚芒果/椰子', icon: '🥥', lat: 18.5, lon: 109.5, category: 'fruit', prod: '热带果520万t', cons: '冬季鲜果', tier: 3 },
  { name: '大连大樱桃/烟台樱桃', icon: '🍒', lat: 39.0, lon: 121.6, category: 'fruit', prod: '产65万t', cons: '高端鲜食', tier: 3 },
  { name: '宁夏中宁枸杞', icon: '🫐', lat: 37.5, lon: 105.7, category: 'fruit', prod: '干果30万t', cons: '药食同源', tier: 3 },

  // Fisheries
  { name: '舟山渔场(带鱼/大黄鱼)', icon: '🐟', lat: 30.0, lon: 122.4, category: 'fishery', prod: '全国6800万t', cons: '消6500万t', tier: 1 },
  { name: '渤海湾小黄鱼/皮皮虾', icon: '🐟', lat: 38.6, lon: 119.5, category: 'fishery', prod: '小黄鱼/梭子蟹', cons: '北方沿海名产', tier: 2 },
  { name: '湖北潜江小龙虾', icon: '🦞', lat: 30.4, lon: 112.9, category: 'fishery', prod: '全国316万t', cons: '核心小龙虾之乡', tier: 1 },
  { name: '江苏盱眙小龙虾', icon: '🦞', lat: 33.0, lon: 118.5, category: 'fishery', prod: '洪泽湖清水虾', cons: '华东消费主力', tier: 2 },
  { name: '福建宁德大黄鱼/连江鲍鱼', icon: '🦪', lat: 26.4, lon: 119.8, category: 'fishery', prod: '鲍鱼占全国1/3', cons: '大黄鱼占80%+', tier: 2 },
  { name: '广东湛江对虾/金鲳鱼', icon: '🦐', lat: 21.2, lon: 110.4, category: 'fishery', prod: '对虾130万t', cons: '中国对虾之都', tier: 2 },
  { name: '山东乳山生蚝/威海牡蛎', icon: '🦪', lat: 36.9, lon: 121.5, category: 'fishery', prod: '生蚝产50万t+', cons: '中国牡蛎之乡', tier: 2 },
  { name: '辽宁獐子岛扇贝/丹东黄蚬子', icon: '🐚', lat: 39.1, lon: 122.9, category: 'fishery', prod: '北黄海冷水贝类', cons: '虾夷扇贝/黄蚬', tier: 2 },
  { name: '广西钦州/北海大蚝', icon: '🦪', lat: 21.5, lon: 109.1, category: 'fishery', prod: '大蚝产30万t', cons: '华南生蚝主力', tier: 3 },
  { name: '大连/威海海参/鲍鱼', icon: '🦪', lat: 38.2, lon: 122.0, category: 'fishery', prod: '辽参/鲁参28万t', cons: '冷水海珍品', tier: 2 },
  { name: '阳澄湖大闸蟹', icon: '🦀', lat: 31.4, lon: 120.8, category: 'fishery', prod: '河蟹88万t', cons: '秋季鲜食', tier: 3 },

  // ---------- B. Global Crops (Region & Cultivar Specific) ----------
  { name: '美国爱荷华玉米/大豆带', icon: '🌽', lat: 41.8, lon: -93.5, category: 'crop', prod: '玉米3.89亿t', cons: '消3.15亿t', tier: 1 },
  { name: '美国堪萨斯硬红冬小麦', icon: '🌾', lat: 38.5, lon: -98.5, category: 'crop', prod: '产4900万t', cons: '出口2200万t', tier: 2 },
  { name: '美国加州扁桃仁/核桃', icon: '🌰', lat: 36.8, lon: -120.0, category: 'crop', prod: '扁桃130万t', cons: '占全球80%', tier: 2 },
  { name: '加拿大萨省春小麦/油菜', icon: '🌾', lat: 51.5, lon: -106.0, category: 'crop', prod: '小麦3200万t', cons: '油菜1850万t', tier: 2 },
  { name: '巴西马托格罗索大豆', icon: '🫘', lat: -13.0, lon: -55.5, category: 'crop', prod: '产1.55亿t', cons: '出口1.0亿t', tier: 1 },
  { name: '巴西米纳斯阿拉比卡咖啡', icon: '☕', lat: -20.5, lon: -45.5, category: 'crop', prod: '产390万t', cons: '消135万t', tier: 1 },
  { name: '巴西圣保罗甘蔗/蔗糖', icon: '🎋', lat: -22.0, lon: -48.5, category: 'crop', prod: '产7.4亿t', cons: '糖出口第一', tier: 3 },
  { name: '阿根廷潘帕斯大豆/玉米', icon: '🌽', lat: -33.5, lon: -61.5, category: 'crop', prod: '产1.05亿t', cons: '豆粕出口第一', tier: 2 },
  { name: '哥伦比亚阿拉比卡咖啡', icon: '☕', lat: 5.0, lon: -75.5, category: 'crop', prod: '产72万t', cons: '出口85%', tier: 2 },
  { name: '秘鲁安第斯马铃薯/藜麦', icon: '🥔', lat: -13.5, lon: -72.0, category: 'crop', prod: '产600万t', cons: '3000+品种', tier: 3 },
  { name: '印度旁遮普巴斯马蒂香米', icon: '🌾', lat: 30.8, lon: 75.5, category: 'crop', prod: '稻麦2.5亿t', cons: '大米出口第一', tier: 1 },
  { name: '印度阿萨姆/大吉岭红茶', icon: '🍵', lat: 26.8, lon: 93.0, category: 'crop', prod: '产136万t', cons: '消115万t', tier: 3 },
  { name: '斯里兰卡锡兰红茶', icon: '🍵', lat: 7.0, lon: 80.7, category: 'crop', prod: '产26万t', cons: '出口90%', tier: 3 },
  { name: '泰国东北茉莉香米', icon: '🌾', lat: 15.5, lon: 103.5, category: 'crop', prod: '产3200万t', cons: '出口850万t', tier: 1 },
  { name: '越南湄公河大米/罗布斯塔咖啡', icon: '☕', lat: 12.5, lon: 107.8, category: 'crop', prod: '咖啡180万t', cons: '罗豆全球第一', tier: 1 },
  { name: '印尼苏门答腊油棕/橡胶', icon: '🌴', lat: 0.5, lon: 101.5, category: 'crop', prod: '棕榈油4700万t', cons: '占全球58%', tier: 1 },
  { name: '马来西亚沙巴油棕', icon: '🌴', lat: 4.5, lon: 117.5, category: 'crop', prod: '棕榈油1900万t', cons: '出口1500万t', tier: 2 },
  { name: '俄罗斯克拉斯诺达尔冬小麦', icon: '🌾', lat: 46.5, lon: 40.5, category: 'crop', prod: '产9200万t', cons: '小麦出口第一', tier: 1 },
  { name: '乌克兰第聂伯葵花籽/小麦', icon: '🌻', lat: 49.0, lon: 31.5, category: 'crop', prod: '葵花籽1400万t', cons: '葵油出口第一', tier: 2 },
  { name: '法国博斯平原软质小麦', icon: '🌾', lat: 48.3, lon: 1.8, category: 'crop', prod: '产3500万t', cons: '消1900万t', tier: 2 },
  { name: '荷兰温室番茄/郁金香', icon: '🍅', lat: 52.0, lon: 4.3, category: 'crop', prod: '农业出口第二', cons: '高效设施农业', tier: 3 },
  { name: '西非科特迪瓦/加纳可可', icon: '🍫', lat: 6.8, lon: -4.5, category: 'crop', prod: '产300万t', cons: '占全球60%+', tier: 1 },
  { name: '埃塞俄比亚耶加雪菲咖啡', icon: '☕', lat: 6.2, lon: 38.2, category: 'crop', prod: '产50万t', cons: '阿拉比卡起源', tier: 2 },
  { name: '肯尼亚高地红茶/玫瑰', icon: '🍵', lat: -0.5, lon: 36.5, category: 'crop', prod: '红茶57万t', cons: '红茶出口第一', tier: 3 },
  { name: '澳大利亚西澳小麦/大麦', icon: '🌾', lat: -32.0, lon: 118.0, category: 'crop', prod: '小麦2600万t', cons: '出口70%', tier: 2 },

  // ---------- C. Global Iconic Fruits (Region & Cultivar Specific) ----------
  { name: '日本青森苹果/静冈蜜瓜', icon: '🍎', lat: 40.6, lon: 140.5, category: 'fruit', prod: '苹果70万t', cons: '精品水果标杆', tier: 2 },
  { name: '韩国济州柑橘', icon: '🍊', lat: 33.4, lon: 126.5, category: 'fruit', prod: '产60万t', cons: '本国消费为主', tier: 3 },
  { name: '泰国尖竹汶金枕榴莲/山竹', icon: '🥭', lat: 12.6, lon: 102.1, category: 'fruit', prod: '榴莲140万t', cons: '出口90万t', tier: 1 },
  { name: '马来彭亨猫山王榴莲', icon: '🥭', lat: 3.8, lon: 102.0, category: 'fruit', prod: '产45万t', cons: '高端冷冻出口', tier: 2 },
  { name: '越南平顺红心火龙果', icon: '🐉', lat: 11.0, lon: 108.1, category: 'fruit', prod: '产130万t', cons: '全球最大出口', tier: 3 },
  { name: '菲律宾棉兰老香蕉/菠萝', icon: '🍌', lat: 7.5, lon: 125.5, category: 'fruit', prod: '香蕉900万t', cons: '菠萝290万t', tier: 2 },
  { name: '印度阿方索芒果/香蕉', icon: '🥭', lat: 17.5, lon: 75.5, category: 'fruit', prod: '芒果2600万t', cons: '香蕉3500万t', tier: 1 },
  { name: '厄瓜多尔卡文迪许香蕉', icon: '🍌', lat: -2.0, lon: -79.8, category: 'fruit', prod: '产680万t', cons: '全球出口第一', tier: 1 },
  { name: '哥斯达黎加金菠萝', icon: '🍍', lat: 10.2, lon: -84.2, category: 'fruit', prod: '产310万t', cons: '菠萝出口第一', tier: 2 },
  { name: '墨西哥米却肯哈斯牛油果', icon: '🥑', lat: 19.4, lon: -101.8, category: 'fruit', prod: '产260万t', cons: '占全球出口45%', tier: 1 },
  { name: '智利中央谷地车厘子/蓝莓', icon: '🍒', lat: -34.5, lon: -71.0, category: 'fruit', prod: '车厘子50万t', cons: '90%出口中国', tier: 1 },
  { name: '秘鲁伊卡无籽红提/蓝莓', icon: '🫐', lat: -14.1, lon: -75.7, category: 'fruit', prod: '蓝莓32万t', cons: '蓝莓出口第一', tier: 2 },
  { name: '新西兰丰盛湾佳沛奇异果', icon: '🥝', lat: -37.8, lon: 176.2, category: 'fruit', prod: '产62万t', cons: '出口92%', tier: 1 },
  { name: '巴西圣保罗瓦伦西亚甜橙', icon: '🍊', lat: -22.5, lon: -47.5, category: 'fruit', prod: '产1700万t', cons: '橙汁占全球70%', tier: 2 },
  { name: '美国华盛顿蛇果/嘎啦苹果', icon: '🍎', lat: 46.8, lon: -120.5, category: 'fruit', prod: '产500万t', cons: '消380万t', tier: 2 },
  { name: '法国波尔多酿酒葡萄', icon: '🍷', lat: 44.8, lon: -0.6, category: 'fruit', prod: '葡萄600万t', cons: '高端葡萄酒', tier: 2 },
  { name: '西班牙瓦伦西亚柑橘/橄榄', icon: '🫒', lat: 39.5, lon: -0.5, category: 'fruit', prod: '橄榄油全球第一', cons: '柑橘650万t', tier: 1 },
  { name: '意大利西西里血橙/葡萄', icon: '🍇', lat: 37.6, lon: 14.2, category: 'fruit', prod: '葡萄820万t', cons: '消550万t', tier: 2 },
  { name: '土耳其马拉蒂亚杏干/榛子', icon: '🌰', lat: 38.4, lon: 38.3, category: 'fruit', prod: '榛子占全球65%', cons: '杏干出口第一', tier: 3 },
  { name: '伊朗克尔曼开心果/石榴', icon: '🌰', lat: 30.3, lon: 57.1, category: 'fruit', prod: '开心果30万t', cons: '全球核心出口', tier: 3 },
  { name: '埃及/沙特麦地那椰枣', icon: '🌴', lat: 25.0, lon: 39.5, category: 'fruit', prod: '产340万t', cons: '消260万t', tier: 2 },
  { name: '南非西开普柑橘/鲜食葡萄', icon: '🍊', lat: -33.2, lon: 19.5, category: 'fruit', prod: '柑橘360万t', cons: '南半球出口第一', tier: 2 },

  // ---------- D. Global Major Fisheries & Seafood ----------
  { name: '秘鲁寒流鳀鱼渔场', icon: '🐟', lat: -11.5, lon: -78.5, category: 'fishery', prod: '产580万t', cons: '鱼粉出口第一', tier: 1 },
  { name: '日本北海道秋刀鱼/金枪鱼', icon: '🐟', lat: 42.8, lon: 147.2, category: 'fishery', prod: '产850万t', cons: '消720万t', tier: 1 },
  { name: '挪威峡湾大西洋三文鱼', icon: '🐟', lat: 64.5, lon: 8.0, category: 'fishery', prod: '产400万t', cons: '三文鱼全球第一', tier: 1 },
  { name: '冰岛北大西洋真鳕鱼', icon: '🐟', lat: 63.5, lon: -23.0, category: 'fishery', prod: '产140万t', cons: '出口95%', tier: 2 },
  { name: '加拿大纽芬兰鳕鱼/雪蟹', icon: '🦀', lat: 47.0, lon: -51.0, category: 'fishery', prod: '产95万t', cons: '出口欧美亚', tier: 2 },
  { name: '阿拉斯加狭鳕/红鲑/帝王蟹', icon: '🦀', lat: 57.0, lon: -158.0, category: 'fishery', prod: '产260万t', cons: '出口为主', tier: 1 },
  { name: '智利巴塔哥尼亚三文鱼', icon: '🐟', lat: -43.0, lon: -74.0, category: 'fishery', prod: '产110万t', cons: '全球第二出口', tier: 1 },
  { name: '厄瓜多尔南美白对虾', icon: '🦐', lat: -2.8, lon: -81.2, category: 'fishery', prod: '产140万t', cons: '对虾出口全球第一', tier: 1 },
  { name: '越南湄公河巴沙鱼/黑虎虾', icon: '🐟', lat: 9.8, lon: 106.8, category: 'fishery', prod: '产900万t', cons: '巴沙鱼占全球90%', tier: 2 },
  { name: '印尼苏拉威西黄鳍金枪鱼', icon: '🐟', lat: -4.5, lon: 123.0, category: 'fishery', prod: '产2100万t', cons: '消1500万t', tier: 1 },
  { name: '印度孟加拉湾白对虾', icon: '🦐', lat: 16.5, lon: 84.0, category: 'fishery', prod: '产1700万t', cons: '消1450万t', tier: 2 },
  { name: '西非毛里塔尼亚章鱼/沙丁鱼', icon: '🐙', lat: 21.0, lon: -18.0, category: 'fishery', prod: '产280万t', cons: '出口欧洲日本', tier: 2 },
  { name: '澳洲西澳大龙虾(澳龙)', icon: '🦞', lat: -31.5, lon: 114.5, category: 'fishery', prod: '西澳红岩龙虾', cons: '高端活鲜出口', tier: 1 },
  { name: '澳洲塔斯马尼亚岩龙虾/鲍鱼', icon: '🦞', lat: -42.5, lon: 147.8, category: 'fishery', prod: '黑边鲍/南澳龙虾', cons: '顶级活鲜出口', tier: 2 },
  { name: '北美缅因湾波士顿龙虾', icon: '🦞', lat: 43.6, lon: -68.5, category: 'fishery', prod: '产16万t', cons: '全球鳌虾主力', tier: 1 },
  { name: '法罗群岛冰海三文鱼', icon: '🐟', lat: 62.0, lon: -6.8, category: 'fishery', prod: '产10万t', cons: '顶级刺身三文鱼', tier: 1 },
  { name: '中西太平洋金枪鱼渔场', icon: '🐟', lat: 10.0, lon: 156.0, category: 'fishery', prod: '产280万t', cons: '占全球金枪鱼55%', tier: 1 },
  { name: '地中海蓝鳍金枪鱼产区', icon: '🐟', lat: 36.2, lon: 14.5, category: 'fishery', prod: '顶级大西洋蓝鳍', cons: '主供日欧高端', tier: 2 },
  // King Crabs, Shellfish & Global Shrimp Fisheries
  { name: '俄罗斯堪察加/远东帝王蟹', icon: '🦀', lat: 55.5, lon: 158.0, category: 'fishery', prod: '红帝王蟹全球第一', cons: '主供中韩日美', tier: 1 },
  { name: '挪威/俄巴伦支海帝王蟹', icon: '🦀', lat: 70.5, lon: 31.5, category: 'fishery', prod: '北极冷水帝王蟹', cons: '高端活鲜出口', tier: 2 },
  { name: '智利火地岛南美帝王蟹', icon: '🦀', lat: -53.8, lon: -70.5, category: 'fishery', prod: '麦哲伦冷水帝王蟹', cons: '冷冻熟蟹出口', tier: 2 },
  { name: '阿根廷巴塔哥尼亚野生红虾', icon: '🦐', lat: -44.5, lon: -64.5, category: 'fishery', prod: '年捕捞20万t+', cons: '深海野生大红虾', tier: 1 },
  { name: '格陵兰/北大西洋北极甜虾', icon: '🦐', lat: 64.5, lon: -53.5, category: 'fishery', prod: '冷水北极甜虾主力', cons: '全球即食甜虾', tier: 1 },
  { name: '鄂霍次克海/北海道牡丹虾', icon: '🦐', lat: 46.5, lon: 144.5, category: 'fishery', prod: '顶级冷水刺身虾', cons: '日韩中高端餐饮', tier: 2 },
  { name: '泰国湾黑虎虾(斑节对虾)', icon: '🦐', lat: 10.5, lon: 101.0, category: 'fishery', prod: '斑节对虾/白虾', cons: '东南亚出口核心', tier: 2 },
  { name: '墨西哥湾野生海捕对虾', icon: '🦐', lat: 26.8, lon: -92.5, category: 'fishery', prod: '褐虾/白虾12万t', cons: '北美消费主力', tier: 2 },
  { name: '南极半岛南极磷虾渔场', icon: '🦐', lat: -62.5, lon: -58.0, category: 'fishery', prod: '地球最大虾类资源', cons: '磷虾油/蛋白', tier: 1 },
  { name: '法国布列塔尼/吉拉多生蚝', icon: '🦪', lat: 48.2, lon: -3.2, category: 'fishery', prod: '欧洲顶级牡蛎13万t', cons: '全球高端生蚝', tier: 2 },
  { name: '西班牙加利西亚青口贝/贻贝', icon: '🐚', lat: 42.5, lon: -9.0, category: 'fishery', prod: '产25万t欧洲第一', cons: '贻贝/蛏子/蛤蜊', tier: 2 },
  { name: '日本北海道扇贝/广岛牡蛎', icon: '🐚', lat: 43.8, lon: 144.2, category: 'fishery', prod: '扇贝产50万t', cons: '出口全球', tier: 2 },
  { name: '新西兰绿唇贻贝/布拉夫生蚝', icon: '🐚', lat: -41.2, lon: 173.8, category: 'fishery', prod: '南半球青口贝标杆', cons: '90%出口全球', tier: 2 },
  { name: '加拿大BC省野生象拔蚌', icon: '🐚', lat: 49.5, lon: -126.0, category: 'fishery', prod: '太平洋象拔蚌核心', cons: '高端活鲜出口', tier: 2 },
  { name: '加拿大新斯科舍北极贝/扇贝', icon: '🐚', lat: 44.5, lon: -62.5, category: 'fishery', prod: '北大西洋北极贝', cons: '刺身贝类主力', tier: 2 },

  // ---------- E. Tea, Coffee, Fine Wines, Champagne, Chinese Baijiu & Specialty Fruits ----------
  // China Famous Teas & Baijiu Spirits
  { name: '杭州西湖龙井绿茶', icon: '🍵', lat: 30.22, lon: 120.12, category: 'crop', prod: '名优绿茶标杆', cons: '全国高端茶', tier: 2 },
  { name: '安徽黄山毛峰/祁门红茶', icon: '🍵', lat: 29.85, lon: 117.72, category: 'crop', prod: '世界三大高香红茶', cons: '出口欧美', tier: 3 },
  { name: '贵州仁怀茅台酱香白酒', icon: '🍶', lat: 27.85, lon: 106.37, category: 'crop', prod: '酱香白酒核心区', cons: '赤水河流域', tier: 1 },
  { name: '四川宜宾/泸州浓香白酒', icon: '🍶', lat: 28.76, lon: 104.64, category: 'crop', prod: '五粮液/国窖浓香', cons: '全国产量第一', tier: 1 },
  { name: '山西杏花村清香白酒', icon: '🍶', lat: 37.36, lon: 111.91, category: 'crop', prod: '汾酒清香核心区', cons: '北方名酒', tier: 2 },
  { name: '江苏宿迁/亳州绵柔白酒', icon: '🍶', lat: 33.96, lon: 118.27, category: 'crop', prod: '洋河/古井名酒带', cons: '黄淮名酒产区', tier: 3 },
  { name: '宁夏贺兰山东麓葡萄酒', icon: '🍷', lat: 38.58, lon: 105.98, category: 'crop', prod: '中国精品葡萄酒', cons: '赤霞珠/马瑟兰', tier: 2 },
  { name: '云南临沧/保山夏威夷果', icon: '🌰', lat: 23.88, lon: 100.09, category: 'fruit', prod: '种植面积世界第一', cons: '国产坚果主力', tier: 2 },
  { name: '云南普洱小粒阿拉比卡咖啡', icon: '☕', lat: 22.78, lon: 100.97, category: 'crop', prod: '产14万t', cons: '占中国98%+', tier: 2 },

  // China Additional Iconic Fruits
  { name: '广东徐闻菠萝(菠萝的海)', icon: '🍍', lat: 20.33, lon: 110.18, category: 'fruit', prod: '产70万t', cons: '占全国1/3', tier: 2 },
  { name: '辽宁丹东九九草莓', icon: '🍓', lat: 40.00, lon: 124.35, category: 'fruit', prod: '产30万t', cons: '冬季草莓顶流', tier: 3 },
  { name: '浙江仙居杨梅/阳山水蜜桃', icon: '🍑', lat: 28.85, lon: 120.73, category: 'fruit', prod: '江南时令鲜果', cons: '高端冷链直达', tier: 3 },
  { name: '福建平和琯溪蜜柚', icon: '🍊', lat: 24.36, lon: 117.31, category: 'fruit', prod: '产130万t', cons: '出口欧洲东南', tier: 3 },
  { name: '陕西临潼/云南会理石榴', icon: '🍎', lat: 26.66, lon: 102.25, category: 'fruit', prod: '软籽石榴主力', cons: '全国鲜食', tier: 3 },
  { name: '新疆若羌灰枣/无花果', icon: '🌴', lat: 39.02, lon: 88.17, category: 'fruit', prod: '红枣产700万t', cons: '全国干果主力', tier: 3 },
  { name: '广西钦州百香果/香蕉', icon: '🍌', lat: 21.98, lon: 108.65, category: 'fruit', prod: '香蕉产1200万t', cons: '茶饮原料核心', tier: 3 },

  // World Famous Tea, Coffee, Macadamia, Pineapple, Banana, Cherry & Fruits
  { name: '日本宇治/静冈抹茶绿茶', icon: '🍵', lat: 34.89, lon: 135.80, category: 'crop', prod: '产7.5万t', cons: '抹茶全球风靡', tier: 2 },
  { name: '牙买加蓝山咖啡', icon: '☕', lat: 18.08, lon: -76.58, category: 'crop', prod: '顶级精品咖啡', cons: '80%出口日本', tier: 3 },
  { name: '巴拿马波奎特瑰夏咖啡', icon: '☕', lat: 8.78, lon: -82.43, category: 'crop', prod: '瑰夏咖啡标杆', cons: '全球拍卖顶级', tier: 3 },
  { name: '夏威夷科纳咖啡/夏威夷果', icon: '🌰', lat: 19.64, lon: -155.99, category: 'fruit', prod: '夏威夷果发源名产', cons: '科纳精品咖啡', tier: 1 },
  { name: '澳洲昆士兰夏威夷果', icon: '🌰', lat: -25.00, lon: 152.35, category: 'fruit', prod: '产5.5万t', cons: '原产地/全球前列', tier: 2 },
  { name: '南非普马兰加夏威夷果', icon: '🌰', lat: -25.47, lon: 30.97, category: 'fruit', prod: '产7.8万t', cons: '全球产量第一', tier: 1 },
  { name: '美国华盛顿/俄勒冈车厘子', icon: '🍒', lat: 46.60, lon: -120.51, category: 'fruit', prod: '北半球最大甜樱桃', cons: '夏季出口全球', tier: 2 },
  { name: '土耳其伊兹密尔甜樱桃/无花果', icon: '🍒', lat: 38.42, lon: 27.14, category: 'fruit', prod: '樱桃70万t全球第一', cons: '无花果全球第一', tier: 1 },
  { name: '乌兹别克斯坦甜瓜/车厘子', icon: '🍈', lat: 41.30, lon: 69.24, category: 'fruit', prod: '中亚哈密瓜/甜瓜', cons: '出口俄中欧', tier: 2 },
  { name: '波兰华沙苹果/蓝莓', icon: '🍎', lat: 51.85, lon: 20.85, category: 'fruit', prod: '欧洲苹果第一420万t', cons: '出口欧洲全球', tier: 2 },
  { name: '西班牙韦尔瓦草莓/蓝莓', icon: '🍓', lat: 37.26, lon: -6.94, category: 'fruit', prod: '欧洲冬季草莓篮', cons: '出口英德法', tier: 3 },
  { name: '哥伦比亚/危地马拉香蕉', icon: '🍌', lat: 14.63, lon: -90.51, category: 'fruit', prod: '中南美香蕉带650万t', cons: '主供北美欧洲', tier: 2 },

  // World Famous Champagne, Wine & Spirits Regions
  { name: '法国香槟区(兰斯/埃佩尔奈)', icon: '🥂', lat: 49.25, lon: 4.03, category: 'crop', prod: '年产3亿瓶香槟', cons: '全球起泡酒之王', tier: 1 },
  { name: '法国勃艮第/干邑名酒区', icon: '🍷', lat: 47.05, lon: 4.84, category: 'crop', prod: '黑皮诺/干邑白兰地', cons: '顶级佳酿出口', tier: 2 },
  { name: '意大利托斯卡纳/皮埃蒙特酒区', icon: '🍷', lat: 43.46, lon: 11.33, category: 'crop', prod: '全球第一葡萄酒产国', cons: '年产48亿升', tier: 1 },
  { name: '西班牙里奥哈葡萄酒区', icon: '🍷', lat: 42.46, lon: -2.45, category: 'crop', prod: '全球葡萄园面积第一', cons: '年产35亿升', tier: 2 },
  { name: '美国加州纳帕谷葡萄酒', icon: '🍷', lat: 38.50, lon: -122.47, category: 'crop', prod: '新世界顶级赤霞珠', cons: '北美消费主力', tier: 1 },
  { name: '澳洲巴罗萨谷西拉葡萄酒', icon: '🍷', lat: -34.53, lon: 138.95, category: 'crop', prod: '奔富/西拉核心区', cons: '出口欧美亚', tier: 2 },
  { name: '智利迈坡谷葡萄酒', icon: '🍷', lat: -33.65, lon: -70.65, category: 'crop', prod: '佳美娜/赤霞珠', cons: '全球高性价比出口', tier: 2 },
  { name: '阿根廷门多萨马尔贝克酒区', icon: '🍷', lat: -32.89, lon: -68.83, category: 'crop', prod: '南美第一葡萄酒区', cons: '马尔贝克标杆', tier: 2 },
  { name: '苏格兰斯佩塞威士忌产区', icon: '🥃', lat: 57.47, lon: -3.22, category: 'crop', prod: '全球威士忌核心', cons: '出口180+国家', tier: 1 },
  { name: '墨西哥哈利斯科龙舌兰酒', icon: '🥃', lat: 20.88, lon: -103.83, category: 'crop', prod: 'Tequila法定产区', cons: '80%出口北美', tier: 2 }
];
