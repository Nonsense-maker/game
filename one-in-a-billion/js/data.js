export const RARITIES = ["N", "R", "SR", "SSR", "UR"];
export const RARITY_META = {
  N: { label: "寻常", color: "#828b85", className: "rarity-n" },
  R: { label: "稀有", color: "#5684a8", className: "rarity-r" },
  SR: { label: "史诗", color: "#8465aa", className: "rarity-sr" },
  SSR: { label: "传说", color: "#bd8a34", className: "rarity-ssr" },
  UR: { label: "不朽", color: "#ba5e71", className: "rarity-ur" },
};

// Five package tiers: card count and XP are per opened package.
export const PACKS = [
  { id: "daily", name: "日常见闻", icon: "✉", subtitle: "市井与旅途", cards: 1, xp: 1, color: "#859584", base: [66, 24, 8, 1.7, 0.3] },
  { id: "journey", name: "漫游手札", icon: "⌑", subtitle: "远方与新知", cards: 2, xp: 2, color: "#6386a0", base: [45, 32, 16, 5, 2] },
  { id: "archive", name: "旧日档案", icon: "▤", subtitle: "被记住的名字", cards: 3, xp: 5, color: "#8973a9", base: [28, 32, 24, 12, 4] },
  { id: "epic", name: "时代回响", icon: "✧", subtitle: "群星将要相遇", cards: 5, xp: 10, color: "#bf9a55", base: [12, 28, 30, 22, 8] },
  { id: "legend", name: "文明星火", icon: "✦", subtitle: "只此一生的传奇", cards: 1, xp: 20, color: "#b96878", base: [0, 10, 24, 38, 28] },
];

const ARCHETYPES = {
  ruler: [75, 76, 60, 82, 68, 72], scholar: [48, 94, 69, 80, 57, 58], artist: [59, 84, 74, 75, 65, 82], explorer: [80, 74, 72, 78, 77, 64], activist: [72, 80, 64, 79, 61, 69], scientist: [54, 97, 68, 84, 59, 61], writer: [55, 88, 74, 76, 63, 73], engineer: [68, 88, 67, 73, 71, 66], leader: [78, 79, 65, 83, 72, 70],
};
const STAT_KEYS = ["physical", "intelligence", "happiness", "fame", "luck", "appearance"];
const TALENT = (name, field, grade) => ({ name, field, grade });

function historical({ id, name, en, birth, death, region, place, period, occupation, domains, impact, archetype, talents, events, bio }) {
  const base = ARCHETYPES[archetype] || ARCHETYPES.scholar;
  const stats = Object.fromEntries(STAT_KEYS.map((key, i) => [key, Math.max(16, Math.min(99, Math.round(base[i] + (i === 3 ? (impact - 72) * 0.24 : ((impact % 9) - 4)) )))]));
  return {
    personId: `real-${id}`, source: "historical", name, en, birthYear: birth, deathYear: death,
    lifespanYears: Math.max(1, death - birth), region, location: place, period, occupation,
    domains, impact, rarity: rarityForImpact(impact), stats, talents, events, bio,
    seed: hashString(id), generatorVersion: 0,
    sourceUrl: `https://zh.wikipedia.org/wiki/${encodeURIComponent(name)}`,
  };
}

export function rarityForImpact(impact) {
  if (impact >= 85) return "UR";
  if (impact >= 65) return "SSR";
  if (impact >= 40) return "SR";
  if (impact >= 15) return "R";
  return "N";
}

export function hashString(text) {
  let hash = 2166136261;
  for (const char of String(text)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}

export const TALENT_BANK = [
  ["科学", "数学推演", "观察实验", "理论建构", "天象研判"], ["文学", "诗歌创作", "叙事表达", "语言洞察", "典籍整理"],
  ["艺术", "绘画构图", "造型表现", "乐理创作", "审美判断"], ["政治", "制度设计", "政治判断", "外交斡旋", "公共治理"],
  ["军事", "战术指挥", "战略规划", "后勤统筹", "临场应变"], ["商业", "市场判断", "谈判协作", "资源整合", "风险决策"],
  ["体育", "爆发耐力", "身体协调", "精准控制", "意志训练"], ["工程", "机械设计", "建筑营造", "工艺改良", "测绘规划"],
  ["社交", "沟通说服", "共情倾听", "团队组织", "跨文化交流"], ["生活", "农耕技艺", "烹饪手艺", "环境适应", "耐心照料"],
].flatMap(([field, ...names]) => names.map(name => ({ name, field })));

export const HISTORICAL_PEOPLE = [
  historical({id:"qin-shihuang",name:"秦始皇",en:"Qin Shi Huang",birth:-259,death:-210,region:"东亚",place:"秦 · 咸阳",period:"先秦",occupation:"政治家、秦朝建立者",domains:["政治","军事"],impact:98,archetype:"ruler",talents:[TALENT("政治统合","政治","UR"),TALENT("制度设计","政治","SSR"),TALENT("战略规划","军事","SSR")],events:[[-221,"统一六国，建立秦朝"],[-221,"推行郡县制与文字、度量衡改革"],[-210,"巡行途中病逝" ]],bio:"统一六国并建立秦朝的君主。游戏评级侧重其对中国早期帝国制度的深远影响。"}),
  historical({id:"confucius",name:"孔子",en:"Confucius",birth:-551,death:-479,region:"东亚",place:"鲁国 · 曲阜",period:"先秦",occupation:"思想家、教育家",domains:["哲学","教育"],impact:97,archetype:"scholar",talents:[TALENT("思想建构","文学","UR"),TALENT("教育传承","社交","SSR"),TALENT("语言洞察","文学","SSR")],events:[[-551,"生于鲁国"],[-500,"周游列国，传播其政治与伦理思想"],[-479,"卒于鲁国" ]],bio:"儒家学派的重要代表人物，长期影响东亚思想、教育与社会文化。"}),
  historical({id:"newton",name:"isaac-newton",en:"Isaac Newton",birth:1643,death:1727,region:"欧洲",place:"英格兰 · 林肯郡",period:"近代",occupation:"物理学家、数学家",domains:["科学","数学"],impact:98,archetype:"scientist",talents:[TALENT("数学推演","科学","UR"),TALENT("理论建构","科学","UR"),TALENT("观察实验","科学","SSR")],events:[[1643,"生于伍尔索普"],[1666,"集中研究数学、光学与运动问题"],[1687,"出版《自然哲学的数学原理》"],[1727,"卒于伦敦" ]],bio:"经典力学与微积分发展的关键人物之一。"}),
  historical({id:"einstein",name:"阿尔伯特·爱因斯坦",en:"Albert Einstein",birth:1879,death:1955,region:"欧洲",place:"德意志帝国 · 乌尔姆",period:"现代",occupation:"理论物理学家",domains:["科学","物理"],impact:99,archetype:"scientist",talents:[TALENT("理论创新","科学","UR"),TALENT("抽象思维","科学","UR"),TALENT("数学推演","科学","SSR")],events:[[1879,"生于乌尔姆"],[1905,"发表多篇改变物理学发展的论文"],[1921,"因光电效应研究获诺贝尔物理学奖"],[1955,"卒于普林斯顿" ]],bio:"提出狭义与广义相对论，对现代物理学和公众科学文化产生重要影响。"}),
  historical({id:"leonardo-da-vinci",name:"列奥纳多·达·芬奇",en:"Leonardo da Vinci",birth:1452,death:1519,region:"欧洲",place:"意大利 · 芬奇",period:"文艺复兴",occupation:"艺术家、工程构想者",domains:["艺术","工程","科学"],impact:96,archetype:"artist",talents:[TALENT("绘画构图","艺术","UR"),TALENT("机械设计","工程","SSR"),TALENT("观察实验","科学","SSR")],events:[[1452,"生于芬奇镇"],[1480,"在米兰从事艺术与工程工作"],[1503,"开始创作《蒙娜丽莎》"],[1519,"卒于法国昂布瓦斯" ]],bio:"以绘画、解剖观察、工程草图与跨领域创造闻名的文艺复兴代表人物。"}),
  historical({id:"ibn-sina",name:"伊本·西那",en:"Ibn Sina",birth:980,death:1037,region:"中亚",place:"布哈拉附近",period:"中世纪",occupation:"医学家、哲学家",domains:["医学","哲学"],impact:92,archetype:"scholar",talents:[TALENT("医学研究","科学","UR"),TALENT("逻辑推理","科学","SSR"),TALENT("典籍整理","文学","SSR")],events:[[980,"生于布哈拉附近"],[1025,"完成医学著作《医典》"],[1037,"卒于哈马丹" ]],bio:"波斯语文化圈的重要医学家与哲学家，《医典》长期影响欧亚医学教育。"}),
  historical({id:"marie-curie",name:"玛丽·居里",en:"Marie Curie",birth:1867,death:1934,region:"欧洲",place:"波兰 · 华沙",period:"近代",occupation:"物理学家、化学家",domains:["科学","化学"],impact:96,archetype:"scientist",talents:[TALENT("观察实验","科学","UR"),TALENT("理论建构","科学","SSR"),TALENT("意志训练","体育","SSR")],events:[[1867,"生于华沙"],[1903,"获诺贝尔物理学奖"],[1911,"获诺贝尔化学奖"],[1934,"卒于法国" ]],bio:"放射性研究的先驱，两度获得诺贝尔奖，开创了女性科学家的重要先例。"}),
  historical({id:"mansa-musa",name:"曼萨·穆萨",en:"Mansa Musa",birth:1280,death:1337,region:"非洲",place:"马里帝国",period:"中世纪",occupation:"马里帝国统治者",domains:["政治","商业"],impact:88,archetype:"ruler",talents:[TALENT("资源整合","商业","UR"),TALENT("公共治理","政治","SSR"),TALENT("外交斡旋","政治","SR")],events:[[1312,"成为马里帝国统治者"],[1324,"前往麦加朝觐，旅程引发广泛记载"],[1337,"卒年约为1337年" ]],bio:"14世纪马里帝国统治者，其朝觐与跨撒哈拉贸易使帝国进入更广阔的历史记忆。"}),
  historical({id:"li-bai",name:"李白",en:"Li Bai",birth:701,death:762,region:"东亚",place:"唐 · 碎叶 / 蜀地",period:"唐代",occupation:"诗人",domains:["文学","诗歌"],impact:78,archetype:"writer",talents:[TALENT("诗歌创作","文学","UR"),TALENT("语言洞察","文学","SSR"),TALENT("旅行适应","生活","SR")],events:[[701,"出生于唐代"],[742,"入长安供奉翰林"],[755,"安史之乱后辗转多地"],[762,"卒于当涂" ]],bio:"唐代诗人，以想象奔放、语言瑰丽的诗作在中国文学史上占有重要位置。"}),
  historical({id:"zheng-he",name:"郑和",en:"Zheng He",birth:1371,death:1433,region:"东亚",place:"明 · 云南 / 南京",period:"明代",occupation:"航海家、外交使者",domains:["航海","外交"],impact:78,archetype:"explorer",talents:[TALENT("远洋航行","工程","SSR"),TALENT("团队组织","社交","SSR"),TALENT("跨文化交流","社交","SSR")],events:[[1371,"生于云南"],[1405,"首次下西洋"],[1433,"第七次远航期间或之后去世" ]],bio:"明代远航与外交活动的重要组织者，船队多次往返印度洋沿岸。"}),
  historical({id:"neil-armstrong",name:"尼尔·阿姆斯特朗",en:"Neil Armstrong",birth:1930,death:2012,region:"北美洲",place:"美国 · 俄亥俄州",period:"现代",occupation:"飞行员、宇航员",domains:["航空","航天"],impact:79,archetype:"explorer",talents:[TALENT("飞行操控","工程","SSR"),TALENT("临场应变","军事","SSR"),TALENT("精准控制","体育","SR")],events:[[1930,"生于俄亥俄州"],[1969,"阿波罗11号任务中成为首位踏上月球的人"],[2012,"卒于俄亥俄州" ]],bio:"美国宇航员与试飞员，阿波罗11号任务指令长。"}),
  historical({id:"marco-polo",name:"马可·波罗",en:"Marco Polo",birth:1254,death:1324,region:"欧洲",place:"威尼斯共和国",period:"中世纪",occupation:"商人、旅行者",domains:["旅行","贸易"],impact:70,archetype:"explorer",talents:[TALENT("环境适应","生活","SSR"),TALENT("跨文化交流","社交","SR"),TALENT("叙事表达","文学","SR")],events:[[1254,"生于威尼斯"],[1271,"随家人向亚洲旅行"],[1298,"旅行经历被整理为文字"],[1324,"卒于威尼斯" ]],bio:"与横跨欧亚的旅行叙述联系紧密，其著作在欧洲传播了关于亚洲的见闻。"}),
  historical({id:"ada-lovelace",name:"阿达·洛芙莱斯",en:"Ada Lovelace",birth:1815,death:1852,region:"欧洲",place:"英国 · 伦敦",period:"近代",occupation:"数学家、早期计算思想者",domains:["数学","计算"],impact:72,archetype:"scientist",talents:[TALENT("数学推演","科学","SSR"),TALENT("抽象思维","科学","SSR"),TALENT("语言表达","文学","SR")],events:[[1815,"生于伦敦"],[1843,"为分析机撰写注释并描述算法"],[1852,"卒于伦敦" ]],bio:"其对巴贝奇分析机的注释常被视作早期计算机程序思想的重要案例。"}),
  historical({id:"rumi",name:"鲁米",en:"Rumi",birth:1207,death:1273,region:"西亚",place:"巴尔赫 / 科尼亚",period:"中世纪",occupation:"诗人、神学家",domains:["文学","哲学"],impact:73,archetype:"writer",talents:[TALENT("诗歌创作","文学","UR"),TALENT("共情倾听","社交","SR"),TALENT("思想建构","文学","SR")],events:[[1207,"生于巴尔赫"],[1244,"与沙姆斯相遇，创作风格出现转折"],[1273,"卒于科尼亚" ]],bio:"波斯语诗人和思想家，其诗歌在波斯语世界及更广区域持续流传。"}),
  historical({id:"frida-kahlo",name:"弗里达·卡罗",en:"Frida Kahlo",birth:1907,death:1954,region:"北美洲",place:"墨西哥 · 科约阿坎",period:"现代",occupation:"画家",domains:["艺术","绘画"],impact:69,archetype:"artist",talents:[TALENT("造型表现","艺术","SSR"),TALENT("叙事表达","文学","SR"),TALENT("意志训练","体育","SR")],events:[[1907,"生于墨西哥城"],[1938,"在纽约举办个人展览"],[1954,"卒于墨西哥城" ]],bio:"墨西哥画家，以自画像和融合个人经历、民间文化的视觉语言著称。"}),
  historical({id:"hokusai",name:"葛饰北斋",en:"Katsushika Hokusai",birth:1760,death:1849,region:"东亚",place:"日本 · 江户",period:"江户时代",occupation:"浮世绘画家",domains:["艺术","版画"],impact:68,archetype:"artist",talents:[TALENT("绘画构图","艺术","SSR"),TALENT("工艺改良","工程","SR"),TALENT("意志训练","体育","SR")],events:[[1760,"生于江户"],[1831,"出版《富岳三十六景》"],[1849,"卒于江户" ]],bio:"日本江户时代画家与版画家，其作品对日本及欧洲艺术产生影响。"}),
  historical({id:"al-khwarizmi",name:"花拉子米",en:"Al-Khwarizmi",birth:780,death:850,region:"西亚",place:"阿拔斯王朝 · 巴格达",period:"中世纪",occupation:"数学家、天文学家",domains:["数学","天文学"],impact:61,archetype:"scientist",talents:[TALENT("数学推演","科学","UR"),TALENT("典籍整理","文学","SSR"),TALENT("天象研判","科学","SSR")],events:[[780,"生年约为780年"],[820,"在巴格达从事数学与天文研究"],[850,"卒年约为850年" ]],bio:"代数学著作在数学史上影响深远，“算法”等词的历史也与其名字相关。"}),
  historical({id:"wang-zhenyi",name:"王贞仪",en:"Wang Zhenyi",birth:1768,death:1797,region:"东亚",place:"清 · 江宁",period:"清代",occupation:"天文学家、数学家、诗人",domains:["科学","数学","文学"],impact:54,archetype:"scientist",talents:[TALENT("天象研判","科学","SSR"),TALENT("数学推演","科学","SR"),TALENT("诗歌创作","文学","SR")],events:[[1768,"生于江宁"],[1790,"撰写天文学与数学相关作品"],[1797,"卒于江宁" ]],bio:"清代学者，研究天文学、数学并从事诗歌创作。"}),
  historical({id:"ibn-battuta",name:"伊本·白图泰",en:"Ibn Battuta",birth:1304,death:1368,region:"非洲",place:"摩洛哥 · 丹吉尔",period:"中世纪",occupation:"旅行家、法学家",domains:["旅行","法律"],impact:59,archetype:"explorer",talents:[TALENT("环境适应","生活","SSR"),TALENT("叙事表达","文学","SR"),TALENT("跨文化交流","社交","SR")],events:[[1304,"生于丹吉尔"],[1325,"开始远行朝觐"],[1355,"旅行经历由伊本·朱扎伊整理"],[1368,"卒年约为1368年" ]],bio:"其旅行范围横跨北非、西亚、南亚等地，留下重要旅行记述。"}),
  historical({id:"harriet-tubman",name:"哈丽雅特·塔布曼",en:"Harriet Tubman",birth:1822,death:1913,region:"北美洲",place:"美国 · 马里兰州",period:"近代",occupation:"废奴主义者、社会活动家",domains:["社会","历史"],impact:62,archetype:"activist",talents:[TALENT("临场应变","军事","SSR"),TALENT("勇气与毅力","社交","SSR"),TALENT("团队组织","社交","SR")],events:[[1822,"生于马里兰州"],[1850,"协助被奴役者经地下铁路逃离"],[1863,"在美国内战期间参与军事行动"],[1913,"卒于纽约州" ]],bio:"美国废奴运动的重要人物，曾多次协助被奴役者逃离奴役。"}),
  historical({id:"bashō",name:"松尾芭蕉",en:"Matsuo Bashō",birth:1644,death:1694,region:"东亚",place:"日本 · 伊贺",period:"江户时代",occupation:"俳人",domains:["文学","旅行"],impact:53,archetype:"writer",talents:[TALENT("诗歌创作","文学","SSR"),TALENT("观察实验","科学","SR"),TALENT("环境适应","生活","SR")],events:[[1644,"生于伊贺"],[1689,"踏上《奥之细道》旅程"],[1694,"卒于大阪" ]],bio:"日本江户时代俳人，推动俳谐文学发展并留下旅行纪行。"}),
  historical({id:"nzinga",name:"恩津加女王",en:"Queen Nzinga",birth:1583,death:1663,region:"非洲",place:"恩东戈与马塔姆巴王国",period:"近代早期",occupation:"统治者、外交家",domains:["政治","外交"],impact:63,archetype:"leader",talents:[TALENT("外交斡旋","政治","SSR"),TALENT("战略规划","军事","SSR"),TALENT("政治判断","政治","SR")],events:[[1583,"生于恩东戈王国"],[1624,"成为恩东戈统治者"],[1631,"在马塔姆巴延续统治与外交"],[1663,"卒于马塔姆巴" ]],bio:"中西非历史上的统治者，以外交与军事策略应对葡萄牙殖民扩张。"}),
  historical({id:"tesla",name:"尼古拉·特斯拉",en:"Nikola Tesla",birth:1856,death:1943,region:"欧洲",place:"奥地利帝国 · 斯米连",period:"近代",occupation:"发明家、电气工程师",domains:["工程","科学"],impact:64,archetype:"engineer",talents:[TALENT("机械设计","工程","SSR"),TALENT("理论创新","科学","SSR"),TALENT("抽象思维","科学","SR")],events:[[1856,"生于斯米连"],[1888,"交流电动机相关专利与工作受到关注"],[1891,"展示特斯拉线圈"],[1943,"卒于纽约" ]],bio:"电气工程与交流电系统发展的重要发明家。"}),
  historical({id:"rabia-al-adawiyya",name:"拉比娅·巴士里",en:"Rabi'a al-Adawiyya",birth:717,death:801,region:"西亚",place:"巴士拉",period:"中世纪",occupation:"苏菲派诗人与神秘主义者",domains:["文学","哲学"],impact:46,archetype:"writer",talents:[TALENT("诗歌创作","文学","SR"),TALENT("思想建构","文学","SR")],events:[[717,"生年约为717年"],[801,"卒年约为801年" ]],bio:"早期苏菲传统中受到记忆的女性宗教人物，生平细节在后世记述中存在差异。"}),
  historical({id:"mary-anning",name:"玛丽·安宁",en:"Mary Anning",birth:1799,death:1847,region:"欧洲",place:"英国 · 莱姆里吉斯",period:"近代",occupation:"化石采集者、古生物学先驱",domains:["科学","地质"],impact:37,archetype:"scientist",talents:[TALENT("观察实验","科学","SSR"),TALENT("环境适应","生活","SR"),TALENT("典籍整理","文学","R")],events:[[1799,"生于莱姆里吉斯"],[1811,"参与发现重要鱼龙化石"],[1823,"发现近乎完整的蛇颈龙化石"],[1847,"卒于莱姆里吉斯" ]],bio:"英国化石采集者，其发现为古生物学研究提供重要材料。"}),
  historical({id:"sappho",name:"萨福",en:"Sappho",birth:-630,death:-570,region:"欧洲",place:"古希腊 · 莱斯博斯岛",period:"古典时代",occupation:"诗人",domains:["文学","诗歌"],impact:38,archetype:"writer",talents:[TALENT("诗歌创作","文学","SSR"),TALENT("乐理创作","艺术","SR")],events:[[-630,"生年约为公元前7世纪"],[-600,"创作抒情诗歌"],[-570,"卒年约为公元前6世纪" ]],bio:"古希腊抒情诗传统中最著名的诗人之一，作品多以残篇流传。"}),
  historical({id:"yaasantewaa",name:"雅阿·阿桑蒂娃",en:"Yaa Asantewaa",birth:1840,death:1921,region:"非洲",place:"阿散蒂帝国 · 埃吉苏",period:"近代",occupation:"政治领袖",domains:["政治","军事"],impact:34,archetype:"leader",talents:[TALENT("团队组织","社交","SSR"),TALENT("战略规划","军事","SR"),TALENT("政治判断","政治","SR")],events:[[1840,"生于阿散蒂地区"],[1900,"领导阿散蒂抵抗运动"],[1921,"卒于塞舌尔" ]],bio:"阿散蒂历史上的政治领袖，1900年抵抗运动中的重要人物。"}),
  historical({id:"ban-zhao",name:"班昭",en:"Ban Zhao",birth:45,death:116,region:"东亚",place:"东汉 · 扶风",period:"东汉",occupation:"史学家、文学家",domains:["历史","文学"],impact:36,archetype:"scholar",talents:[TALENT("典籍整理","文学","SSR"),TALENT("叙事表达","文学","SR"),TALENT("教育传承","社交","SR")],events:[[45,"生于东汉扶风"],[92,"参与完成《汉书》相关编纂工作"],[116,"卒年约为116年" ]],bio:"东汉史学家与文学家，参与《汉书》编纂并留下多种著述。"}),
  historical({id:"bessie-coleman",name:"贝西·科尔曼",en:"Bessie Coleman",birth:1892,death:1926,region:"北美洲",place:"美国 · 德克萨斯州",period:"现代",occupation:"飞行员",domains:["航空","体育"],impact:33,archetype:"explorer",talents:[TALENT("飞行操控","工程","SSR"),TALENT("意志训练","体育","SSR"),TALENT("沟通说服","社交","SR")],events:[[1892,"生于德克萨斯州"],[1921,"取得飞行执照"],[1926,"飞行事故中去世" ]],bio:"美国早期黑人女性飞行员，曾赴法国学习并取得飞行执照。"}),
  historical({id:"zheng-banqiao",name:"郑板桥",en:"Zheng Banqiao",birth:1693,death:1765,region:"东亚",place:"清 · 兴化",period:"清代",occupation:"画家、书法家、诗人",domains:["艺术","文学"],impact:29,archetype:"artist",talents:[TALENT("绘画构图","艺术","SSR"),TALENT("书法表现","艺术","SR"),TALENT("诗歌创作","文学","SR")],events:[[1693,"生于兴化"],[1736,"中进士，后任地方官"],[1765,"卒于兴化" ]],bio:"清代书画家与文学家，以兰竹画、书法和诗作闻名。"}),
  historical({id:"morse",name:"塞缪尔·莫尔斯",en:"Samuel Morse",birth:1791,death:1872,region:"北美洲",place:"美国 · 马萨诸塞州",period:"近代",occupation:"发明家、画家",domains:["工程","艺术"],impact:38,archetype:"engineer",talents:[TALENT("工艺改良","工程","SSR"),TALENT("机械设计","工程","SR"),TALENT("绘画构图","艺术","R")],events:[[1791,"生于马萨诸塞州"],[1837,"展示电报系统"],[1844,"发送著名电报信息"],[1872,"卒于纽约" ]],bio:"电报技术发展中的重要发明者之一，莫尔斯电码以其姓氏命名。"}),
  historical({id:"hypatia",name:"希帕提娅",en:"Hypatia",birth:355,death:415,region:"非洲",place:"罗马治下的亚历山大城",period:"古代晚期",occupation:"数学家、哲学家",domains:["数学","哲学"],impact:42,archetype:"scholar",talents:[TALENT("数学推演","科学","SSR"),TALENT("教育传承","社交","SR"),TALENT("逻辑推理","科学","SSR")],events:[[355,"生于亚历山大城"],[400,"在亚历山大讲授哲学与数学"],[415,"遇害于亚历山大城" ]],bio:"古代晚期亚历山大城的数学家与哲学教师，生平记载有限且部分来自后世。"}),
  historical({id:"pachacuti",name:"帕查库特克",en:"Pachacuti",birth:1418,death:1471,region:"南美洲",place:"印加帝国 · 库斯科",period:"前哥伦布时期",occupation:"印加统治者",domains:["政治","工程"],impact:67,archetype:"ruler",talents:[TALENT("政治统合","政治","SSR"),TALENT("建筑营造","工程","SSR"),TALENT("资源整合","商业","SR")],events:[[1438,"成为印加统治者"],[1450,"推动帝国扩张与库斯科城市建设"],[1471,"卒年约为1471年" ]],bio:"印加历史上的重要统治者，传统记述将帝国扩张与行政重组同其统治联系起来。"}),
  historical({id:"sundiata-keita",name:"松迪亚塔·凯塔",en:"Sundiata Keita",birth:1217,death:1255,region:"非洲",place:"曼丁地区",period:"中世纪",occupation:"马里帝国建立者",domains:["政治","军事"],impact:66,archetype:"leader",talents:[TALENT("政治统合","政治","SSR"),TALENT("战略规划","军事","SSR"),TALENT("团队组织","社交","SR")],events:[[1217,"生年约为1217年"],[1235,"基里纳战役后成为曼丁地区重要统治者"],[1255,"卒年约为1255年" ]],bio:"曼丁口述传统中的重要英雄人物，与马里帝国的建立历史相关。"}),
  historical({id:"sojourner-truth",name:"索杰纳·特鲁思",en:"Sojourner Truth",birth:1797,death:1883,region:"北美洲",place:"美国 · 纽约州",period:"近代",occupation:"废奴主义者、演讲者",domains:["社会","文学"],impact:59,archetype:"activist",talents:[TALENT("沟通说服","社交","SSR"),TALENT("共情倾听","社交","SR"),TALENT("意志训练","体育","SR")],events:[[1797,"生于纽约州"],[1843,"开始以索杰纳·特鲁思之名活动"],[1851,"在俄亥俄州发表演讲"],[1883,"卒于密歇根州" ]],bio:"美国废奴与妇女权利运动中的演讲者和活动家。"}),
];

export function hashStringForUI(value) { return hashString(value); }
