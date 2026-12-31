// Fast, memoized 20-language localization engine for all on-globe 2D Canvas labels & Earth Probe readouts.
// Covers:
//  - zh-CN (original, zero-overhead passthrough)
//  - zh-TW (full Simplified -> Traditional Chinese conversion across all 35 layers)
//  - en, de, fr, es, ja, ko, ar, ru, it, sv, pt, vi, pl, hi, tr, id, nl, th

import { ECOLOGY_TRANSPORT_EN } from './l10nEcology';
import { HUMANITY_EN } from './l10nHumanity';
import { THEMATIC_EN } from './l10nThematic';

type LangRecord = Partial<Record<string, string>> & { en: string };

const ALL_EN: Record<string, string> = {
  ...THEMATIC_EN,
  ...HUMANITY_EN,
  ...ECOLOGY_TRANSPORT_EN
};

// Comprehensive Simplified -> Traditional Chinese character map for zh-TW
const SC_CHARS =
  '万与专东丝两严丧个丰临为丽举义乌乐乔习乡书买乱争于亏亚产亩亲亿仅从仑仓仪们价众优会伞伟传伤伦伪伯伴伸似体余佣佩侠侣侦侧侨侪依侠侣保信修俱仓个倍倒候借值倾假伟偏做停健偶偷储傲傻像儿允元充兄先光克免兑党兰关兴养兽内冈册再军农冠冬冰冲决况冷准凌减凑几凡凤凭凯击函凿划刘则刚创删别利刮到制刷刺刻剂前剑剧劝办务动励劲劳势勤匀包化北汇区医华协单卖卫印却卷厂厅历压厌厕厘厚原去县参又双发变叙叠叶号司叹吃合吉吊同后向吓吕吗君吝吞否吧含听启吴员呜咏呢周味命和品哄哈响哑哥哦哨哩哪哭哲唤售唯唱商啊啡啤啥啦啪喀喂善喇喊喔喜喝喷喻嗅嘛嘴嘻器噪严四回因团园围固国图圆圈圣在场坏坐坑块坚坛坝坡坦坪垒垦垫垮埃埋城域培基堂堆堕堡堤堪塔涂塞填境墓墙增墨壁压坏垄壮声处备复夏夕外多夜够大天太夫央失头夸夹夺奇奈奉奋奖奥女奴奶奸她好如妇妈妖妙妥妨妹妻姆始姐姑姓委姿威娃娘娱娶婆婚婴婶媒嫁嫌嫩子孔孕字存孙季孤学孩宁它宅宇守安宋完宏宗官宙定宛宜宝实宠审客宣室宪宫害宴家容宽宾宿寂寄密富寒察寡寝实宁对寻导寿将尊小少尔尘尚尝尤就尺尼尽尾局层居屈屋展属山岁岛岩岭岳岸峡峰峻崇崎崖崩崭嵌川州巡巢工左巧巨差己已巴巷币师希帐帕帝带席帮常帽幅幕干平年并幸幻幼广庄庆床序库应底店庙府庞废度座庭康庸廉廊廓延建开异弃弄弊式引弘弟张弥弦弯弱弹强归当录形彩影役彼往征径待很律徐徒得徘御微德心必忆忌忍志忘忙忠忧快念忽态怎怒怕思怠急性能恐恒恩恭息恳恶恼悄悉悔悟悠患悦悬悯情惊惜惠惧惨惩惫惭惯想惹愁愈愉意愚感慈态慕慢慧慰慷憋懂懒怀悬成我戒战戏户房所扁扇手才扎扑扒打扔托扛扣执扩扫扬扭扮扯扰扳扶批找承技抄把抑抓投抖抗折抚抛抢护报披抬抱抵抹押抽拆拉拍拒拔拖招拜拟拥拦拧拨择括拳拼拾拿持指按挑挖挡挣挤挥挪振挺挽捂捆捉捕损换捣捧据捷授掉掌排探接控推掩措描提插扬换握援搅搜搭搬搏摄摆摇摊摔摘摧摩摸撑撒撕撞撤播抚播支收改攻放政故效敌敏救教败敢散敬数敲整敷文斑斗料斜斤斥断斯新方施旁旅旋族旗无既日旦旧旨早旬旱时旺昂昆昌明昏易昔星映春昨昭是昼显晋晒晓晕晚晨普景晴晶智暂暑暖暗暮暴曲更书曹曼曾替最月有朋服朗望朝期木未末本术朱朴机朽杀杂权杆杉李材村杖杜束条来杨杭杯杰松板极构析枕林果枝枢枪枫枯架柏某染柔柜查柬柯柱柳柴标栈栋栏树栖栗校株样核根格栽桂桃框案桌桐桑档桥桩梁梅梯械梵检棉棋棍棒棕棚森棱棵棺椅植椒椰椭楼概榜榨榴槽模横樱橡檀次欢欣欧欲欺款歇歌止正此步武歧岁历归死殊残段杀毁母每毒比毕毛毫氏民气氢氧氮氯水永汁求汉汗汛汝江池污汤汪汽沃沈沉沙沟没沧沪沫沮河沸油治沼沾沿泄泉泊法泛泡波泣泥注泪泰泳泽洋洗洛洞津洪洲活洽派流浅测济浑浓浙浦浩浪浮浴海浸涂消涉涌润涧涨涩涯液涵淋淑淘淡淤净凌沦深混淹添清渊渐渔渗渠渡渣温港渴游渺湖湘湾湿溃溅湾源溜溪溶溺满滤滥滨滩滴漂漆漏演漠漫漱涨渐浆泼洁浇浊测济浑浓泽澳激濒瀑灌火灭灯灰灵灶灼灾灿炉炎炒炕炫炭炮炸点炼烂烈烤烦烧热焦焰然煎煤照煮熊熟燃燕爆爪爬爱爵父爷爸爽片版牌牙牛牧物牲牵特牺犀犬犯状犹狂狐狗狠独狭狮狱狼猎猛猜猪猫献猴玄率玉王玛玩环现玻珊珍珠班球理琉琴瑞瑟瑰瑶璃瓜瓦瓶瓷甘甚甜生产用田由甲申电男甸画畅界畏畔留畜略番疆疏疑疗疫疯疲疹疼疾症痕痛痴痹瘟瘦登白百皂的皆皇皮盈益监盒盖盘盛盟目盲直相盾省眉看真眠眼着睁睡督睛瞎瞒瞧矛矢知短石矿码砂砌砍研砖砚破砸硅硕硝硫硬确硼碎碗碟碧碰碳磁磨磷礁示礼社祖祝神祥票祭禁祸福禅禽禾秀私秋种科秒秘租秤秦秩积称移稀程稍税稳稿稻稼穆穴究穷空穿突窃窄窗窝窟窥立竖站竞章童端竹笑笔笛符笨第笼等筋筑策答筹签简算管箭箱篇篓篮篱簿籍米类粉粒粗粘粮粹精糊糕糖糟糠系素索紧紫累繁纠红纤约级纪纬纯纱纲纳纵纷纸纹纺纽线练组绅细织终绊绍经绑绒结绕绘给绚络绝统丝绢继绩绪续绳维绵综绿缀缅缆缎缓编缘缝缠缩缴网罗罚罢罪置署羊美羞群羹羽翁翅翔翘翠翻翼耀老考者耐耕耗耳耸耻耽职联聘聚聪肃肉肋肌肖肚肝肠股肢肤肥肩肯育肺肾肿胀胁胃胆背胎胖脉脊脏脑脓脚脱脸腊腐腰腹腾腿膏臂自主臭至致舌舍舒舞舟航舰舱般船艇良色艺艾节芒芦花芬芳苍苏苑苔苗若苦英苹茂范茄茅茎茧茶草荒荣药荷莉莎莫莱莲获菜菠菩菱菲萍萌萎落叶著葛葡葱葵蒂蒙蒜蒸蓄蓉蓬莲蔬藏藤虎虑虫虹虽虾蚁蚂蚊蚕蛇蛋蛙蛮蜂蜗蜜蜡融螺蟹血行街衡衣表袋袍袖袜裂装裕裙补衬衫裤西要覆见观规视览觉角解触言誉警计认讨让训议讯记讲讳许论设访证评识诉词译试诗诚话诞询该详语误说请诸诺读课谁调谅谈谊谋谓谜谢谨谱谷豆象豪貌贝贞负贡财责贤败账货质贩贪贫购贮贯贰贱贴贵贷贸费贺贼贾贿赂资赋赌赏赐赔赖赚赛赞赠赢赤赫走赴赶起趁超越趣趋足跃跌跑距跟跨跪路跳踏踩踪踢踩身躯躲车轨轩转轮软轰轻载较辅辆辈辉辑输辞辩农边辽达迁过迈迎运近返还这进远违连迟追退送适逃选逊透逐递途逗通逛逝速造逢连逮进逸遇遍道遗遥遭遮遵避邀邦邪那邮邻郎郑部郭都鄂乡鄙配酒酸酿醉醒采释里重野量金针钓钟钢钠钦钧钩钮钱钳钻铁铃铅铜铝铭铬铲银铸铺链销锁锄锅锋错锡锣锤锦键锯锰镀锻镇镜镰长门闪闭问闯闲间闷闸闹闻闽阀阁阅阉阎防阻阿附降限院阵除险陪陵陶陷陆阳阴阵阶阻际陈陌降限陕陛陡院除陨险随隐隔障隶难雀雄雅集雇雌雕雨雪雷零雾雹需震霉霍露霸青静非靠面革鞋鞍鞘韦韧韩音韵页顶项顺须顽顾顿颁颂预颅领颇颈频颗题额颜风飘飞食饥饭饮饰饱饲饵饶饺饼饿馁馆首香马驱驳驴驶驻驼驾骂骄骆骇验骏骑骗骚骤骨高鬼魂魅魔鱼鲁鲜鲤鲨鲸鳄鸟鸡鸣鸭鸿鹅鹊鹤鹰鹿麦麻黄黎黑默鼓鼠鼻齐齿龄龙龟';
const TC_CHARS =
  '萬與專東絲兩嚴喪個豐臨為麗舉義烏樂喬習鄉書買亂爭於虧亞產畝親億僅從侖倉儀們價眾優會傘偉傳傷倫偽伯伴伸似體餘傭佩俠侶偵側僑儕依俠侶保信修俱倉個倍倒候借值傾假偉偏做停健偶偷儲傲傻像兒允元充兄先光克免兌黨蘭關興養獸內岡冊再軍農冠冬冰沖決況冷準凌減湊幾凡鳳憑凱擊函鑿劃劉則剛創刪別利刮到制刷刺刻劑前劍劇勸辦務動勵勁勞勢勤勻包化北匯區醫華協單賣衛印卻卷廠廳歷壓厭廁厘厚原去縣參又雙發變敘疊葉號司嘆吃合吉吊同後向嚇呂嗎君吝吞否吧含聽啟吳員嗚詠呢周味命和品哄哈響啞哥哦哨哩哪哭哲喚售唯唱商啊啡啤啥啦啪喀喂善喇喊喔喜喝噴喻嗅嘛嘴嘻器噪嚴四回因團園圍固國圖圓圈聖在場壞坐坑塊堅壇壩坡坦坪壘墾墊垮埃埋城域培基堂堆墮堡堤堪塔塗塞填境墓牆增墨壁壓壞壟壯聲處備復夏夕外多夜夠大天太夫央失頭誇夾奪奇奈奉奮獎奧女奴奶奸她好如婦媽妖妙妥妨妹妻姆始姐姑姓委姿威娃娘娛娶婆婚嬰嬸媒嫁嫌嫩子孔孕字存孫季孤學孩寧它宅宇守安宋完宏宗官宙定宛宜寶實寵審客宣室憲宮害宴家容寬賓宿寂寄密富寒察寡寢實寧對尋導壽將尊小少爾塵尚嘗尤就尺尼盡尾局層居屈屋展屬山歲島岩嶺岳岸峽峰峻崇崎崖崩嶄嵌川州巡巢工左巧巨差己已巴巷幣師希帳帕帝帶席幫常帽幅幕干平年並幸幻幼廣莊慶床序庫應底店廟府龐廢度座庭康庸廉廊廓延建開異棄弄弊式引弘弟張彌弦彎弱彈強歸當錄形彩影役彼往征徑待很律徐徒得徘御微德心必憶忌忍志忘忙忠憂快念忽態怎怒怕思怠急性能恐恆恩恭息懇惡惱悄悉悔悟悠患悅懸憫情驚惜惠懼慘懲憊慚慣想惹愁愈愉意愚感慈態慢慧慰慷憋懂懶懷懸成我戒戰戲戶房所扁扇手才扎撲扒打扔托扛扣執擴掃揚扭扮扯擾扳扶批找承技抄把抑抓投抖抗折撫拋搶護報披抬抱抵抹押抽拆拉拍拒拔拖招拜擬擁攔擰撥擇括拳拼拾拿持指按挑挖擋掙擠揮挪振挺挽捂捆捉捕損換搗捧據捷授掉掌排探接控推掩措描提插揚換握援攪搜搭搬搏攝擺搖攤摔摘摧摩摸撐撒撕撞撤播撫播支收改攻放政故效敵敏救教敗敢散敬數敲整敷文斑斗料斜斤斥斷斯新方施旁旅旋族旗無既日旦舊旨早旬旱時旺昂昆昌明昏易昔星映春昨昭是晝顯晉曬曉暈晚晨普景晴晶智暫暑暖暗暮暴曲更書曹曼曾替最月有朋服朗望朝期木未末本術朱朴機朽殺雜權杆杉李材村杖杜束條來楊杭杯傑松板極構析枕林果枝樞槍楓枯架柏某染柔櫃查柬柯柱柳柴標棧棟欄樹棲栗校株樣核根格栽桂桃框案桌桐桑檔橋樁梁梅梯械梵檢棉棋棍棒棕棚森棱棵棺椅植椒椰橢樓概榜榨榴槽模橫櫻橡檀次歡欣歐欲欺款歇歌止正此步武歧歲歷歸死殊殘段殺毀母每毒比畢毛毫氏民氣氫氧氮氯水永汁求漢汗汛汝江池污湯汪汽沃沈沉沙溝沒滄滬沫沮河沸油治沼沾沿泄泉泊法泛泡波泣泥注淚泰泳澤洋洗洛洞津洪洲活洽派流淺測濟渾濃浙浦浩浪浮浴海浸塗消涉湧潤澗漲澀涯液涵淋淑淘淡淤淨凌淪深混淹添清淵漸漁滲渠渡渣溫港渴游渺湖湘灣濕潰濺灣源溜溪溶溺滿濾濫濱灘滴漂漆漏演漠漫漱漲漸漿潑潔澆濁測濟渾濃澤澳激瀕瀑灌火滅燈灰靈灶灼災燦爐炎炒炕炫炭炮炸點煉爛烈烤煩燒熱焦焰然煎煤照煮熊熟燃燕爆爪爬愛爵父爺爸爽片版牌牙牛牧物牲牽特犧犀犬犯狀猶狂狐狗狠獨狹獅獄狼獵猛猜豬貓獻猴玄率玉王瑪玩環現玻珊珍珠班球理琉琴瑞瑟瑰瑤璃瓜瓦瓶瓷甘甚甜生產用田由甲申電男甸畫暢界畏畔留畜略番疆疏疑療疫瘋疲疹疼疾症痕痛痴痹瘟瘦登白百皂的皆皇皮盈益監盒蓋盤盛盟目盲直相盾省眉看真眠眼著睜睡督睛瞎瞞瞧矛矢知短石礦碼砂砌砍研磚硯破砸硅碩硝硫硬確硼碎碗碟碧碰碳磁磨磷礁示禮社祖祝神祥票祭禁禍福禪禽禾秀私秋種科秒秘租秤秦秩積稱移稀程稍稅穩稿稻稼穆穴究窮空穿突竊窄窗窩窟窺立豎站競章童端竹笑筆笛符笨第籠等筋築策答籌簽簡算管箭箱篇簍籃籬簿籍米類粉粒粗粘糧粹精糊糕糖糟糠系素索緊紫累繁糾紅纖約級紀緯純紗綱納縱紛紙紋紡紐線練組紳細織終絆紹經綁絨結繞繪給絢絡絕統絲絹繼績緒續繩維綿綜綠綴緬纜緞緩編緣縫纏縮繳網羅罰罷罪置署羊美羞群羹羽翁翅翔翹翠翻翼耀老考者耐耕耗耳聳恥耽職聯聘聚聰肅肉肋肌肖肚肝腸股肢膚肥肩肯育肺腎腫脹脅胃膽背胎胖脈脊臟腦膿腳脫臉臘腐腰腹騰腿膏臂自主臭至致舌舍舒舞舟航艦艙般船艇良色藝艾節芒蘆花芬芳蒼蘇苑苔苗若苦英蘋茂范茄茅莖繭茶草荒榮藥荷莉莎莫萊蓮獲菜菠菩菱菲萍萌萎落葉著葛葡蔥葵蒂蒙蒜蒸蓄蓉蓬蓮蔬藏藤虎慮蟲虹雖蝦蟻螞蚊蠶蛇蛋蛙蠻蜂蝸蜜蠟融螺蟹血行街衡衣表袋袍袖襪裂裝裕裙補襯衫褲西要覆見觀規視覽覺角解觸言譽警計認討讓訓議訊記講諱許論設訪證評識訴詞譯試詩誠話誕詢該詳語誤說請諸諾讀課誰調諒談誼謀謂謎謝謹譜谷豆象豪貌貝貞負貢財責賢敗賬貨質販貪貧購貯貫貳賤貼貴貸貿費賀賊賈賄賂資賦賭賞賜賠賴賺賽贊贈贏赤赫走赴趕起趁超越趣趨足躍跌跑距跟跨跪路跳踏踩蹤踢踩身軀躲車軌軒轉輪軟轟輕載較輔輛輩輝輯輸辭辯農邊遼達遷過邁迎運近返還這進遠違連遲追退送適逃選遜透逐遞途逗通逛逝速造逢連逮進逸遇遍道遺遙遭遮遵避邀邦邪那郵鄰郎鄭部郭都鄂鄉鄙配酒酸釀醉醒采釋里重野量金針釣鐘鋼鈉欽鈞鉤鈕錢鉗鑽鐵鈴鉛銅鋁銘鉻鏟銀鑄鋪鏈銷鎖鋤鍋鋒錯錫鑼錘錦鍵鋸錳鍍鍛鎮鏡鐮長門閃閉問闖閑間悶閘鬧聞閩閥閣閱閹閻防阻阿附降限院陣除險陪陵陶陷陸陽陰陣階阻際陳陌降限陝陛陡院除隕險隨隱隔障隸難雀雄雅集雇雌雕雨雪雷零霧雹需震霉霍露霸青靜非靠面革鞋鞍鞘韋韌韓音韻頁頂項順須頑顧頓頒頌預顱領頗頸頻顆題額顏風飄飛食飢飯飲飾飽飼餌饒餃餅餓餒館首香馬驅駁驢駛駐駝駕罵驕駱駭驗駿騎騙騷驟骨高鬼魂魅魔魚魯鮮鯉鯊鯨鱷鳥雞鳴鴨鴻鵝鵲鶴鷹鹿麥麻黃黎黑默鼓鼠鼻齊齒齡龍龜';

const SC_MAP = new Map<string, string>();
for (let i = 0; i < Math.min(SC_CHARS.length, TC_CHARS.length); i++) {
  if (SC_CHARS[i] !== TC_CHARS[i]) {
    SC_MAP.set(SC_CHARS[i], TC_CHARS[i]);
  }
}

export function toTraditionalZh(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    out += SC_MAP.get(ch) || ch;
  }
  return out;
}

// High-priority exact localization table for Space Stations, Cities, Mountains, Rivers, Countries, Wind Directions & Core Features
const EXACT: Record<string, LangRecord> = {
  // Space Stations
  'ISS 国际空间站': {
    en: 'ISS Space Station', de: 'ISS Raumstation', fr: 'Station ISS', es: 'Estación ISS',
    ja: 'ISS 国際宇宙ステーション', ko: 'ISS 국제우주정거장', ar: 'محطة الفضاء الدولية ISS',
    ru: 'МКС (ISS)', it: 'Stazione ISS', sv: 'ISS Rymdstation', pt: 'Estação ISS',
    vi: 'Trạm ISS', pl: 'Stacja ISS', hi: 'ISS अंतरिक्ष स्टेशन', tr: 'ISS Uzay İstasyonu',
    id: 'Stasiun ISS', nl: 'ISS Ruimtestation', th: 'สถานีอวกาศ ISS'
  },
  '中国天宫空间站': {
    en: 'Tiangong Station', de: 'Tiangong-Station', fr: 'Station Tiangong', es: 'Estación Tiangong',
    ja: '中国天宮宇宙ステーション', ko: '중국 톈궁 우주정거장', ar: 'محطة تيانقونغ الفضائية',
    ru: 'Станция Тяньгун', it: 'Stazione Tiangong', sv: 'Tiangong-stationen', pt: 'Estação Tiangong',
    vi: 'Trạm Thiên Cung', pl: 'Stacja Tiangong', hi: 'तियानगोंग स्टेशन', tr: 'Tiangong İstasyonu',
    id: 'Stasiun Tiangong', nl: 'Tiangong-station', th: 'สถานีอวกาศเทียนกง'
  },
  '天宫空间站': {
    en: 'Tiangong Station', de: 'Tiangong-Station', fr: 'Station Tiangong', es: 'Estación Tiangong',
    ja: '天宮宇宙ステーション', ko: '톈궁 우주정거장', ar: 'محطة تيانقونغ الفضائية',
    ru: 'Станция Тяньгун', it: 'Stazione Tiangong', sv: 'Tiangong-stationen', pt: 'Estação Tiangong',
    vi: 'Trạm Thiên Cung', pl: 'Stacja Tiangong', hi: 'तियानगोंग स्टेशन', tr: 'Tiangong İstasyonu',
    id: 'Stasiun Tiangong', nl: 'Tiangong-station', th: 'สถานีอวกาศเทียนกง'
  },
  '哈勃太空望远镜 (HST)': {
    en: 'Hubble Telescope (HST)', de: 'Hubble-Teleskop', fr: 'Télescope Hubble', es: 'Telescopio Hubble',
    ja: 'ハッブル宇宙望遠鏡', ko: '허블 우주망원경', ar: 'تلسكوب هابل الفضائي',
    ru: 'Телескоп Хаббл', it: 'Telescopio Hubble', sv: 'Hubbleteleskopet', pt: 'Telescópio Hubble',
    vi: 'Kính thiên văn Hubble', pl: 'Teleskop Hubble’a', hi: 'हबल टेलीस्कोप', tr: 'Hubble Teleskobu',
    id: 'Teleskop Hubble', nl: 'Hubble-telescoop', th: 'กล้องโทรทรรศน์ฮับเบิล'
  },
  '费米伽马射线望远镜': {
    en: 'Fermi Gamma-ray Telescope', de: 'Fermi-Weltraumteleskop', fr: 'Télescope Fermi', es: 'Telescopio Fermi',
    ja: 'フェルミガンマ線望遠鏡', ko: '페르미 감마선 망원경', ar: 'تلسكوب فيرمي',
    ru: 'Телескоп Ферми', it: 'Telescopio Fermi', sv: 'Fermiteleskopet', pt: 'Telescópio Fermi'
  },
  '悟空暗物质卫星 (DAMPE)': {
    en: 'DAMPE (Wukong) Dark Matter Sat', ja: '悟空 (DAMPE) 暗黒物質衛星', ko: '우쿵 (DAMPE) 암흑물질 위성', ru: 'Спутник DAMPE (Укун)'
  },
  '慧眼X射线望远镜 (HXMT)': {
    en: 'Insight-HXMT X-ray Telescope', ja: '慧眼 (HXMT) X線望遠鏡', ko: '후이옌 (HXMT) X선 망원경', ru: 'Телескоп HXMT (Хуэйянь)'
  },
  'Terra 地球观测卫星': {
    en: 'NASA Terra Observatory', de: 'NASA Terra-Satellit', fr: 'Satellite Terra (NASA)', es: 'Satélite Terra (NASA)',
    ja: 'Terra 地球観測衛星', ko: 'Terra 지구관측위성', ru: 'Спутник Terra (NASA)'
  },
  '陆地卫星9号 (Landsat 9)': {
    en: 'Landsat 9 Earth Satellite', de: 'Landsat 9 Satellit', fr: 'Satellite Landsat 9', es: 'Satélite Landsat 9',
    ja: 'ランドサット9号', ko: '랜드샛 9호', ru: 'Спутник Landsat 9'
  },

  // Wind Directions
  '北风': { en: 'N', de: 'N', fr: 'N', es: 'N', ja: '北風', ko: '북풍', ar: 'شمال', ru: 'С', it: 'N', sv: 'N', pt: 'N', vi: 'Bắc', pl: 'Pn', hi: 'उत्तर', tr: 'K', id: 'U', nl: 'N', th: 'เหนือ' },
  '东北风': { en: 'NE', de: 'NO', fr: 'NE', es: 'NE', ja: '北東風', ko: '북동풍', ar: 'شمال شرق', ru: 'СВ', it: 'NE', sv: 'NO', pt: 'NE', vi: 'Đông Bắc', pl: 'Pn-Wsch', hi: 'उत्तर-पूर्व', tr: 'KD', id: 'TL', nl: 'NO', th: 'ตะวันออกเฉียงเหนือ' },
  '东风': { en: 'E', de: 'O', fr: 'E', es: 'E', ja: '東風', ko: '동풍', ar: 'شرق', ru: 'В', it: 'E', sv: 'Ö', pt: 'L', vi: 'Đông', pl: 'Wsch', hi: 'पूर्व', tr: 'D', id: 'T', nl: 'O', th: 'ตะวันออก' },
  '东南风': { en: 'SE', de: 'SO', fr: 'SE', es: 'SE', ja: '南東風', ko: '남동풍', ar: 'جنوب شرق', ru: 'ЮВ', it: 'SE', sv: 'SO', pt: 'SE', vi: 'Đông Nam', pl: 'Pd-Wsch', hi: 'दक्षिण-पूर्व', tr: 'GD', id: 'TG', nl: 'ZO', th: 'ตะวันออกเฉียงใต้' },
  '南风': { en: 'S', de: 'S', fr: 'S', es: 'S', ja: '南風', ko: '남풍', ar: 'جنوب', ru: 'Ю', it: 'S', sv: 'S', pt: 'S', vi: 'Nam', pl: 'Pd', hi: 'दक्षिण', tr: 'G', id: 'S', nl: 'Z', th: 'ใต้' },
  '西南风': { en: 'SW', de: 'SW', fr: 'SO', es: 'SO', ja: '南西風', ko: '남서풍', ar: 'جنوب غرب', ru: 'ЮЗ', it: 'SO', sv: 'SV', pt: 'SO', vi: 'Tây Nam', pl: 'Pd-Zach', hi: 'दक्षिण-पश्चिम', tr: 'GB', id: 'BD', nl: 'ZW', th: 'ตะวันตกเฉียงใต้' },
  '西风': { en: 'W', de: 'W', fr: 'O', es: 'O', ja: '西風', ko: '서풍', ar: 'غرب', ru: 'З', it: 'O', sv: 'V', pt: 'O', vi: 'Tây', pl: 'Zach', hi: 'पश्चिम', tr: 'B', id: 'B', nl: 'W', th: 'ตะวันตก' },
  '西北风': { en: 'NW', de: 'NW', fr: 'NO', es: 'NO', ja: '北西風', ko: '북서풍', ar: 'شمال غرب', ru: 'СЗ', it: 'NO', sv: 'NV', pt: 'NO', vi: 'Tây Bắc', pl: 'Pn-Zach', hi: 'उत्तर-पश्चिम', tr: 'KB', id: 'BL', nl: 'NW', th: 'ตะวันตกเฉียงเหนือ' },

  // ================= Major Cities (All 140+ in geoData.ts) =================
  '北京': { en: 'Beijing', de: 'Peking', fr: 'Pékin', es: 'Pekín', ja: '北京', ko: '베이징', ar: 'بكين', ru: 'Пекин', it: 'Pechino', sv: 'Peking', pt: 'Pequim', vi: 'Bắc Kinh', pl: 'Pekin', hi: 'बीजिंग', tr: 'Pekin', id: 'Beijing', nl: 'Peking', th: 'ปักกิ่ง' },
  '上海': { en: 'Shanghai', de: 'Shanghai', fr: 'Shanghai', es: 'Shanghái', ja: '上海', ko: '상하이', ar: 'شنغهاي', ru: 'Шанхай', it: 'Shanghai', sv: 'Shanghai', pt: 'Xangai', vi: 'Thượng Hải', pl: 'Szanghaj', hi: 'शंघाई', tr: 'Şanghay', id: 'Shanghai', nl: 'Shanghai', th: 'เซี่ยงไฮ้' },
  '广州': { en: 'Guangzhou', ja: '広州', ko: '광저우', ar: 'غوانجو', ru: 'Гуанчжоу', vi: 'Quảng Châu', hi: 'ग्वांगझोउ', th: 'กว่างโจว' },
  '深圳': { en: 'Shenzhen', ja: '深セン', ko: '선전', ar: 'شنتشن', ru: 'Шэньчжэнь', vi: 'Thâm Quyến', th: 'เซินเจิ้น' },
  '香港': { en: 'Hong Kong', ja: '香港', ko: '홍콩', ar: 'هونغ كونغ', ru: 'Гонконг', vi: 'Hồng Kông', hi: 'हांगकांग', th: 'ฮ่องกง' },
  '台北': { en: 'Taipei', ja: '台北', ko: '타이베이', ar: 'تايبيه', ru: 'Тайбэй', vi: 'Đài Bắc', th: 'ไทเป' },
  '成都': { en: 'Chengdu', ja: '成都', ko: '청두', ar: 'تشنغدو', ru: 'Чэнду', vi: 'Thành Đô', th: 'เฉิงตู' },
  '重庆': { en: 'Chongqing', ja: '重慶', ko: '충칭', ar: 'تشونغتشينغ', ru: 'Чунцин', vi: 'Trùng Khánh' },
  '武汉': { en: 'Wuhan', ja: '武漢', ko: '우한', ar: 'ووهان', ru: 'Ухань', vi: 'Vũ Hán' },
  '西安': { en: "Xi'an", ja: '西安', ko: '시안', ar: 'شيان', ru: 'Сиань', vi: 'Tây An' },
  '天津': { en: 'Tianjin', ja: '天津', ko: '톈진', ar: 'تيانجين', ru: 'Тяньцзинь' },
  '杭州': { en: 'Hangzhou', ja: '杭州', ko: '항저우', ru: 'Ханчжоу' },
  '南京': { en: 'Nanjing', ja: '南京', ko: '난징', ru: 'Нанкин' },
  '苏州': { en: 'Suzhou', ja: '蘇州', ko: '쑤저우', ru: 'Сучжоу' },
  '郑州': { en: 'Zhengzhou', ja: '鄭州', ko: '정저우', ru: 'Чжэнчжоу' },
  '长沙': { en: 'Changsha', ja: '長沙', ko: '창사', ru: 'Чанша' },
  '沈阳': { en: 'Shenyang', ja: '瀋陽', ko: '선양', ru: 'Шэньян' },
  '哈尔滨': { en: 'Harbin', ja: 'ハルビン', ko: '하얼빈', ru: 'Харбин' },
  '长春': { en: 'Changchun', ja: '長春', ko: '창춘', ru: 'Чанчунь' },
  '大连': { en: 'Dalian', ja: '大連', ko: '다롄', ru: 'Далянь' },
  '青岛': { en: 'Qingdao', ja: '青島', ko: '칭다오', ru: 'Циндао' },
  '济南': { en: 'Jinan', ja: '済南', ko: '지난', ru: 'Цзинань' },
  '合肥': { en: 'Hefei', ja: '合肥', ko: '허페이', ru: 'Хэфэй' },
  '福州': { en: 'Fuzhou', ja: '福州', ko: '푸저우', ru: 'Фучжоу' },
  '厦门': { en: 'Xiamen', ja: 'アモイ', ko: '샤먼', ru: 'Сямэнь' },
  '南宁': { en: 'Nanning', ja: '南寧', ko: '난닝', ru: 'Наньнин' },
  '昆明': { en: 'Kunming', ja: '昆明', ko: '쿤밍', ru: 'Куньмин' },
  '贵阳': { en: 'Guiyang', ja: '貴陽', ko: '구이양', ru: 'Гуйян' },
  '南昌': { en: 'Nanchang', ja: '南昌', ko: '난창', ru: 'Наньчан' },
  '石家庄': { en: 'Shijiazhuang', ja: '石家荘', ko: '스자좡', ru: 'Шицзячжуан' },
  '太原': { en: 'Taiyuan', ja: '太原', ko: '타이위안', ru: 'Тайюань' },
  '呼和浩特': { en: 'Hohhot', ja: 'フフホト', ko: '후허하오터', ru: 'Хух-Хото' },
  '兰州': { en: 'Lanzhou', ja: '蘭州', ko: '란저우', ru: 'Ланьчжоу' },
  '西宁': { en: 'Xining', ja: '西寧', ko: '시닝', ru: 'Синин' },
  '银川': { en: 'Yinchuan', ja: '銀川', ko: '인촨', ru: 'Иньчуань' },
  '乌鲁木齐': { en: 'Urumqi', ja: 'ウルムチ', ko: '우루무치', ar: 'أورومتشي', ru: 'Урумчи' },
  '拉萨': { en: 'Lhasa', ja: 'ラサ', ko: '라싸', ru: 'Лхаса' },
  '海口': { en: 'Haikou', ja: '海口', ko: '하이커우', ru: 'Хайкоу' },
  '高雄': { en: 'Kaohsiung', ja: '高雄', ko: '가오슝', ru: 'Гаосюн' },

  '东京': { en: 'Tokyo', de: 'Tokio', fr: 'Tokyo', es: 'Tokio', ja: '東京', ko: '도쿄', ar: 'طوكيو', ru: 'Токио', it: 'Tokyo', sv: 'Tokyo', pt: 'Tóquio', vi: 'Tokyo', pl: 'Tokio', hi: 'टोक्यो', tr: 'Tokyo', id: 'Tokyo', nl: 'Tokio', th: 'โตเกียว' },
  '大阪': { en: 'Osaka', ja: '大阪', ko: '오사카', ar: 'أوساكا', ru: 'Осака', th: 'โอซาก้า' },
  '名古屋': { en: 'Nagoya', ja: '名古屋', ko: '나고야', ru: 'Нагоя' },
  '札幌': { en: 'Sapporo', ja: '札幌', ko: '삿포로', ru: 'Саппоро' },
  '福冈': { en: 'Fukuoka', ja: '福岡', ko: '후쿠오카', ru: 'Фукуока' },
  '首尔': { en: 'Seoul', de: 'Seoul', fr: 'Séoul', es: 'Seúl', ja: 'ソウル', ko: '서울', ar: 'سول', ru: 'Сеул', pt: 'Seul', pl: 'Seul', hi: 'सियोल', th: 'โซล' },
  '釜山': { en: 'Busan', ja: '釜山', ko: '부산', ru: 'Пусан' },
  '平壤': { en: 'Pyongyang', ja: '平壌', ko: '평양', ru: 'Пхеньян' },
  '乌兰巴托': { en: 'Ulaanbaatar', ja: 'ウランバートル', ko: '울란바토르', ru: 'Улан-Батор' },

  '新加坡': { en: 'Singapore', de: 'Singapur', fr: 'Singapour', es: 'Singapur', ja: 'シンガポール', ko: '싱가포르', ar: 'سنغافورة', ru: 'Сингапур', pt: 'Singapura', pl: 'Singapur', hi: 'सिंगापुर', tr: 'Singapur', id: 'Singapura', th: 'สิงคโปร์' },
  '曼谷': { en: 'Bangkok', ja: 'バンコク', ko: '방콕', ar: 'بانكوك', ru: 'Бангкок', hi: 'बैंकॉक', th: 'กรุงเทพฯ' },
  '胡志明市': { en: 'Ho Chi Minh City', ja: 'ホーチミン', ko: '호찌민', ru: 'Хошимин', vi: 'TP. Hồ Chí Minh', th: 'โฮจิมินห์' },
  '河内': { en: 'Hanoi', ja: 'ハノイ', ko: '하노이', ar: 'هانوي', ru: 'Ханой', vi: 'Hà Nội', th: 'ฮานอย' },
  '吉隆坡': { en: 'Kuala Lumpur', ja: 'クアラルンプール', ko: '쿠알라룸푸르', ar: 'كوالالمبور', ru: 'Куала-Лумпур', th: 'กัวลาลัมเปอร์' },
  '马尼拉': { en: 'Manila', ja: 'マニラ', ko: '마닐라', ar: 'مانيلا', ru: 'Манила', th: 'มะนิลา' },
  '雅加达': { en: 'Jakarta', ja: 'ジャカルタ', ko: '자카르타', ar: 'جاكرتا', ru: 'Джакарта', th: 'จาการ์ตา' },
  '泗水': { en: 'Surabaya', ja: 'スラバヤ', ko: '수라바야', ru: 'Сурабая' },
  '万隆': { en: 'Bandung', ja: 'バンドン', ko: '반둥', ru: 'Бандунг' },
  '仰光': { en: 'Yangon', ja: 'ヤンゴン', ko: '양곤', ru: 'Янгон', th: 'ย่างกุ้ง' },

  '新德里': { en: 'New Delhi', de: 'Neu-Delhi', fr: 'New Delhi', es: 'Nueva Delhi', ja: 'ニューデリー', ko: '뉴델리', ar: 'نيودلهي', ru: 'Нью-Дели', pt: 'Nova Déli', pl: 'Nowe Delhi', hi: 'नई दिल्ली', tr: 'Yeni Delhi', th: 'นิวเดลี' },
  '孟买': { en: 'Mumbai', ja: 'ムンバイ', ko: '뭄바이', ar: 'مومباي', ru: 'Мумбаи', hi: 'मुंबई', th: 'มุมไบ' },
  '加尔各答': { en: 'Kolkata', ja: 'コルカタ', ko: '콜카타', ru: 'Калькутта', hi: 'कोलकाता' },
  '班加罗尔': { en: 'Bengaluru', ja: 'ベンガルール', ko: '벵갈루루', ru: 'Бангалор', hi: 'बेंगलुरु' },
  '金奈': { en: 'Chennai', ja: 'チェンナイ', ko: '첸나이', ru: 'Ченнаи', hi: 'चेन्नई' },
  '海得拉巴': { en: 'Hyderabad', ja: 'ハイデラバード', ko: '하이데라바드', ru: 'Хайдарабад', hi: 'हैदराबाद' },
  '艾哈迈达巴德': { en: 'Ahmedabad', ja: 'アフマダーバード', ko: '아메다바드', ru: 'Ахмадабад', hi: 'अहमदाबाद' },
  '浦那': { en: 'Pune', ja: 'プネー', ko: '푸네', ru: 'Пуна', hi: 'पुणे' },
  '达卡': { en: 'Dhaka', ja: 'ダッカ', ko: '다카', ar: 'دكا', ru: 'Дакка', hi: 'ढाका' },
  '卡拉奇': { en: 'Karachi', ja: 'カラチ', ko: '카라치', ar: 'كراتشي', ru: 'Карачи', hi: 'कराची' },
  '拉合尔': { en: 'Lahore', ja: 'ラホール', ko: '라호르', ar: 'لاهور', ru: 'Лахор' },
  '伊斯兰堡': { en: 'Islamabad', ja: 'イスラマバード', ko: '이슬라마바드', ar: 'إسلام أباد', ru: 'Исламабад' },
  '加德满都': { en: 'Kathmandu', ja: 'カトマンズ', ko: '카트만두', ru: 'Катманду', hi: 'काठमांडू' },
  '科伦坡': { en: 'Colombo', ja: 'コロンボ', ko: '콜롬보', ru: 'Коломбо' },

  '悉尼': { en: 'Sydney', ja: 'シドニー', ko: '시드니', ar: 'سيدني', ru: 'Сидней', hi: 'सिडनी', th: 'ซิดนีย์' },
  '墨尔本': { en: 'Melbourne', ja: 'メルボルン', ko: '멜버른', ar: 'ملبورن', ru: 'Мельбурн', th: 'เมลเบิร์น' },
  '布里斯班': { en: 'Brisbane', ja: 'ブリスベン', ko: '브리즈번', ru: 'Брисбен' },
  '珀斯': { en: 'Perth', ja: 'パース', ko: '퍼스', ru: 'Перт' },
  '阿德莱德': { en: 'Adelaide', ja: 'アデレード', ko: '애들레이드', ru: 'Аделаида' },
  '奥克兰': { en: 'Auckland', ja: 'オークランド', ko: '오클랜드', ru: 'Окленд' },
  '惠灵顿': { en: 'Wellington', ja: 'ウェリントン', ko: '웰링턴', ru: 'Веллингтон' },

  '莫斯科': { en: 'Moscow', de: 'Moskau', fr: 'Moscou', es: 'Moscú', ja: 'モスクワ', ko: '모스크바', ar: 'موسكو', ru: 'Москва', it: 'Mosca', sv: 'Moskva', pt: 'Moscou', vi: 'Matxcơva', pl: 'Moskwa', hi: 'मास्को', tr: 'Moskova', nl: 'Moskou', th: 'มอสโก' },
  '圣彼得堡': { en: 'St. Petersburg', de: 'Sankt Petersburg', fr: 'Saint-Pétersbourg', es: 'San Petersburgo', ja: 'サンクトペテルブルク', ko: '상트페테르부르크', ru: 'Санкт-Петербург', pl: 'Petersburg' },
  '叶卡捷琳堡': { en: 'Yekaterinburg', ja: 'エカテリンブルク', ko: '예카테린부르크', ru: 'Екатеринбург' },
  '新西伯利亚': { en: 'Novosibirsk', ja: 'ノヴォシビルスク', ko: '노보시비르스크', ru: 'Новосибирск' },
  '海参崴': { en: 'Vladivostok', ja: 'ウラジオストク', ko: '블라디보스토크', ru: 'Владивосток' },
  '雅库茨克': { en: 'Yakutsk', ja: 'ヤクーツク', ko: '야쿠츠크', ru: 'Якутск' },
  '阿拉木图': { en: 'Almaty', ja: 'アルマトイ', ko: '알마티', ru: 'Алматы' },
  '塔什干': { en: 'Tashkent', ja: 'タシュケント', ko: '타슈켄트', ru: 'Ташкент' },
  '德黑兰': { en: 'Tehran', de: 'Teheran', fr: 'Téhéran', es: 'Teherán', ja: 'テヘラン', ko: '테헤란', ar: 'طهران', ru: 'Тегеран', tr: 'Tahran' },
  '巴格达': { en: 'Baghdad', de: 'Bagdad', fr: 'Bagdad', es: 'Bagdad', ja: 'バグダッド', ko: '바그다드', ar: 'بغداد', ru: 'Багдад', tr: 'Bağdat' },
  '利雅得': { en: 'Riyadh', de: 'Riad', fr: 'Riyad', es: 'Riad', ja: 'リヤド', ko: '리야드', ar: 'الرياض', ru: 'Эр-Рияд', tr: 'Riyad' },
  '吉达': { en: 'Jeddah', ja: 'ジッダ', ko: '제다', ar: 'جدة', ru: 'Джидда' },
  '迪拜': { en: 'Dubai', fr: 'Dubaï', es: 'Dubái', ja: 'ドバイ', ko: '두바이', ar: 'دبي', ru: 'Дубай', hi: 'दुबई', th: 'ดูไบ' },
  '多哈': { en: 'Doha', ja: 'ドーハ', ko: '도하', ar: 'الدوحة', ru: 'Доха' },
  '安卡拉': { en: 'Ankara', ja: 'アンカラ', ko: '앙카라', ar: 'أنقرة', ru: 'Анкара' },
  '耶路撒冷': { en: 'Jerusalem', fr: 'Jérusalem', es: 'Jerusalén', ja: 'エルサレム', ko: '예루살렘', ar: 'القدس', ru: 'Иерусалим', tr: 'Kudüs' },

  '伦敦': { en: 'London', fr: 'Londres', es: 'Londres', ja: 'ロンドン', ko: '런던', ar: 'لندن', ru: 'Лондон', it: 'Londra', pt: 'Londres', pl: 'Londyn', hi: 'लंदन', tr: 'Londra', nl: 'Londen', th: 'ลอนดอน' },
  '巴黎': { en: 'Paris', es: 'París', ja: 'パリ', ko: '파리', ar: 'باريس', ru: 'Париж', it: 'Parigi', pl: 'Paryż', hi: 'पेरिस', nl: 'Parijs', th: 'ปารีส' },
  '柏林': { en: 'Berlin', es: 'Berlín', ja: 'ベルリン', ko: '베를린', ar: 'برلين', ru: 'Берлин', it: 'Berlino', pt: 'Berlim', hi: 'बर्लिन', th: 'เบอร์ลิน' },
  '马德里': { en: 'Madrid', ja: 'マドリード', ko: '마드리드', ar: 'مدريد', ru: 'Мадрид', pl: 'Madryt' },
  '巴塞罗那': { en: 'Barcelona', ja: 'バルセロナ', ko: '바르셀로나', ar: 'برشلونة', ru: 'Барселона' },
  '罗马': { en: 'Rome', de: 'Rom', es: 'Roma', ja: 'ローマ', ko: '로마', ar: 'روما', ru: 'Рим', it: 'Roma', sv: 'Rom', pt: 'Roma', pl: 'Rzym', tr: 'Roma' },
  '米兰': { en: 'Milan', de: 'Mailand', es: 'Milán', ja: 'ミラノ', ko: '밀라노', ar: 'ميلانو', ru: 'Милан', it: 'Milano', pl: 'Mediolan' },
  '伊斯坦布尔': { en: 'Istanbul', ja: 'イスタンブール', ko: '이스탄불', ar: 'إسطنبول', ru: 'Стамбул', pl: 'Stambuł', tr: 'İstanbul' },
  '法兰克福': { en: 'Frankfurt', fr: 'Francfort', es: 'Fráncfort', ja: 'フランクフルト', ko: '프랑크푸르트', ru: 'Франкфурт' },
  '慕尼黑': { en: 'Munich', de: 'München', es: 'Múnich', ja: 'ミュンヘン', ko: '뮌헨', ru: 'Мюнхен', it: 'Monaco', pl: 'Monachium' },
  '阿姆斯特丹': { en: 'Amsterdam', ja: 'アムステルダム', ko: '암스테르담', ar: 'أمستردام', ru: 'Амстердам' },
  '布鲁塞尔': { en: 'Brussels', de: 'Brüssel', fr: 'Bruxelles', es: 'Bruselas', ja: 'ブリュッセル', ko: '브뤼셀', ru: 'Брюссель', nl: 'Brussel', pl: 'Bruksela' },
  '维也纳': { en: 'Vienna', de: 'Wien', fr: 'Vienne', es: 'Viena', ja: 'ウィーン', ko: '빈', ar: 'فيينا', ru: 'Вена', sv: 'Wien', pl: 'Wiedeń', nl: 'Wenen' },
  '苏黎世': { en: 'Zurich', de: 'Zürich', ja: 'チューリッヒ', ko: '취리히', ru: 'Цюрих', pl: 'Zurych' },
  '华沙': { en: 'Warsaw', de: 'Warschau', fr: 'Varsovie', es: 'Varsovia', ja: 'ワルシャワ', ko: '바르샤바', ru: 'Варшава', pl: 'Warszawa', sv: 'Warszawa' },
  '基辅': { en: 'Kyiv', de: 'Kiew', ja: 'キーウ', ko: '키이우', ar: 'كييف', ru: 'Киев', pl: 'Kijów' },
  '雅典': { en: 'Athens', de: 'Athen', fr: 'Athènes', es: 'Atenas', ja: 'アテネ', ko: '아테네', ar: 'أثينا', ru: 'Афины', it: 'Atene', sv: 'Aten', pl: 'Ateny', tr: 'Atina' },
  '斯德哥尔摩': { en: 'Stockholm', ja: 'ストックホルム', ko: '스톡홀름', ar: 'ستوكهولم', ru: 'Стокгольм', pl: 'Sztokholm' },
  '奥斯陆': { en: 'Oslo', ja: 'オスロ', ko: '오슬로', ar: 'أوسلو', ru: 'Осло' },
  '哥本哈根': { en: 'Copenhagen', de: 'Kopenhagen', fr: 'Copenhague', es: 'Copenhague', ja: 'コペンハーゲン', ko: '코펜하겐', ru: 'Копенгаген', sv: 'Köpenhamn', pl: 'Kopenhaga' },
  '里斯本': { en: 'Lisbon', de: 'Lissabon', fr: 'Lisbonne', es: 'Lisboa', ja: 'リスボン', ko: '리스본', ar: 'لشبونة', ru: 'Лиссабон', pt: 'Lisboa', pl: 'Lizbona' },
  '雷克雅未克': { en: 'Reykjavik', ja: 'レイキャビク', ko: '레이캬비크', ru: 'Рейкьявик' },

  '开罗': { en: 'Cairo', de: 'Kairo', fr: 'Le Caire', es: 'El Cairo', ja: 'カイロ', ko: '카이로', ar: 'القاهرة', ru: 'Каир', sv: 'Kairo', pl: 'Kair', tr: 'Kahire' },
  '亚历山大': { en: 'Alexandria', fr: 'Alexandrie', es: 'Alejandría', ja: 'アレクサンドリア', ko: '알렉산드리아', ar: 'الإسكندرية', ru: 'Александрия' },
  '拉各斯': { en: 'Lagos', ja: 'ラゴス', ko: '라고스', ar: 'لاغوس', ru: 'Лагос' },
  '金沙萨': { en: 'Kinshasa', ja: 'キンシャサ', ko: '킨샤사', ar: 'كينشاسا', ru: 'Киншаса' },
  '约翰内斯堡': { en: 'Johannesburg', ja: 'ヨハネスブルグ', ko: '요하네스버그', ar: 'جوهانسبرغ', ru: 'Йоханнесбург' },
  '开普敦': { en: 'Cape Town', de: 'Kapstadt', fr: 'Le Cap', es: 'Ciudad del Cabo', ja: 'ケープタウン', ko: '케이프타운', ar: 'كيب تاون', ru: 'Кейптаун', sv: 'Kapstaden', pt: 'Cidade do Cabo' },
  '内罗毕': { en: 'Nairobi', ja: 'ナイロビ', ko: '나이로비', ar: 'نيروبي', ru: 'Найроби' },
  '达累斯萨拉姆': { en: 'Dar es Salaam', ja: 'ダルエスサラーム', ko: '다르에스살람', ar: 'دار السلام', ru: 'Дар-эс-Салам' },
  '罗安达': { en: 'Luanda', ja: 'ルアンダ', ko: '루안다', ru: 'Луанда' },
  '喀土穆': { en: 'Khartoum', ja: 'ハルツーム', ko: '하르툼', ar: 'الخرطوم', ru: 'Хартум' },
  '亚的斯亚贝巴': { en: 'Addis Ababa', ja: 'アディスアベバ', ko: '아디스아바바', ar: 'أديس أبابا', ru: 'Аддис-Абеба' },
  '阿比让': { en: 'Abidjan', ja: 'アビジャン', ko: '아비장', ru: 'Абиджан' },
  '卡萨布兰卡': { en: 'Casablanca', ja: 'カサブランカ', ko: '카사블랑카', ar: 'الدار البيضاء', ru: 'Касабланка' },
  '阿尔及尔': { en: 'Algiers', de: 'Algier', fr: 'Alger', es: 'Argel', ja: 'アルジェ', ko: '알제', ar: 'الجزائر', ru: 'Алжир' },

  '纽约': { en: 'New York', es: 'Nueva York', ja: 'ニューヨーク', ko: '뉴욕', ar: 'نيويورك', ru: 'Нью-Йорк', pt: 'Nova Iorque', pl: 'Nowy Jork', hi: 'न्यूयॉर्क', th: 'นิวยอร์ก' },
  '洛杉矶': { en: 'Los Angeles', ja: 'ロサンゼルス', ko: '로스앤젤레스', ar: 'لوس أنجلوس', ru: 'Лос-Анджелес', th: 'ลอสแอนเจลิส' },
  '芝加哥': { en: 'Chicago', ja: 'シカゴ', ko: '시카고', ar: 'شيكاغو', ru: 'Чикаго' },
  '休斯顿': { en: 'Houston', ja: 'ヒューストン', ko: '휴스턴', ar: 'هيوستن', ru: 'Хьюстон' },
  '达拉斯': { en: 'Dallas', ja: 'ダラス', ko: '댈러스', ru: 'Даллас' },
  '华盛顿': { en: 'Washington, D.C.', ja: 'ワシントンD.C.', ko: '워싱턴 D.C.', ar: 'واشنطن', ru: 'Вашингтон' },
  '迈阿密': { en: 'Miami', ja: 'マイアミ', ko: '마이애미', ar: 'ميامي', ru: 'Майами' },
  '亚特兰大': { en: 'Atlanta', ja: 'アトランタ', ko: '애틀랜타', ru: 'Атланта' },
  '费城': { en: 'Philadelphia', fr: 'Philadelphie', es: 'Filadelfia', ja: 'フィラデルフィア', ko: '필라델피아', ru: 'Филадельфия' },
  '波士顿': { en: 'Boston', ja: 'ボストン', ko: '보스턴', ru: 'Бостон' },
  '旧金山': { en: 'San Francisco', ja: 'サンフランシスコ', ko: '샌프란시스코', ar: 'سان فرانسيسكو', ru: 'Сан-Франциско' },
  '西雅图': { en: 'Seattle', ja: 'シアトル', ko: '시애틀', ru: 'Сиэтл' },
  '凤凰城': { en: 'Phoenix', ja: 'フェニックス', ko: '피닉스', ru: 'Финикс' },
  '多伦多': { en: 'Toronto', ja: 'トロント', ko: '토론토', ar: 'تورونتو', ru: 'Торонто' },
  '蒙特利尔': { en: 'Montreal', fr: 'Montréal', ja: 'モントリオール', ko: '몬트리올', ru: 'Монреаль' },
  '温哥华': { en: 'Vancouver', ja: 'バンクーバー', ko: '밴쿠버', ru: 'Ванкувер' },
  '墨西哥城': { en: 'Mexico City', de: 'Mexiko-Stadt', fr: 'Mexico', es: 'Ciudad de México', ja: 'メキシコシティ', ko: '멕시코시티', ar: 'مكسيكو سيتي', ru: 'Мехико', pt: 'Cidade do México', pl: 'Meksyk' },
  '瓜达拉哈拉': { en: 'Guadalajara', ja: 'グアダラハラ', ko: '과달라하라', ru: 'Гвадалахара' },
  '蒙特雷': { en: 'Monterrey', ja: 'モンテレイ', ko: '몬테레이', ru: 'Монтеррей' },
  '安克雷奇': { en: 'Anchorage', ja: 'アンカレッジ', ko: '앵커리지', ru: 'Анкоридж' },
  '檀香山': { en: 'Honolulu', ja: 'ホノルル', ko: '호놀룰루', ru: 'Гонолулу' },

  '圣保罗': { en: 'São Paulo', ja: 'サンパウロ', ko: '상파울루', ar: 'ساو باولو', ru: 'Сан-Паулу' },
  '里约热内卢': { en: 'Rio de Janeiro', ja: 'リオデジャネイロ', ko: '리우데자네이루', ar: 'ريو دي جانيرو', ru: 'Рио-де-Жанейро' },
  '布宜诺斯艾利斯': { en: 'Buenos Aires', ja: 'ブエノスアイレス', ko: '부에노스아이레스', ar: 'بوينس آيرس', ru: 'Буэнос-Айрес' },
  '利马': { en: 'Lima', ja: 'リマ', ko: '리마', ar: 'ليما', ru: 'Лима' },
  '波哥大': { en: 'Bogotá', ja: 'ボゴタ', ko: '보고타', ar: 'بوغوتا', ru: 'Богота' },
  '圣地亚哥': { en: 'Santiago', ja: 'サンティアゴ', ko: '산티아고', ar: 'سانتياغو', ru: 'Сантьяго' },
  '贝洛奥里藏特': { en: 'Belo Horizonte', ja: 'ベロオリゾンテ', ko: '벨루오리존치', ru: 'Белу-Оризонти' },
  '巴西利亚': { en: 'Brasília', ja: 'ブラジリア', ko: '브라질리아', ru: 'Бразилиа' },
  '加拉加斯': { en: 'Caracas', ja: 'カラカス', ko: '카라카스', ru: 'Каракас' },
  '基多': { en: 'Quito', ja: 'キト', ko: '키토', ru: 'Кито' },

  // ================= Major Mountains =================
  '喜马拉雅山脉': { en: 'Himalayas', de: 'Himalaya', fr: 'Himalaya', es: 'Himalaya', ja: 'ヒマラヤ山脈', ko: '히말라야 산맥', ar: 'جبال الهيمالايا', ru: 'Гималаи', hi: 'हिमालय', th: 'เทือกเขาหิมาลัย' },
  '昆仑山脉': { en: 'Kunlun Mountains', de: 'Kunlun-Gebirge', fr: 'Monts Kunlun', es: 'Montes Kunlun', ja: '崑崙山脈', ko: '쿤룬 산맥', ru: 'Куньлунь' },
  '天山山脉': { en: 'Tian Shan', de: 'Tienschan', fr: 'Monts Tian', es: 'Tian Shan', ja: '天山山脈', ko: '톈산 산맥', ru: 'Тянь-Шань' },
  '秦岭': { en: 'Qinling Mountains', ja: '秦嶺山脈', ko: '친링 산맥', ru: 'Циньлин' },
  '阿尔泰山脉': { en: 'Altai Mountains', de: 'Altai', fr: 'Altaï', es: 'Montes Altái', ja: 'アルタイ山脈', ko: '알타이 산맥', ru: 'Алтай' },
  '乌拉尔山脉': { en: 'Ural Mountains', de: 'Ural', fr: 'Oural', es: 'Montes Urales', ja: 'ウラル山脈', ko: '우랄 산맥', ru: 'Уральские горы' },
  '阿尔卑斯山脉': { en: 'Alps', de: 'Alpen', fr: 'Alpes', es: 'Alpes', ja: 'アルプス山脈', ko: '알프스 산맥', ar: 'جبال الألب', ru: 'Альпы', it: 'Alpi', sv: 'Alperna', pl: 'Alpy' },
  '高加索山脉': { en: 'Caucasus', de: 'Kaukasus', fr: 'Caucase', es: 'Cáucaso', ja: 'コーカサス山脈', ko: '캅카스 산맥', ar: 'جبال القوقاز', ru: 'Кавказ' },
  '乞力马扎罗山': { en: 'Mt. Kilimanjaro', de: 'Kilimandscharo', fr: 'Kilimandjaro', es: 'Kilimanjaro', ja: 'キリマンジャロ', ko: '킬리만자로', ar: 'كليمنجارو', ru: 'Килиманджаро' },
  '落基山脉': { en: 'Rocky Mountains', de: 'Rocky Mountains', fr: 'Montagnes Rocheuses', es: 'Montañas Rocosas', ja: 'ロッキー山脈', ko: '로키 산맥', ar: 'جبال روكي', ru: 'Скалистые горы' },
  '安第斯山脉': { en: 'Andes', de: 'Anden', fr: 'Andes', es: 'Andes', ja: 'アンデス山脈', ko: '안데스 산맥', ar: 'جبال الأنديز', ru: 'Анды', sv: 'Anderna', pl: 'Andy' },
  '大分水岭': { en: 'Great Dividing Range', ja: 'グレートディバイディング山脈', ko: '그레이트디바이딩 산맥', ru: 'Большой Водораздельный хр.' },

  // ================= Major Rivers =================
  '长江': { en: 'Yangtze River', de: 'Jangtsekiang', fr: 'Yangtsé', es: 'Río Yangtsé', ja: '長江', ko: '양쯔강', ar: 'نهر اليانغتسي', ru: 'Янцзы', vi: 'Sông Dương Tử' },
  '黄河': { en: 'Yellow River', de: 'Gelber Fluss', fr: 'Fleuve Jaune', es: 'Río Amarillo', ja: '黄河', ko: '황허강', ar: 'النهر الأصفر', ru: 'Хуанхэ', vi: 'Sông Hoàng Hà' },
  '澜沧江-湄公河': { en: 'Mekong River', de: 'Mekong', fr: 'Mékong', es: 'Río Mekong', ja: 'メコン川', ko: '메콩강', ar: 'نهر ميكونغ', ru: 'Меконг', vi: 'Sông Mê Kông', th: 'แม่น้ำโขง' },
  '雅鲁藏布江': { en: 'Brahmaputra', ja: 'ブラマプトラ川', ko: '브라마푸트라강', ru: 'Брахмапутра', hi: 'ब्रह्मपुत्र' },
  '黑龙江': { en: 'Amur River', de: 'Amur', fr: 'Amour', es: 'Río Amur', ja: 'アムール川', ko: '아무르강', ru: 'Амур' },
  '恒河': { en: 'Ganges River', de: 'Ganges', fr: 'Gange', es: 'Río Ganges', ja: 'ガンジス川', ko: '갠지스강', ar: 'نهر الغانج', ru: 'Ганг', hi: 'गंगा' },
  '印度河': { en: 'Indus River', de: 'Indus', fr: 'Indus', es: 'Río Indo', ja: 'インダス川', ko: '인더스강', ar: 'نهر السند', ru: 'Инд', hi: 'सिंधु' },
  '鄂毕河': { en: 'Ob River', ja: 'オビ川', ko: '오비강', ru: 'Обь' },
  '叶尼塞河': { en: 'Yenisei River', ja: 'エニセイ川', ko: '예니세이강', ru: 'Енисей' },
  '勒拿河': { en: 'Lena River', ja: 'レナ川', ko: '레나강', ru: 'Лена' },
  '伏尔加河': { en: 'Volga River', de: 'Wolga', fr: 'Volga', es: 'Río Volga', ja: 'ヴォルガ川', ko: '볼가강', ar: 'نهر الفولغا', ru: 'Волга' },
  '多瑙河': { en: 'Danube River', de: 'Donau', fr: 'Danube', es: 'Río Danubio', ja: 'ドナウ川', ko: '다뉴브강', ar: 'نهر الدانوب', ru: 'Дунай', sv: 'Donau', pl: 'Dunaj' },
  '多瑙河 ': { en: 'Danube' },
  '尼罗河': { en: 'Nile River', de: 'Nil', fr: 'Nil', es: 'Río Nilo', ja: 'ナイル川', ko: '나일강', ar: 'نهر النيل', ru: 'Нил', sv: 'Nilen', pl: 'Nil', tr: 'Nil' },
  '刚果河': { en: 'Congo River', de: 'Kongo', fr: 'Fleuve Congo', es: 'Río Congo', ja: 'コンゴ川', ko: '콩고강', ar: 'نهر الكونغو', ru: 'Конго' },
  '亚马逊河': { en: 'Amazon River', de: 'Amazonas', fr: 'Amazone', es: 'Río Amazonas', ja: 'アマゾン川', ko: '아마존강', ar: 'نهر الأمازون', ru: 'Амазонка', pt: 'Rio Amazonas' },
  '密西西比河': { en: 'Mississippi River', ja: 'ミシシッピ川', ko: '미시시피강', ar: 'نهر المسيسيبي', ru: 'Миссисипи' },
  '墨累河': { en: 'Murray River', ja: 'マレー川', ko: '머레이강', ru: 'Муррей' },

  // ================= Major Countries (used in GDP, Commonwealth, Cuisine, Languages) =================
  '中国': { en: 'China', fr: 'Chine', es: 'China', ja: '中国', ko: '중국', ar: 'الصين', ru: 'Китай', it: 'Cina', sv: 'Kina', vi: 'Trung Quốc', pl: 'Chiny', hi: 'चीन', tr: 'Çin', th: 'จีน' },
  '美国': { en: 'United States', de: 'USA', fr: 'États-Unis', es: 'EE. UU.', ja: 'アメリカ', ko: '미국', ar: 'الولايات المتحدة', ru: 'США', it: 'Stati Uniti', sv: 'USA', pt: 'EUA', vi: 'Hoa Kỳ', pl: 'USA', hi: 'अमेरिका', tr: 'ABD', th: 'สหรัฐฯ' },
  '德国': { en: 'Germany', de: 'Deutschland', fr: 'Allemagne', es: 'Alemania', ja: 'ドイツ', ko: '독일', ar: 'ألمانيا', ru: 'Германия', it: 'Germania', sv: 'Tyskland', pt: 'Alemanha', vi: 'Đức', pl: 'Niemcy', hi: 'जर्मनी', tr: 'Almanya', nl: 'Duitsland', th: 'เยอรมนี' },
  '日本': { en: 'Japan', fr: 'Japon', es: 'Japón', ja: '日本', ko: '일본', ar: 'اليابان', ru: 'Япония', it: 'Giappone', pt: 'Japão', vi: 'Nhật Bản', pl: 'Japonia', hi: 'जापान', tr: 'Japonya', th: 'ญี่ปุ่น' },
  '印度': { en: 'India', de: 'Indien', fr: 'Inde', ja: 'インド', ko: '인도', ar: 'الهند', ru: 'Индия', sv: 'Indien', vi: 'Ấn Độ', pl: 'Indie', hi: 'भारत', tr: 'Hindistan', nl: 'India', th: 'อินเดีย' },
  '英国': { en: 'United Kingdom', de: 'Großbritannien', fr: 'Royaume-Uni', es: 'Reino Unido', ja: 'イギリス', ko: '영국', ar: 'المملكة المتحدة', ru: 'Великобритания', it: 'Regno Unito', sv: 'Storbritannien', pt: 'Reino Unido', vi: 'Anh', pl: 'Wielka Brytania', hi: 'यूके', tr: 'Birleşik Krallık', nl: 'VK', th: 'สหราชอาณาจักร' },
  '法国': { en: 'France', de: 'Frankreich', es: 'Francia', ja: 'フランス', ko: '프랑스', ar: 'فرنسا', ru: 'Франция', it: 'Francia', sv: 'Frankrike', pt: 'França', vi: 'Pháp', pl: 'Francja', hi: 'फ्रांस', tr: 'Fransa', nl: 'Frankrijk', th: 'ฝรั่งเศส' },
  '意大利': { en: 'Italy', de: 'Italien', fr: 'Italie', es: 'Italia', ja: 'イタリア', ko: '이탈리아', ar: 'إيطاليا', ru: 'Италия', it: 'Italia', sv: 'Italien', pt: 'Itália', vi: 'Ý', pl: 'Włochy', hi: 'इटली', tr: 'İtalya', nl: 'Italië', th: 'อิตาลี' },
  '巴西': { en: 'Brazil', de: 'Brasilien', fr: 'Brésil', es: 'Brasil', ja: 'ブラジル', ko: '브라질', ar: 'البرازيل', ru: 'Бразилия', it: 'Brasile', sv: 'Brasilien', pt: 'Brasil', pl: 'Brazylia', hi: 'ब्राज़ील', tr: 'Brezilya', nl: 'Brazilië', th: 'บราซิล' },
  '加拿大': { en: 'Canada', de: 'Kanada', ja: 'カナダ', ko: '캐나다', ar: 'كندا', ru: 'Канада', sv: 'Kanada', pt: 'Canadá', pl: 'Kanada', hi: 'कनाडा', tr: 'Kanada', th: 'แคนาดา' },
  '俄罗斯': { en: 'Russia', de: 'Russland', fr: 'Russie', es: 'Rusia', ja: 'ロシア', ko: '러시아', ar: 'روسيا', ru: 'Россия', sv: 'Ryssland', pt: 'Rússia', vi: 'Nga', pl: 'Rosja', hi: 'रूस', tr: 'Rusya', nl: 'Rusland', th: 'รัสเซีย' },
  '墨西哥': { en: 'Mexico', de: 'Mexiko', fr: 'Mexique', es: 'México', ja: 'メキシコ', ko: '멕시코', ar: 'المكسيك', ru: 'Мексика', pt: 'México', pl: 'Meksyk', tr: 'Meksika', th: 'เม็กซิโก' },
  '澳大利亚': { en: 'Australia', de: 'Australien', fr: 'Australie', ja: 'オーストラリア', ko: '호주', ar: 'أستراليا', ru: 'Австралия', sv: 'Australien', pt: 'Austrália', vi: 'Úc', pl: 'Australia', tr: 'Avustralya', nl: 'Australië', th: 'ออสเตรเลีย' },
  '韩国': { en: 'South Korea', de: 'Südkorea', fr: 'Corée du Sud', es: 'Corea del Sur', ja: '韓国', ko: '대한민국', ar: 'كوريا الجنوبية', ru: 'Южная Корея', pt: 'Coreia do Sul', vi: 'Hàn Quốc', pl: 'Korea Płd.', tr: 'Güney Kore', th: 'เกาหลีใต้' },
  '西班牙': { en: 'Spain', de: 'Spanien', fr: 'Espagne', es: 'España', ja: 'スペイン', ko: '스페인', ar: 'إسبانيا', ru: 'Испания', it: 'Spagna', sv: 'Spanien', pt: 'Espanha', vi: 'Tây Ban Nha', pl: 'Hiszpania', tr: 'İspanya', nl: 'Spanje', th: 'สเปน' },
  '印尼': { en: 'Indonesia', de: 'Indonesien', fr: 'Indonésie', ja: 'インドネシア', ko: '인도네시아', ar: 'إندونيسيا', ru: 'Индонезия', sv: 'Indonesien', pt: 'Indonésia', pl: 'Indonezja', tr: 'Endonezya', th: 'อินโดนีเซีย' },
  '印度尼西亚': { en: 'Indonesia', de: 'Indonesien', fr: 'Indonésie', ja: 'インドネシア', ko: '인도네시아', ar: 'إندونيسيا', ru: 'Индонезия', pt: 'Indonésia', th: 'อินโดนีเซีย' },
  '土耳其': { en: 'Turkey', de: 'Türkei', fr: 'Turquie', es: 'Turquía', ja: 'トルコ', ko: '튀르키예', ar: 'تركيا', ru: 'Турция', it: 'Turchia', sv: 'Turkiet', pt: 'Turquia', pl: 'Turcja', tr: 'Türkiye', nl: 'Turkije', th: 'ตุรกี' },
  '荷兰': { en: 'Netherlands', de: 'Niederlande', fr: 'Pays-Bas', es: 'Países Bajos', ja: 'オランダ', ko: '네덜란드', ar: 'هولندا', ru: 'Нидерланды', sv: 'Nederländerna', pt: 'Países Baixos', pl: 'Holandia', nl: 'Nederland', th: 'เนเธอร์แลนด์' },
  '沙特': { en: 'Saudi Arabia', de: 'Saudi-Arabien', fr: 'Arabie saoudite', es: 'Arabia Saudita', ja: 'サウジアラビア', ko: '사우디아라비아', ar: 'السعودية', ru: 'Саудовская Аравия', tr: 'Suudi Arabistan' },
  '瑞士': { en: 'Switzerland', de: 'Schweiz', fr: 'Suisse', es: 'Suiza', ja: 'スイス', ko: '스위스', ar: 'سويسرا', ru: 'Швейцария', it: 'Svizzera', sv: 'Schweiz', pl: 'Szwajcaria', nl: 'Zwitserland' },
  '波兰': { en: 'Poland', de: 'Polen', fr: 'Pologne', es: 'Polonia', ja: 'ポーランド', ko: '폴란드', ar: 'بولندا', ru: 'Польша', sv: 'Polen', pt: 'Polônia', pl: 'Polska', nl: 'Polen' },
  '瑞典': { en: 'Sweden', de: 'Schweden', fr: 'Suède', es: 'Suecia', ja: 'スウェーデン', ko: '스웨덴', ar: 'السويد', ru: 'Швеция', it: 'Svezia', sv: 'Sverige', pt: 'Suécia', pl: 'Szwecja', nl: 'Zweden' },
  '阿根廷': { en: 'Argentina', de: 'Argentinien', fr: 'Argentine', ja: 'アルゼンチン', ko: '아르헨티나', ar: 'الأرجنتين', ru: 'Аргентина', pl: 'Argentyna' },
  '泰国': { en: 'Thailand', fr: 'Thaïlande', es: 'Tailandia', ja: 'タイ', ko: '태국', ar: 'تايلاند', ru: 'Таиланд', vi: 'Thái Lan', pl: 'Tajlandia', th: 'ประเทศไทย' },
  '越南': { en: 'Vietnam', ja: 'ベトナム', ko: '베트남', ar: 'فيتنام', ru: 'Вьетнам', vi: 'Việt Nam', pl: 'Wietnam', th: 'เวียดนาม' },
  '埃及': { en: 'Egypt', de: 'Ägypten', fr: 'Égypte', es: 'Egipto', ja: 'エジプト', ko: '이집트', ar: 'مصر', ru: 'Египет', sv: 'Egypten', pt: 'Egito', pl: 'Egipt', tr: 'Mısır' },
  '南非': { en: 'South Africa', de: 'Südafrika', fr: 'Afrique du Sud', es: 'Sudáfrica', ja: '南アフリカ', ko: '남아프리카', ar: 'جنوب أفريقيا', ru: 'ЮАР', sv: 'Sydafrika', pt: 'África do Sul', pl: 'RPA' },
  '尼日利亚': { en: 'Nigeria', ja: 'ナイジェリア', ko: '나이지리아', ar: 'نيجيريا', ru: 'Нигерия' },
  '新西兰': { en: 'New Zealand', de: 'Neuseeland', fr: 'Nouvelle-Zélande', es: 'Nueva Zelanda', ja: 'ニュージーランド', ko: '뉴질랜드', ar: 'نيوزيلندا', ru: 'Новая Зеландия', sv: 'Nya Zeeland', pt: 'Nova Zelândia', pl: 'Nowa Zelandia' },
  '菲律宾': { en: 'Philippines', de: 'Philippinen', es: 'Filipinas', ja: 'フィリピン', ko: '필리핀', ar: 'الفلبين', ru: 'Филиппины', pl: 'Filipiny', th: 'ฟิลิปปินส์' },
  '马来西亚': { en: 'Malaysia', fr: 'Malaisie', es: 'Malasia', ja: 'マレーシア', ko: '말레이시아', ar: 'ماليزيا', ru: 'Малайзия', pl: 'Malezja', th: 'มาเลเซีย' },
  '巴基斯坦': { en: 'Pakistan', ja: 'パキスタン', ko: '파키스탄', ar: 'باكستان', ru: 'Пакистан' },
  '孟加拉国': { en: 'Bangladesh', ja: 'バングラデシュ', ko: '방글라데시', ar: 'بنغلاديش', ru: 'Бангладеш' },
  '伊朗': { en: 'Iran', ja: 'イラン', ko: '이란', ar: 'إيران', ru: 'Иран' },
  '以色列': { en: 'Israel', ja: 'イスラエル', ko: '이스라엘', ar: 'إسرائيل', ru: 'Израиль' },
  '阿联酋': { en: 'UAE', de: 'VAE', fr: 'EAU', es: 'EAU', ja: 'UAE', ko: '아랍에미리트', ar: 'الإمارات', ru: 'ОАЭ' },
  '挪威': { en: 'Norway', de: 'Norwegen', fr: 'Norvège', es: 'Noruega', ja: 'ノルウェー', ko: '노르웨이', ar: 'النرويج', ru: 'Норвегия', sv: 'Norge', pl: 'Norwegia' },
  '丹麦': { en: 'Denmark', de: 'Dänemark', fr: 'Danemark', es: 'Dinamarca', ja: 'デンマーク', ko: '덴마크', ar: 'الدنمارك', ru: 'Дания', sv: 'Danmark', pl: 'Dania' },
  '芬兰': { en: 'Finland', de: 'Finnland', fr: 'Finlande', es: 'Finlandia', ja: 'フィンランド', ko: '핀란드', ar: 'فنلندا', ru: 'Финляндия', sv: 'Finland', pl: 'Finlandia' },
  '奥地利': { en: 'Austria', de: 'Österreich', fr: 'Autriche', ja: 'オーストリア', ko: '오스트리아', ar: 'النمسا', ru: 'Австрия', sv: 'Österrike' },
  '比利时': { en: 'Belgium', de: 'Belgien', fr: 'Belgique', es: 'Bélgica', ja: 'ベルギー', ko: '벨기에', ar: 'بلجيكا', ru: 'Бельгия', nl: 'België', pl: 'Belgia' },
  '爱尔兰': { en: 'Ireland', de: 'Irland', fr: 'Irlande', es: 'Irlanda', ja: 'アイルランド', ko: '아일랜드', ar: 'أيرلندا', ru: 'Ирландия', sv: 'Irland', pl: 'Irlandia' },
  '葡萄牙': { en: 'Portugal', ja: 'ポルトガル', ko: '포르투갈', ar: 'البرتغال', ru: 'Португалия', pl: 'Portugalia' },
  '希腊': { en: 'Greece', de: 'Griechenland', fr: 'Grèce', es: 'Grecia', ja: 'ギリシャ', ko: '그리스', ar: 'اليونان', ru: 'Греция', sv: 'Grekland', pl: 'Grecja', tr: 'Yunanistan' },
  '乌克兰': { en: 'Ukraine', es: 'Ucrania', ja: 'ウクライナ', ko: '우크라이나', ar: 'أوكرانيا', ru: 'Украина', pl: 'Ukraina' },
  '智利': { en: 'Chile', ja: 'チリ', ko: '칠레', ar: 'تشيلي', ru: 'Чили' },
  '哥伦比亚': { en: 'Colombia', de: 'Kolumbien', fr: 'Colombie', ja: 'コロンビア', ko: '콜롬비아', ar: 'كولومبيا', ru: 'Колумбия' },
  '秘鲁': { en: 'Peru', fr: 'Pérou', es: 'Perú', ja: 'ペルー', ko: '페루', ar: 'بيرو', ru: 'Перу' },
  '肯尼亚': { en: 'Kenya', de: 'Kenia', ja: 'ケニア', ko: '케냐', ar: 'كينيا', ru: 'Кения' },
  '埃塞俄比亚': { en: 'Ethiopia', de: 'Äthiopien', fr: 'Éthiopie', es: 'Etiopía', ja: 'エチオピア', ko: '에티오피아', ar: 'إثيوبيا', ru: 'Эфиопия' },
  '摩洛哥': { en: 'Morocco', de: 'Marokko', fr: 'Maroc', es: 'Marruecos', ja: 'モロッコ', ko: '모로코', ar: 'المغرب', ru: 'Марокко' },
  '哈萨克斯坦': { en: 'Kazakhstan', de: 'Kasachstan', ja: 'カザフスタン', ko: '카자흐스탄', ar: 'كازاخستان', ru: 'Казахстан' },
  '冰岛': { en: 'Iceland', de: 'Island', fr: 'Islande', es: 'Islandia', ja: 'アイスランド', ko: '아이슬란드', ar: 'آيسلندا', ru: 'Исландия', sv: 'Island' },
  '缅甸': { en: 'Myanmar', ja: 'ミャンマー', ko: '미얀마', ar: 'ميانمار', ru: 'Мьянма', th: 'เมียนมา' },
  '斯里兰卡': { en: 'Sri Lanka', ja: 'スリランカ', ko: '스리랑카', ar: 'سريلانكا', ru: 'Шри-Ланка' },
  '尼泊尔': { en: 'Nepal', ja: 'ネパール', ko: '네팔', ar: 'نيبال', ru: 'Непал', hi: 'नेपाल' },
  '蒙古国': { en: 'Mongolia', de: 'Mongolei', fr: 'Mongolie', ja: 'モンゴル', ko: '몽골', ar: 'منغوليا', ru: 'Монголия' },
  '牙买加': { en: 'Jamaica', de: 'Jamaika', fr: 'Jamaïque', ja: 'ジャマイカ', ko: '자메이카', ar: 'جامايكا', ru: 'Ямайка' },
  '巴哈马': { en: 'Bahamas', ja: 'バハマ', ko: '바하마', ar: 'جزر البهاما', ru: 'Багамы' },
  '巴布亚新几内亚': { en: 'Papua New Guinea', ja: 'パプアニューギニア', ko: '파푸아뉴기니', ru: 'Папуа — Новая Гвинея' },
  '所罗门群岛': { en: 'Solomon Islands', ja: 'ソロモン諸島', ko: '솔로몬 제도', ru: 'Соломоновы Острова' },
  '斐济': { en: 'Fiji', ja: 'フィジー', ko: '피지', ru: 'Фиджи' },
  '坦桑尼亚': { en: 'Tanzania', ja: 'タンザニア', ko: '탄자니아', ar: 'تنزانيا', ru: 'Танзания' },
  '加纳': { en: 'Ghana', ja: 'ガーナ', ko: '가나', ar: 'غانا', ru: 'Гана' },
  '新加坡 ': { en: 'Singapore' },
  '捷克': { en: 'Czechia', de: 'Tschechien', fr: 'Tchéquie', ja: 'チェコ', ko: '체코', ru: 'Чехия', pl: 'Czechy' },
  '罗马尼亚': { en: 'Romania', de: 'Rumänien', fr: 'Roumanie', es: 'Rumania', ja: 'ルーマニア', ko: '루마니아', ru: 'Румыния' },
  '卡塔尔': { en: 'Qatar', de: 'Katar', ja: 'カタール', ko: '카타르', ar: 'قطر', ru: 'Катар' },
  '科威特': { en: 'Kuwait', ja: 'クウェート', ko: 'কুয়েত', ar: 'الكويت', ru: 'Кувейт' },
  '阿尔及利亚': { en: 'Algeria', de: 'Algerien', fr: 'Algérie', es: 'Argelia', ja: 'アルジェリア', ko: '알제리', ar: 'الجزائر', ru: 'Алжир' },
  '委内瑞拉': { en: 'Venezuela', ja: 'ベネズエラ', ko: '베네수엘라', ar: 'فنزويلا', ru: 'Венесуэла' },
  '厄瓜多尔': { en: 'Ecuador', ja: 'エクアドル', ko: '에콰도르', ar: 'الإكوادور', ru: 'Эквадор' },
  '乌拉圭': { en: 'Uruguay', ja: 'ウルグアイ', ko: '우루과이', ar: 'أوروغواي', ru: 'Уругвай' }
};

// Phrase & domain glossary (sorted longest-first at init) for translating thematic, ecology, cuisine, transport, religion, language & precip labels cleanly into English/International
const PHRASE_GLOSSARY_RAW: Array<[string, string]> = [
  // Time & Earthquake / Event phrases
  ['刚刚', 'Just now'],
  ['分钟前', 'm ago'],
  ['小时前', 'h ago'],
  ['天前', 'd ago'],
  ['深度', 'Depth '],
  ['深', 'Depth '],
  ['火山活动', 'Volcano'],
  ['野火', 'Wildfire'],
  ['强风暴', 'Storm'],
  ['海冰', 'Sea Ice'],
  ['自然事件', 'Natural Event'],

  // Ocean Currents
  ['黑潮(日本暖流)', 'Kuroshio Current (Warm)'],
  ['湾流(墨西哥湾暖流)', 'Gulf Stream (Warm)'],
  ['北大西洋暖流', 'N. Atlantic Drift (Warm)'],
  ['北太平洋暖流', 'N. Pacific Current (Warm)'],
  ['亲潮(千岛寒流)', 'Oyashio Current (Cold)'],
  ['加利福尼亚寒流', 'California Current (Cold)'],
  ['秘鲁(洪堡)寒流', 'Humboldt Current (Cold)'],
  ['本格拉寒流', 'Benguela Current (Cold)'],
  ['加那利寒流', 'Canary Current (Cold)'],
  ['拉布拉多寒流', 'Labrador Current (Cold)'],
  ['西风漂流(南极绕极流)', 'Antarctic Circumpolar (Cold)'],
  ['巴西暖流', 'Brazil Current (Warm)'],
  ['阿古拉斯暖流', 'Agulhas Current (Warm)'],
  ['东澳大利亚暖流', 'East Australian Current (Warm)'],
  ['西澳大利亚寒流', 'West Australian Current (Cold)'],
  ['北赤道暖流', 'N. Equatorial Current (Warm)'],
  ['南赤道暖流', 'S. Equatorial Current (Warm)'],
  ['赤道逆流', 'Equatorial Countercurrent'],
  ['索马里洋流', 'Somali Current'],
  ['阿拉斯加暖流', 'Alaska Current (Warm)'],
  ['暖流', 'Warm Current'],
  ['寒流', 'Cold Current'],

  // Commonwealth
  ['英国(联合王国)', 'United Kingdom'],
  ['英联邦核心·英王驻地', 'Commonwealth Core · Crown'],
  ['英联邦王国(共戴英王)', 'Commonwealth Realm'],
  ['英国海外领土', 'British Overseas Territory'],
  ['英联邦成员国(共和国)', 'Commonwealth Republic'],
  ['英联邦成员国(本土君主)', 'Commonwealth Monarchy'],
  ['英联邦成员国(苏丹)', 'Commonwealth Sultanate'],
  ['英联邦成员国(2021改共和)', 'Commonwealth Republic'],
  ['福克兰群岛(马岛)', 'Falkland Islands'],
  ['直布罗陀', 'Gibraltar'],
  ['百慕大', 'Bermuda'],
  ['开曼群岛', 'Cayman Islands'],
  ['英属维尔京群岛', 'British Virgin Is.'],
  ['圣赫勒拿/阿森松', 'St. Helena / Ascension'],
  ['皮特凯恩群岛', 'Pitcairn Islands'],
  ['伯利兹', 'Belize'],
  ['图瓦卢', 'Tuvalu'],
  ['安提瓜和巴布达', 'Antigua & Barbuda'],
  ['格林纳达', 'Grenada'],
  ['圣基茨和尼维斯', 'St. Kitts & Nevis'],
  ['圣卢西亚', 'St. Lucia'],
  ['圣文森特和格林纳丁斯', 'St. Vincent & Grenadines'],
  ['乌干达', 'Uganda'],
  ['赞比亚', 'Zambia'],
  ['博茨瓦纳', 'Botswana'],
  ['纳米比亚', 'Namibia'],
  ['毛里求斯', 'Mauritius'],
  ['塞浦路斯', 'Cyprus'],
  ['马耳他', 'Malta'],
  ['圭亚那', 'Guyana'],
  ['特立尼达和多巴哥', 'Trinidad & Tobago'],
  ['巴巴多斯', 'Barbados'],
  ['文莱', 'Brunei'],

  // World Languages
  ['汉语(普通话/官话)', 'Mandarin Chinese'],
  ['粤语/吴语/闽语区', 'Cantonese / Wu / Min'],
  ['缅甸语/藏缅语族', 'Burmese / Tibeto-Burman'],
  ['英语(北美核心区)', 'English (N. America)'],
  ['英语(英伦发源地)', 'English (UK)'],
  ['英语(澳新大洋洲)', 'English (Oceania)'],
  ['印地语/乌尔都语', 'Hindi / Urdu'],
  ['孟加拉语', 'Bengali'],
  ['西班牙语(拉美主力)', 'Spanish (Latin America)'],
  ['西班牙语(安第斯/南美)', 'Spanish (S. America)'],
  ['西班牙语(伊比利亚)', 'Spanish (Spain)'],
  ['葡萄牙语(巴西主力)', 'Portuguese (Brazil)'],
  ['法语(西欧核心)', 'French (Europe)'],
  ['法语(西非/中非法语区)', 'French (Africa)'],
  ['俄语(欧亚通用语)', 'Russian'],
  ['德语(德/奥/瑞)', 'German'],
  ['意大利语', 'Italian'],
  ['波兰语/西斯拉夫', 'Polish / W. Slavic'],
  ['波斯语(伊朗/阿富汗)', 'Persian (Farsi)'],
  ['阿拉伯语(中东/阿拉伯)', 'Arabic (Middle East)'],
  ['阿拉伯语(北非马格里布)', 'Arabic (N. Africa)'],
  ['豪萨语(西非通用语)', 'Hausa'],
  ['阿姆哈拉语/埃塞诸语', 'Amharic'],
  ['印尼语/马来语', 'Indonesian / Malay'],
  ['菲律宾语(他加禄语)', 'Filipino (Tagalog)'],
  ['斯瓦希里语(东非通用语)', 'Swahili'],
  ['约鲁巴语/伊博语', 'Yoruba / Igbo'],
  ['班图/祖鲁/科萨诸语', 'Bantu / Zulu'],
  ['日语', 'Japanese'],
  ['韩语/朝鲜语', 'Korean'],
  ['土耳其语', 'Turkish'],
  ['中亚突厥语(乌兹别克/哈萨克)', 'Central Asian Turkic'],
  ['泰米尔/泰卢固语(南印)', 'Tamil / Telugu'],
  ['越南语', 'Vietnamese'],
  ['泰语/老挝语', 'Thai / Lao'],
  ['汉藏语系', 'Sino-Tibetan'],
  ['印欧·日耳曼', 'Indo-European · Germanic'],
  ['印欧·印度语支', 'Indo-European · Indo-Aryan'],
  ['印欧·罗曼', 'Indo-European · Romance'],
  ['印欧·斯拉夫', 'Indo-European · Slavic'],
  ['印欧·伊朗语支', 'Indo-European · Iranian'],
  ['亚非语系', 'Afro-Asiatic'],
  ['南岛语系', 'Austronesian'],
  ['尼日尔-刚果', 'Niger-Congo'],
  ['日本语系', 'Japonic'],
  ['朝鲜语系', 'Koreanic'],
  ['突厥语族', 'Turkic'],
  ['达罗毗荼语系', 'Dravidian'],
  ['南亚语系', 'Austroasiatic'],
  ['壮侗语系', 'Kra-Dai'],

  // Religions
  ['基督教(天主教/新教)', 'Christianity'],
  ['天主教主导区', 'Catholicism'],
  ['东正教主导区', 'Eastern Orthodoxy'],
  ['伊斯兰教(逊尼/什叶)', 'Islam'],
  ['伊斯兰教(什叶派核心)', 'Shia Islam'],
  ['印度教核心区', 'Hinduism'],
  ['佛教(上座部/大乘/藏传)', 'Buddhism'],
  ['儒道佛融合文化圈', 'Confucian / Daoist / Buddhist'],
  ['神道教与佛教', 'Shinto & Buddhism'],
  ['犹太教圣地', 'Judaism'],
  ['传统本土信仰与基督教', 'Traditional & Christianity'],

  // Transport Corridors & Hubs
  ['中欧班列(亚欧大陆桥)', 'China-Europe Rail Express'],
  ['西伯利亚大铁路', 'Trans-Siberian Railway'],
  ['京广高铁', 'Beijing-Guangzhou HSR'],
  ['京沪高铁', 'Beijing-Shanghai HSR'],
  ['沪昆高铁', 'Shanghai-Kunming HSR'],
  ['京哈高铁', 'Beijing-Harbin HSR'],
  ['沿海高铁通道', 'China Coastal HSR'],
  ['沪汉蓉/沿江高铁', 'Yangtze River HSR'],
  ['青藏铁路', 'Qinghai-Tibet Railway'],
  ['中老泰铁路', 'China-Laos-Thailand Rail'],
  ['日本新干线', 'Shinkansen HSR'],
  ['韩国KTX高铁', 'Korea KTX HSR'],
  ['欧洲西线高铁(欧星/TGV/AVE)', 'Eurostar / TGV / AVE HSR'],
  ['欧洲中欧高铁(ICE/东方快车线)', 'Central Europe ICE Rail'],
  ['欧洲南北高铁(德-瑞-意)', 'Trans-Alpine HSR'],
  ['印度黄金四边形铁路', 'India Golden Quad Rail'],
  ['美国东北走廊与东岸铁路', 'US Northeast Corridor'],
  ['美国横贯东西铁路干线', 'US Transcontinental Rail'],
  ['美国南部货运铁路走廊', 'US Southern Rail Corridor'],
  ['加拿大太平洋铁路', 'Canadian Pacific Railway'],
  ['埃及尼罗河铁路', 'Egypt Nile Railway'],
  ['东非蒙内/坦赞铁路', 'Addis-Djibouti Rail'],
  ['蒙内与坦赞铁路干线', 'SGR & TAZARA Railways'],
  ['南非主干铁路', 'South Africa Main Rail'],
  ['澳洲印度洋-太平洋铁路', 'Indian Pacific Railway'],
  ['澳洲甘号南北铁路', 'The Ghan Railway'],
  ['泛美公路(北美段)', 'Pan-American Hwy (North)'],
  ['泛美公路(南美段)', 'Pan-American Hwy (South)'],
  ['巴西大西洋沿海高速(BR-101/116)', 'Brazil BR-101/116 Hwy'],
  ['美国I-90/I-80横贯洲际高速', 'US Interstate I-90/I-80'],
  ['美国I-10南部洲际高速', 'US Interstate I-10'],
  ['美国I-95东海岸高速', 'US Interstate I-95'],
  ['欧洲E40亚欧超级公路', 'European Route E40'],
  ['欧洲E15西欧南北高速', 'European Route E15'],
  ['欧洲E35中欧南北高速', 'European Route E35'],
  ['泛亚公路AH1(东京-伊斯坦布尔)', 'Asian Highway AH1'],
  ['中国G30连霍高速(横贯东西)', 'China G30 Expressway'],
  ['中国G318川藏/沪蓉公路', 'China G318 Highway'],
  ['中国G15沈海沿海高速', 'China G15 Coastal Hwy'],
  ['泛非4号公路(开罗-开普敦)', 'Trans-African Hwy 4'],
  ['泛非8号公路(拉各斯-蒙巴萨)', 'Trans-African Hwy 8'],
  ['北非沿海公路(TAH 1)', 'Trans-African Hwy 1'],
  ['澳大利亚1号环岛高速', 'Australia Highway 1'],
  ['中国米字形高铁心脏', 'China Central HSR Hub'],
  ['九省通衢铁水公枢纽', 'Central China Multi-Modal Hub'],
  ['北方高铁/高速总枢纽', 'North China Rail & Hwy Hub'],
  ['长三角铁路公路核心', 'Yangtze Delta Transport Hub'],
  ['华南高铁与公路枢纽', 'South China Transport Hub'],
  ['北美第一大铁路总枢纽', 'Largest N. America Rail Hub'],
  ['世界最繁忙轨道枢纽', 'Busiest Global Rail Hub'],
  ['西伯利亚大铁路起点', 'Trans-Siberian Rail Hub'],
  ['欧洲十字路网/ICE中枢', 'Central Europe ICE Hub'],
  ['法国TGV放射网核心', 'France TGV Hub'],
  ['杜伊斯堡/鹿特丹', 'Duisburg / Rotterdam'],

  // Precipitation Landmarks
  ['印度乞拉朋齐(世界雨极)', 'Cherrapunji (Wettest Pole)'],
  ['哥伦比亚乔科省(多雨极)', 'Choco, Colombia (Wettest)'],
  ['马来群岛/巴布亚雨带', 'Maritime Continent Rain Belt'],
  ['亚马孙热带雨林', 'Amazon Rainforest'],
  ['刚果盆地雨林', 'Congo Basin'],
  ['秦岭-淮河800mm湿润线', 'Qinling-Huaihe 800mm Line'],
  ['华南/台湾多雨区', 'South China / Taiwan'],
  ['日本太平洋沿岸', 'Japan Pacific Coast'],
  ['西欧温带海洋湿润区', 'West Europe Oceanic'],
  ['北美西北太平洋雨岸', 'Pacific NW Rain Coast'],
  ['智利阿塔卡马(世界旱极)', 'Atacama (Driest Pole)'],
  ['撒哈拉极旱核心', 'Sahara Hyper-Arid Core'],
  ['阿拉伯鲁卜哈利沙漠', 'Arabian Desert'],
  ['塔克拉玛干/中亚旱区', 'Taklamakan / Central Asia'],
  ['澳大利亚中西部旱区', 'Australian Outback'],
  ['纳米布/卡拉哈里旱区', 'Namib / Kalahari'],
  ['南极冰盖极地荒漠', 'Antarctic Polar Desert'],
  ['/年', '/yr'],

  // Chunyun & Tourism
  ['珠三角(广深莞)', 'Pearl River Delta'],
  ['长三角(沪苏杭)', 'Yangtze River Delta'],
  ['京津冀(京津)', 'Beijing-Tianjin-Hebei'],
  ['成渝双城圈', 'Chengdu-Chongqing'],
  ['核心迁出极', 'Major Outflow Hub'],
  ['北方迁出极', 'North Outflow Hub'],
  ['西部核心枢纽', 'West Hub'],
  ['第一返乡大省', 'Top Return Province'],
  ['主力返乡省', 'Major Return Province'],

  // Civilizations & Human Groups
  ['中华文明(黄河/长江)', 'Chinese Civilization'],
  ['美索不达米亚文明', 'Mesopotamia'],
  ['古埃及文明', 'Ancient Egypt'],
  ['古印度河/恒河文明', 'Indus Valley Civilization'],
  ['古希腊文明', 'Ancient Greece'],
  ['古罗马帝国', 'Roman Empire'],
  ['波斯帝国', 'Persian Empire'],
  ['阿拉伯黄金时代', 'Islamic Golden Age'],
  ['奥斯曼帝国', 'Ottoman Empire'],
  ['高棉吴哥文明', 'Khmer Empire'],
  ['玛雅文明', 'Maya Civilization'],
  ['阿兹特克文明', 'Aztec Empire'],
  ['印加帝国', 'Inca Empire'],
  ['工业革命发源地', 'Industrial Revolution'],
  ['近现代北美文明圈', 'Modern N. America'],
  ['东亚人群(黄种/东亚型)', 'East Asian'],
  ['东南亚人群(马来/南岛型)', 'Southeast Asian'],
  ['南亚人群(印度-雅利安/达罗毗荼)', 'South Asian'],
  ['西亚与北非人群(闪米特/波斯)', 'MENA (Middle East & N. Africa)'],
  ['西欧与北欧人群(欧罗巴型)', 'West & North European'],
  ['东欧与斯拉夫人群', 'East European / Slavic'],
  ['西非人群(尼日尔-刚果)', 'West African'],
  ['东非人群(班图/库希特)', 'East African'],
  ['北美多元融合人群', 'North American'],
  ['巴西多元融合人群', 'Brazilian'],

  // Common Units & Generic Words (applied last)
  ['全球', 'Global '],
  ['中国', 'China '],
  ['米饭/面/火锅', 'Rice/Noodles/Hotpot'],
  ['米饭/炖菜', 'Rice/Stew'],
  ['面食/烤肉', 'Noodles/Roast'],
  ['面食/馍类', 'Wheat/Flatbread'],
  ['米饭/面点', 'Rice/Dim Sum'],
  ['米饭/米制品', 'Rice/Dim Sum'],
  ['米饭/海鲜/面', 'Rice/Seafood/Noodles'],
  ['米饭/发酵菜', 'Rice/Fermented'],
  ['米饭/米粉', 'Rice/Rice Noodles'],
  ['面饼/咖喱', 'Flatbread/Curry'],
  ['烤肉/面饼', 'Kebab/Flatbread'],
  ['面包/炖菜', 'Bread/Stew'],
  ['面食/披萨', 'Pasta/Pizza'],
  ['玉米/豆类', 'Corn/Beans'],
  ['烤肉/面食', 'Asado/Pasta'],
  ['木薯/米饭', 'Cassava/Rice'],
  ['杂粮薄饼', 'Flatbread/Stew'],
  ['玉米/香蕉', 'Maize/Plantain'],
  ['亿人', '00M'],
  ['万人', '0K'],
  ['万t', '0Kt'],
  ['亿t', '00Mt'],
  ['万亿', 'T'],
  ['产', 'Prod:'],
  ['消', 'Cons:'],
  ['人', ''],
  ['前', 'BCE ']
];

// Build fast lookup for phrase replacements
const PHRASE_GLOSSARY = PHRASE_GLOSSARY_RAW.sort((a, b) => b[0].length - a[0].length);

const CACHE = new Map<string, string>();
const MAX_CACHE_SIZE = 10000;

function lookupExact(text: string, lang: string): string | null {
  const entry = EXACT[text];
  if (entry) return entry[lang] || entry.en;
  const en = ALL_EN[text];
  if (en) return en;
  return null;
}

function translateSegment(seg: string, lang: string): string {
  const trimmed = seg.trim();
  if (!trimmed || !/[\u4e00-\u9fff]/.test(trimmed)) return seg;

  const direct = lookupExact(trimmed, lang);
  if (direct) {
    return seg.replace(trimmed, direct);
  }

  // Try splitting on brackets/slashes/arrows only if whole segment wasn't an exact match
  const subTokens = trimmed.split(/(\s*\/\s*|\s*[\(\)\[\]]\s*|\s*→\s*)/);
  if (subTokens.length > 1) {
    let anySubHit = false;
    for (let i = 0; i < subTokens.length; i++) {
      if (i % 2 === 1) continue;
      const st = subTokens[i].trim();
      if (!st || !/[\u4e00-\u9fff]/.test(st)) continue;
      const m = lookupExact(st, lang);
      if (m) {
        subTokens[i] = subTokens[i].replace(st, m);
        anySubHit = true;
      } else if (st.includes(' ')) {
        const sp = translateSpaceParts(st, lang);
        if (sp !== st) {
          subTokens[i] = subTokens[i].replace(st, sp);
          anySubHit = true;
        }
      }
    }
    if (anySubHit) {
      const joined = subTokens.join('');
      return seg.replace(trimmed, applyGlossary(joined));
    }
  }

  // Handle space-separated pairs like "东北平原 6800万" or "珠三角/粤港澳 8600万" or "UAE $5500亿"
  if (trimmed.includes(' ')) {
    const sp = translateSpaceParts(trimmed, lang);
    if (sp !== trimmed) {
      return seg.replace(trimmed, applyGlossary(sp));
    }
  }

  return seg.replace(trimmed, applyGlossary(trimmed));
}

function translateSpaceParts(trimmed: string, lang: string): string {
  const parts = trimmed.split(/(\s+)/);
  let hit = false;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p || !/[\u4e00-\u9fff]/.test(p)) continue;
    const m = lookupExact(p, lang);
    if (m) {
      parts[i] = m;
      hit = true;
    }
  }
  return hit ? parts.join('') : trimmed;
}

function applyGlossary(s: string): string {
  if (!/[\u4e00-\u9fff]/.test(s)) return s;
  let out = s;
  // Format "$5500亿" -> "$550B", "1.1亿" -> "110M", "6800万" -> "68M"
  out = out.replace(/\$(\d+(?:\.\d+)?)亿/g, (_, n) => `$${Math.round(parseFloat(n) / 10)}B`);
  out = out.replace(/(\d+(?:\.\d+)?)亿/g, (_, n) => `${Math.round(parseFloat(n) * 100)}M`);
  out = out.replace(/(\d+(?:\.\d+)?)万/g, (_, n) => {
    const v = parseFloat(n);
    return v >= 100 ? `${+(v / 100).toFixed(1)}M` : `${Math.round(v * 10)}K`;
  });
  for (let i = 0; i < PHRASE_GLOSSARY.length; i++) {
    const [zh, en] = PHRASE_GLOSSARY[i];
    if (out.includes(zh)) {
      out = out.split(zh).join(en);
      if (!/[\u4e00-\u9fff]/.test(out)) break;
    }
  }
  return out;
}

/**
 * Translates any on-globe label into the selected UI language with O(1) memoization.
 */
export function trGlobe(text: string, lang?: string): string {
  if (!text || !lang || lang === 'zh-CN') return text;

  const cacheKey = `${lang}\0${text}`;
  const cached = CACHE.get(cacheKey);
  if (cached !== undefined) return cached;

  let result: string;

  if (lang === 'zh-TW') {
    result = toTraditionalZh(text);
  } else if (!/[\u4e00-\u9fff]/.test(text)) {
    result = text;
  } else {
    // 1. Direct exact match (full string)
    const exact = lookupExact(text, lang);
    if (exact) {
      result = exact;
    } else {
      // 2. Preserve leading emoji / icon / symbol prefix (e.g. "▲ ", "🦀 ", "🚄 ")
      let prefix = '';
      let body = text;
      const prefixMatch = body.match(/^([^\u4e00-\u9fffA-Za-z0-9$\-<~]+\s*)/);
      if (prefixMatch) {
        prefix = prefixMatch[1];
        body = body.slice(prefix.length);
      }

      const bodyExact = lookupExact(body, lang);
      if (bodyExact) {
        result = prefix + bodyExact;
      } else {
        // 3. Split on primary " · " delimiter first so keys containing "/" or "()" stay intact
        const tokens = body.split(/(\s+·\s+)/);
        for (let i = 0; i < tokens.length; i++) {
          if (i % 2 === 1) continue; // delimiter
          tokens[i] = translateSegment(tokens[i], lang);
        }
        result = prefix + applyGlossary(tokens.join(''));
      }
    }
  }

  if (CACHE.size > MAX_CACHE_SIZE) {
    CACHE.clear();
  }
  CACHE.set(cacheKey, result);
  return result;
}
