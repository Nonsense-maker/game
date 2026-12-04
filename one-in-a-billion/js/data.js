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

function historical({
  id, name, en, birth, death, region, place, period, occupation, domains, impact, archetype,
  talents, events, bio, sourceUrl, approximateDates = false,
}) {
  const base = ARCHETYPES[archetype] || ARCHETYPES.scholar;
  const stats = Object.fromEntries(STAT_KEYS.map((key, i) => [key, Math.max(16, Math.min(99, Math.round(base[i] + (i === 3 ? (impact - 72) * 0.24 : ((impact % 9) - 4)) )))]));
  return {
    personId: `real-${id}`, source: "historical", name, en, birthYear: birth, deathYear: death,
    lifespanYears: Math.max(1, death - birth), region, location: place, period, occupation,
    domains, impact, rarity: rarityForImpact(impact), stats, talents, events, bio,
    seed: hashString(id), generatorVersion: 0,
    sourceUrl: sourceUrl ?? `https://zh.wikipedia.org/wiki/${encodeURIComponent(name)}`,
    approximateDates,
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
  historical({id:"newton",name:"艾萨克·牛顿",en:"Isaac Newton",birth:1643,death:1727,region:"欧洲",place:"英格兰 · 林肯郡",period:"近代",occupation:"物理学家、数学家",domains:["科学","数学"],impact:98,archetype:"scientist",talents:[TALENT("数学推演","科学","UR"),TALENT("理论建构","科学","UR"),TALENT("观察实验","科学","SSR")],events:[[1643,"生于伍尔索普（公历）"],[1666,"集中研究数学、光学与运动问题"],[1687,"出版《自然哲学的数学原理》"],[1727,"卒于伦敦" ]],bio:"经典力学与微积分发展的关键人物之一。",sourceUrl:"https://newtonproject.ox.ac.uk/his-life-and-work-at-a-glance"}),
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

  // South Asia
  historical({
    id: "ashoka", name: "阿育王", en: "Ashoka", birth: -304, death: -232,
    region: "南亚", place: "孔雀王朝", period: "古代", occupation: "孔雀王朝君主",
    domains: ["政治", "历史"], impact: 89, archetype: "ruler", approximateDates: true,
    talents: [TALENT("公共治理", "政治", "UR"), TALENT("文告传播", "文学", "SSR")],
    events: [[-261, "约在这一时期征服羯陵伽"], [-250, "约在这一时期颁行刻于岩石和石柱的诏令"]],
    bio: "孔雀王朝统治者，现存石刻诏令记录了他推广道德规范与佛教的做法。生卒年为游戏所采用的约数。",
    sourceUrl: "https://whc.unesco.org/en/tentativelists/6803/",
  }),
  historical({
    id: "gandhi", name: "莫罕达斯·甘地", en: "Mohandas Gandhi", birth: 1869, death: 1948,
    region: "南亚", place: "印度 · 波尔本德尔", period: "现代", occupation: "独立运动领袖、律师",
    domains: ["社会", "政治"], impact: 96, archetype: "activist",
    talents: [TALENT("非暴力动员", "社交", "UR"), TALENT("沟通说服", "社交", "SSR")],
    events: [[1930, "从萨巴尔马蒂出发，发起食盐进军"], [1942, "参与发起退出印度运动"]],
    bio: "以非暴力抵抗与公民不服从闻名，对印度独立运动和其他地区的公民运动产生影响。",
    sourceUrl: "https://www.gandhiheritageportal.org/background-to-the-salt-satyagraha",
  }),
  historical({
    id: "tagore", name: "拉宾德拉纳特·泰戈尔", en: "Rabindranath Tagore", birth: 1861, death: 1941,
    region: "南亚", place: "英属印度 · 加尔各答", period: "近代", occupation: "诗人、作曲家、教育家",
    domains: ["文学", "音乐", "教育"], impact: 87, archetype: "writer",
    talents: [TALENT("诗歌创作", "文学", "UR"), TALENT("乐理创作", "艺术", "SSR"), TALENT("教育传承", "社交", "SSR")],
    events: [[1901, "在圣蒂尼克坦创办学校"], [1913, "获诺贝尔文学奖"]],
    bio: "孟加拉语诗人和跨领域创作者，作品涵盖诗歌、歌曲、小说与戏剧。他创办的学校后来发展为维斯瓦·巴拉蒂大学。",
    sourceUrl: "https://www.nobelprize.org/prizes/literature/1913/tagore/article/",
  }),
  historical({
    id: "ramanujan", name: "斯里尼瓦瑟·拉马努金", en: "Srinivasa Ramanujan", birth: 1887, death: 1920,
    region: "南亚", place: "英属印度 · 埃罗德", period: "近代", occupation: "数学家",
    domains: ["数学", "科学"], impact: 78, archetype: "scientist",
    talents: [TALENT("数论直觉", "科学", "UR"), TALENT("数学推演", "科学", "UR")],
    events: [[1913, "致信哈代并附上自己的数学结果"], [1918, "当选英国皇家学会会士"]],
    bio: "在数论、整数分拆和无穷级数方面留下大量成果，许多手稿在他去世后仍持续引发研究。",
    sourceUrl: "https://mathshistory.st-andrews.ac.uk/Biographies/Ramanujan/",
  }),
  historical({
    id: "jagadish-chandra-bose", name: "贾格迪什·钱德拉·博斯", en: "Jagadish Chandra Bose", birth: 1858, death: 1937,
    region: "南亚", place: "英属印度 · 孟加拉", period: "近代", occupation: "物理学家、实验科学家",
    domains: ["物理", "植物科学", "工程"], impact: 57, archetype: "scientist",
    talents: [TALENT("精密仪器", "工程", "SSR"), TALENT("观察实验", "科学", "SSR")],
    events: [[1895, "在加尔各答公开演示无线电波实验"], [1917, "创办博斯研究所"]],
    bio: "早期无线电波实验的重要参与者，后来开发精密仪器以测量植物的反应和生长。",
    sourceUrl: "https://www.jcbose.ac.in/history",
  }),
  historical({
    id: "kalpana-chawla", name: "卡尔帕娜·乔拉", en: "Kalpana Chawla", birth: 1962, death: 2003,
    region: "南亚", place: "印度 · 卡尔纳尔", period: "现代", occupation: "航空航天工程师、宇航员",
    domains: ["航天", "工程"], impact: 38, archetype: "engineer",
    talents: [TALENT("飞行操控", "工程", "SSR"), TALENT("空气动力建模", "工程", "SR")],
    events: [[1997, "首次执行航天任务，在 STS-87 中担任机械臂操作员"], [2003, "随哥伦比亚号执行 STS-107 任务，返航时遇难"]],
    bio: "首位进入太空的印度出生女性。成为宇航员之前，她曾参与复杂气流的计算机模拟研究。",
    sourceUrl: "https://www.nasa.gov/remembering-columbia-sts-107/",
  }),
  historical({
    id: "sarojini-naidu", name: "萨罗吉尼·奈杜", en: "Sarojini Naidu", birth: 1879, death: 1949,
    region: "南亚", place: "海得拉巴", period: "近代", occupation: "诗人、独立运动活动家",
    domains: ["文学", "政治", "社会"], impact: 55, archetype: "activist",
    talents: [TALENT("演说组织", "社交", "SSR"), TALENT("诗歌创作", "文学", "SR")],
    events: [[1925, "主持印度国民大会党坎普尔会议"], [1947, "获任联合省省督"]],
    bio: "以英语创作诗歌，并参与印度争取独立的政治运动。她是首位主持印度国民大会党会议的印度女性。",
    sourceUrl: "https://museumsofindia.gov.in/repository/record/vmh_kol-R3177-18169",
  }),

  // Southeast Asia
  historical({
    id: "jose-rizal", name: "何塞·黎刹", en: "José Rizal", birth: 1861, death: 1896,
    region: "东南亚", place: "菲律宾 · 卡兰巴", period: "近代", occupation: "医生、小说家、改革倡导者",
    domains: ["文学", "医学", "社会"], impact: 74, archetype: "writer",
    talents: [TALENT("叙事表达", "文学", "SSR"), TALENT("跨文化交流", "社交", "SSR")],
    events: [[1887, "出版小说《不许犯我》"], [1891, "出版小说《起义者》"], [1896, "在马尼拉被西班牙殖民当局处决"]],
    bio: "以小说揭露西班牙殖民时期菲律宾的社会问题，其写作成为菲律宾民族运动的重要思想资源。",
    sourceUrl: "https://philhistoricsites.nhcp.gov.ph/registry_database/jose-rizal-1861-1896-4/",
  }),
  historical({
    id: "kartini", name: "拉登·阿珍·卡蒂妮", en: "Raden Ajeng Kartini", birth: 1879, death: 1904,
    region: "东南亚", place: "荷属东印度 · 爪哇", period: "近代", occupation: "书信作者、女性教育倡导者",
    domains: ["文学", "教育", "社会"], impact: 61, archetype: "activist",
    talents: [TALENT("书信写作", "文学", "SSR"), TALENT("教育传承", "社交", "SSR")],
    events: [[1899, "开始与荷兰友人通信，讨论爪哇女性面临的教育限制"], [1903, "在爪哇参与开办面向女孩的课程"]],
    bio: "她关于教育与社会地位的书信在她去世后结集出版，影响了印度尼西亚关于女性教育的讨论。",
    sourceUrl: "https://www.unesco.org/en/memory-world/kartini-letters-and-archive-struggle-gender-equality",
  }),
  historical({
    id: "sukarno", name: "苏加诺", en: "Sukarno", birth: 1901, death: 1970,
    region: "东南亚", place: "荷属东印度 · 泗水", period: "现代", occupation: "独立运动领袖、总统",
    domains: ["政治", "外交"], impact: 76, archetype: "leader",
    talents: [TALENT("沟通说服", "社交", "SSR"), TALENT("政治统合", "政治", "SSR")],
    events: [[1945, "与穆罕默德·哈达共同发表印度尼西亚独立宣言"], [1955, "在万隆会议开幕时致辞"]],
    bio: "印度尼西亚独立运动领袖与首任总统，1955 年主持召开万隆会议的国家领导人之一。",
    sourceUrl: "https://anri.go.id/download/naskah-sumber-arsip-seri-presiden-ri-sukarno-1586395026",
  }),
  historical({
    id: "tunku-abdul-rahman", name: "东姑阿都拉曼", en: "Tunku Abdul Rahman", birth: 1903, death: 1990,
    region: "东南亚", place: "吉打 · 亚罗士打", period: "现代", occupation: "政治家、总理",
    domains: ["政治", "外交"], impact: 62, archetype: "leader",
    talents: [TALENT("外交斡旋", "政治", "SSR"), TALENT("谈判协作", "商业", "SSR")],
    events: [[1957, "宣布马来亚联合邦独立并出任首任总理"], [1963, "马来西亚成立后继续担任总理"]],
    bio: "马来亚联合邦独立谈判的主要代表，参与推动马来西亚联邦的成立。",
    sourceUrl: "https://www.perdana.org.my/pms-of-malaysia/tunku-abdul-rahman/",
  }),
  historical({
    id: "ho-chi-minh", name: "胡志明", en: "Hồ Chí Minh", birth: 1890, death: 1969,
    region: "东南亚", place: "越南 · 义安", period: "现代", occupation: "独立运动领袖、国家主席",
    domains: ["政治", "外交"], impact: 82, archetype: "leader",
    talents: [TALENT("政治统合", "政治", "SSR"), TALENT("团队组织", "社交", "SSR")],
    events: [[1941, "回到越南，参与组织越盟"], [1945, "在河内宣读独立宣言"]],
    bio: "越南独立运动的主要人物之一，1945 年起担任越南民主共和国国家主席。",
    sourceUrl: "https://btllang.mod.gov.vn/chu-tich-ho-chi-minh/tieu-su.html",
  }),
  historical({
    id: "nguyen-du", name: "阮攸", en: "Nguyễn Du", birth: 1765, death: 1820,
    region: "东南亚", place: "越南 · 升龙", period: "近代早期", occupation: "诗人、官员",
    domains: ["文学", "诗歌"], impact: 57, archetype: "writer",
    talents: [TALENT("诗体叙事", "文学", "SSR"), TALENT("语言洞察", "文学", "SSR")],
    events: [[1813, "出使清朝，旅途见闻后来收录于《北行杂录》"]],
    bio: "以喃字写成长篇叙事诗《金云翘传》，作品后来成为越南文学与民间吟诵的经典。",
    sourceUrl: "https://dsvh.gov.vn/di-tich-lich-su-khu-luu-niem-nguyen-du-huyen-nghi-xuan-tinh-ha-tinh-2963",
  }),
  historical({
    id: "sunthorn-phu", name: "顺通蒲", en: "Sunthorn Phu", birth: 1786, death: 1855,
    region: "东南亚", place: "暹罗 · 曼谷", period: "近代早期", occupation: "诗人、宫廷书记",
    domains: ["文学", "诗歌"], impact: 52, archetype: "writer",
    talents: [TALENT("诗体叙事", "文学", "SSR"), TALENT("旅行纪行", "文学", "SR")],
    events: [[1786, "生于暹罗"], [1855, "卒于曼谷"]],
    bio: "泰语诗人，创作长篇诗体故事《帕阿派玛尼》和多篇把旅途见闻写进韵文的作品。",
    sourceUrl: "https://digital.nlt.go.th/dlib/items/show/17475",
  }),

  // Oceania
  historical({
    id: "liliuokalani", name: "利留卡拉尼", en: "Liliʻuokalani", birth: 1838, death: 1917,
    region: "大洋洲", place: "夏威夷王国 · 檀香山", period: "近代", occupation: "夏威夷女王、作曲家",
    domains: ["政治", "音乐"], impact: 64, archetype: "ruler",
    talents: [TALENT("乐理创作", "艺术", "SSR"), TALENT("外交斡旋", "政治", "SR")],
    events: [[1891, "继位成为夏威夷女王"], [1893, "夏威夷王国政府遭推翻，女王被废黜"]],
    bio: "夏威夷王国最后一位君主。她创作了大量歌曲，其中包括《Aloha ʻOe》。",
    sourceUrl: "https://washingtonplace.hawaii.gov/queen-liliuokalani/",
  }),
  historical({
    id: "edmund-hillary", name: "埃德蒙·希拉里", en: "Edmund Hillary", birth: 1919, death: 2008,
    region: "大洋洲", place: "新西兰 · 奥克兰", period: "现代", occupation: "登山家、探险家",
    domains: ["登山", "探险", "公益"], impact: 73, archetype: "explorer",
    talents: [TALENT("高海拔适应", "体育", "SSR"), TALENT("极地导航", "工程", "SR")],
    events: [[1953, "与丹增·诺盖完成首次有记录的珠峰登顶"], [1958, "率队经陆路抵达南极点"]],
    bio: "新西兰登山与极地探险家。他也长期支持尼泊尔高山社区的教育和医疗项目。",
    sourceUrl: "https://nzhistory.govt.nz/culture/edmund-hillary/everest-to-south-pole",
  }),
  historical({
    id: "kate-sheppard", name: "凯特·谢泼德", en: "Kate Sheppard", birth: 1847, death: 1934,
    region: "大洋洲", place: "新西兰 · 基督城（主要活动地）", period: "近代", occupation: "选举权活动家",
    domains: ["社会", "政治"], impact: 59, archetype: "activist",
    talents: [TALENT("请愿组织", "社交", "SSR"), TALENT("演说组织", "社交", "SR")],
    events: [[1869, "移居新西兰"], [1893, "推动将女性选举权请愿书递交国会，新西兰在同年确立女性议会选举投票权"]],
    bio: "在新西兰推进女性选举权的主要组织者之一，善于通过报刊、演说和请愿串联各地团体。",
    sourceUrl: "https://nzhistory.govt.nz/people/kate-sheppard",
  }),
  historical({
    id: "te-puea-herangi", name: "特普埃阿·赫兰吉", en: "Te Puea Hērangi", birth: 1883, death: 1952,
    region: "大洋洲", place: "新西兰 · 怀卡托", period: "现代", occupation: "毛利社区领袖",
    domains: ["社会", "文化"], impact: 37, archetype: "leader",
    talents: [TALENT("社区建设", "社交", "SSR"), TALENT("资源整合", "商业", "SR")],
    events: [[1921, "带领社区在恩加鲁阿瓦希亚建设图朗阿瓦瓦埃会堂聚落"], [1929, "聚落的马希纳朗伊会堂落成"]],
    bio: "怀卡托毛利领袖，重建聚落和文化中心，并推动土地开发，为社区争取经济基础。",
    sourceUrl: "https://teara.govt.nz/en/biographies/3h17/herangi-te-kirihaehae-te-puea/print",
  }),
  historical({
    id: "albert-namatjira", name: "阿尔伯特·纳马吉拉", en: "Albert Namatjira", birth: 1902, death: 1959,
    region: "大洋洲", place: "澳大利亚 · 赫尔曼斯堡", period: "现代", occupation: "水彩画家",
    domains: ["艺术", "绘画"], impact: 45, archetype: "artist",
    talents: [TALENT("水彩风景", "艺术", "SSR"), TALENT("色彩观察", "艺术", "SR")],
    events: [[1938, "在墨尔本举办个人展览"], [1957, "获得当时联邦法律下允许他行使更多公民权利的豁免"]],
    bio: "西阿伦特人画家，以描绘澳大利亚中部山脉、河谷和桉树的水彩画闻名。",
    sourceUrl: "https://adb.anu.edu.au/lifesummary/namatjira-albert-elea-11217",
  }),
  historical({
    id: "david-unaipon", name: "戴维·尤奈庞", en: "David Unaipon", birth: 1872, death: 1967,
    region: "大洋洲", place: "澳大利亚 · 拉乌坎", period: "现代", occupation: "发明家、作家",
    domains: ["工程", "文学"], impact: 36, archetype: "engineer",
    talents: [TALENT("工艺改良", "工程", "SSR"), TALENT("口述传统整理", "文学", "SR")],
    events: [[1909, "为改良剪羊毛机的机械装置提交专利申请"], [1913, "向调查原住民事务的委员会陈述意见"]],
    bio: "南澳大利亚的恩加林杰里人发明家，曾改良剪羊毛器具并记录澳大利亚原住民故事。",
    sourceUrl: "https://archives.sa.gov.au/finding-information/discover-our-collection/stories-from-the-archive/david-unaipon-the-man-on-the-%2450-note",
  }),
  historical({
    id: "tupaia", name: "图帕伊亚", en: "Tupaia", birth: 1725, death: 1770,
    region: "大洋洲", place: "波利尼西亚 · 拉伊阿特阿岛", period: "近代早期", occupation: "航海家、祭司、翻译",
    domains: ["航海", "地理", "外交"], impact: 62, archetype: "explorer", approximateDates: true,
    talents: [TALENT("星象导航", "工程", "UR"), TALENT("跨文化交流", "社交", "SSR")],
    events: [[1769, "在塔希提登上奋进号，协助导航，并在新西兰参与翻译和沟通"], [1770, "在巴达维亚病逝"]],
    bio: "熟悉众多太平洋岛屿及其航路的波利尼西亚航海家，并参与绘制一幅记录岛屿位置的地图。生年约为 1725 年。",
    sourceUrl: "https://collections.tepapa.govt.nz/topic/10675",
  }),

  // South America
  historical({
    id: "simon-bolivar", name: "西蒙·玻利瓦尔", en: "Simón Bolívar", birth: 1783, death: 1830,
    region: "南美洲", place: "委内瑞拉 · 加拉加斯", period: "近代", occupation: "独立运动领袖、政治家",
    domains: ["政治", "历史"], impact: 91, archetype: "leader",
    talents: [TALENT("政治统合", "政治", "UR"), TALENT("公共演说", "社交", "SSR")],
    events: [[1815, "流亡期间写下《牙买加书简》"], [1819, "出任新成立的哥伦比亚共和国（后称大哥伦比亚）总统"]],
    bio: "西属南美独立运动的主要人物之一，参与建立后来被称为大哥伦比亚的共和国。",
    sourceUrl: "https://www.archivogeneral.gov.co/la-unesco-entrego-colombia-el-certificado-de-inscripcion-de-la-carta-de-jamaica",
  }),
  historical({
    id: "jose-de-san-martin", name: "何塞·德·圣马丁", en: "José de San Martín", birth: 1778, death: 1850,
    region: "南美洲", place: "拉普拉塔总督辖区 · 亚佩尤", period: "近代", occupation: "独立运动领袖",
    domains: ["政治", "历史"], impact: 78, archetype: "leader",
    talents: [TALENT("组织协调", "社交", "SSR"), TALENT("外交斡旋", "政治", "SR")],
    events: [[1817, "率领安第斯军越过山脉，进入智利"], [1821, "在利马宣布秘鲁独立"]],
    bio: "南美独立运动领袖，参与解放智利及秘鲁，并曾担任秘鲁护国公。",
    sourceUrl: "https://www.memoriachilena.gob.cl/602/w3-article-93425.html",
  }),
  historical({
    id: "gabriela-mistral", name: "加夫列拉·米斯特拉尔", en: "Gabriela Mistral", birth: 1889, death: 1957,
    region: "南美洲", place: "智利 · 维库尼亚", period: "现代", occupation: "诗人、教师、外交官",
    domains: ["文学", "教育", "外交"], impact: 73, archetype: "writer",
    talents: [TALENT("诗歌创作", "文学", "UR"), TALENT("教育传承", "社交", "SSR")],
    events: [[1922, "出版诗集《荒凉》，受邀前往墨西哥参与教育工作"], [1945, "获诺贝尔文学奖"]],
    bio: "以诗歌、教学和外交工作闻名，是第一位获得诺贝尔文学奖的拉丁美洲作家。",
    sourceUrl: "https://www.loc.gov/item/n50033817/gabriela-mistral-chile-1889-1957/",
  }),
  historical({
    id: "pablo-neruda", name: "巴勃罗·聂鲁达", en: "Pablo Neruda", birth: 1904, death: 1973,
    region: "南美洲", place: "智利 · 帕拉尔", period: "现代", occupation: "诗人、外交官",
    domains: ["文学", "外交"], impact: 75, archetype: "writer",
    talents: [TALENT("诗歌创作", "文学", "UR"), TALENT("叙事表达", "文学", "SSR")],
    events: [[1924, "出版《二十首情诗和一首绝望的歌》"], [1950, "出版长诗集《漫歌》"], [1971, "获诺贝尔文学奖"]],
    bio: "智利诗人。他既创作简明的抒情诗，也在《漫歌》中描绘拉丁美洲的自然与历史。",
    sourceUrl: "https://www.memoriachilena.gob.cl/602/w3-article-3638.html",
  }),
  historical({
    id: "santos-dumont", name: "阿尔贝托·桑托斯·杜蒙特", en: "Alberto Santos-Dumont", birth: 1873, death: 1932,
    region: "南美洲", place: "巴西 · 米纳斯吉拉斯州", period: "近代", occupation: "发明家、飞行先驱",
    domains: ["航空", "工程"], impact: 61, archetype: "engineer",
    talents: [TALENT("机械设计", "工程", "SSR"), TALENT("飞行操控", "工程", "SSR")],
    events: [[1901, "驾驶六号飞艇绕飞埃菲尔铁塔"], [1906, "在巴黎驾驶 14-bis 型飞机公开飞行"]],
    bio: "先后设计并试飞飞艇与早期动力飞机，在航空技术尚未定型的年代以公开演示检验设计。",
    sourceUrl: "https://atom-museurepublica.museus.gov.br/index.php/alberto-santos-dumont",
  }),
  historical({
    id: "machado-de-assis", name: "马沙多·德·阿西斯", en: "Machado de Assis", birth: 1839, death: 1908,
    region: "南美洲", place: "巴西 · 里约热内卢", period: "近代", occupation: "小说家、编剧",
    domains: ["文学", "戏剧"], impact: 64, archetype: "writer",
    talents: [TALENT("心理刻画", "文学", "SSR"), TALENT("叙事表达", "文学", "SSR")],
    events: [[1881, "以单行本出版《布拉斯·库巴斯死后的回忆》"], [1897, "参与创立巴西文学院并出任首任院长"]],
    bio: "以有距离感的叙事视角和人物心理描写闻名，是巴西葡萄牙语文学的重要作家。",
    sourceUrl: "https://www.academia.org.br/academicos/machado-de-assis/biografia",
  }),
  historical({
    id: "mercedes-sosa", name: "梅赛德斯·索萨", en: "Mercedes Sosa", birth: 1935, death: 2009,
    region: "南美洲", place: "阿根廷 · 图库曼", period: "现代", occupation: "歌手",
    domains: ["音乐", "民俗"], impact: 54, archetype: "artist",
    talents: [TALENT("民歌演唱", "艺术", "SSR"), TALENT("跨文化交流", "社交", "SR")],
    events: [[1965, "登上科斯金民俗音乐节主舞台"], [1982, "结束流亡后回到阿根廷举行演唱会"]],
    bio: "阿根廷民俗歌手和新歌运动的重要演唱者，长期演绎与推广拉丁美洲作词家和作曲家的作品。",
    sourceUrl: "https://www.argentina.gob.ar/node/384935",
  }),
  historical({
    id: "tupac-amaru-ii", name: "图帕克·阿马鲁二世", en: "Túpac Amaru II", birth: 1738, death: 1781,
    region: "南美洲", place: "秘鲁总督辖区 · 库斯科地区", period: "近代早期", occupation: "地方首领、起义领袖",
    domains: ["社会", "历史"], impact: 58, archetype: "leader", approximateDates: true,
    talents: [TALENT("团队组织", "社交", "SSR"), TALENT("沟通说服", "社交", "SR")],
    events: [[1780, "与米卡埃拉·巴斯蒂达斯领导反抗西班牙殖民统治的运动"], [1781, "在库斯科被处决"]],
    bio: "原名何塞·加夫列尔·孔多尔坎基。秘鲁史料对其生年有不同记载，本游戏以约 1738 年表示。",
    sourceUrl: "https://www.gob.pe/institucion/bnp/noticias/861957-bnp-recuerda-gesta-historica-de-tupac-amaru-ii",
  }),

  // Africa, North America, and West Asia
  historical({
    id: "wangari-maathai", name: "旺加里·马塔伊", en: "Wangari Maathai", birth: 1940, death: 2011,
    region: "非洲", place: "肯尼亚 · 涅里", period: "现代", occupation: "环境活动家、学者",
    domains: ["环境", "社会", "教育"], impact: 77, archetype: "activist",
    talents: [TALENT("社区动员", "社交", "UR"), TALENT("生态复育", "生活", "SSR")],
    events: [[1977, "发起绿带运动，把社区植树和妇女就业结合起来"], [2004, "获诺贝尔和平奖"]],
    bio: "肯尼亚绿带运动创办者，让妇女团体能通过植树恢复环境，并参与地方公共事务。",
    sourceUrl: "https://www.un.org/en/messengers-peace/wangari-maathai",
  }),
  historical({
    id: "miriam-makeba", name: "米丽娅姆·马凯巴", en: "Miriam Makeba", birth: 1932, death: 2008,
    region: "非洲", place: "南非 · 约翰内斯堡", period: "现代", occupation: "歌手、反种族隔离活动家",
    domains: ["音乐", "社会"], impact: 62, archetype: "artist",
    talents: [TALENT("声乐表现", "艺术", "SSR"), TALENT("跨文化交流", "社交", "SSR")],
    events: [[1963, "在联合国就南非种族隔离制度作证"], [1967, "歌曲《Pata Pata》在国际上广为流传"]],
    bio: "把南非歌曲带上国际舞台的歌手，也长期公开反对种族隔离制度。",
    sourceUrl: "https://sahistory.org.za/people/miriam-makeba",
  }),
  historical({
    id: "chinua-achebe", name: "奇努阿·阿契贝", en: "Chinua Achebe", birth: 1930, death: 2013,
    region: "非洲", place: "尼日利亚东南部", period: "现代", occupation: "小说家、评论家",
    domains: ["文学", "历史"], impact: 73, archetype: "writer",
    talents: [TALENT("叙事表达", "文学", "UR"), TALENT("文学评论", "文学", "SSR")],
    events: [[1958, "出版小说《瓦解》"], [2007, "获布克国际奖"]],
    bio: "尼日利亚作家，以小说《瓦解》书写伊博社会面对殖民扩张时的处境，影响了后来的非洲文学。",
    sourceUrl: "https://www.loc.gov/item/2021688176/",
  }),
  historical({
    id: "katherine-johnson", name: "凯瑟琳·约翰逊", en: "Katherine Johnson", birth: 1918, death: 2020,
    region: "北美洲", place: "美国 · 西弗吉尼亚州", period: "现代", occupation: "数学家、航天轨道分析员",
    domains: ["数学", "航天"], impact: 62, archetype: "scientist",
    talents: [TALENT("轨道计算", "科学", "UR"), TALENT("误差核验", "工程", "SSR")],
    events: [[1960, "与特德·斯科平斯基合作发表卫星轨道计算报告"], [1962, "复核约翰·格伦轨道飞行所需的计算结果"]],
    bio: "在美国航天计划中完成飞行轨迹和着陆位置的计算与核验，参与多个载人航天项目。",
    sourceUrl: "https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/",
  }),
  historical({
    id: "zitkala-sa", name: "齐特卡拉·莎", en: "Zitkála-Šá", birth: 1876, death: 1938,
    region: "北美洲", place: "美国 · 扬克顿达科他保留地", period: "近代", occupation: "作家、音乐家、原住民权利活动家",
    domains: ["文学", "音乐", "社会"], impact: 38, archetype: "activist",
    talents: [TALENT("口述传统整理", "文学", "SSR"), TALENT("乐理创作", "艺术", "SR")],
    events: [[1913, "合作完成歌剧《太阳舞》"], [1926, "参与创办美国印第安人全国委员会"]],
    bio: "扬克顿达科他作家，以文章、故事集和歌剧传承文化，并为美国原住民争取公民与选举权。",
    sourceUrl: "https://www.nps.gov/people/zitkala-sa.htm",
  }),
  historical({
    id: "al-jazari", name: "伊斯梅尔·贾扎里", en: "Ismail al-Jazari", birth: 1136, death: 1206,
    region: "西亚", place: "美索不达米亚 · 阿尔图格王朝", period: "中世纪", occupation: "工程师、机械著作者",
    domains: ["工程", "手工艺"], impact: 63, archetype: "engineer", approximateDates: true,
    talents: [TALENT("机械设计", "工程", "UR"), TALENT("图解表达", "艺术", "SSR")],
    events: [[1206, "向宫廷呈交记载水钟、提水装置等机械的著作"]],
    bio: "阿尔图格王朝时期的工程师，留下多种机械装置的图示和建造记录。生平资料有限，生卒年采用约数。",
    sourceUrl: "https://collection.sciencemuseumgroup.org.uk/people/cp52302/ismail-ibn-al-razzaz-al-jazari",
  }),
  historical({
    id: "mimar-sinan", name: "米马尔·锡南", en: "Mimar Sinan", birth: 1489, death: 1588,
    region: "西亚", place: "奥斯曼帝国 · 开塞利地区", period: "近代早期", occupation: "建筑师、工程师",
    domains: ["建筑", "工程"], impact: 70, archetype: "engineer", approximateDates: true,
    talents: [TALENT("建筑营造", "工程", "UR"), TALENT("结构设计", "工程", "SSR")],
    events: [[1557, "伊斯坦布尔的苏莱曼尼耶清真寺建成"], [1575, "约在这一年完成埃迪尔内的塞利米耶清真寺建筑群"]],
    bio: "奥斯曼帝国首席建筑师，主持设计清真寺、桥梁和公共建筑。生年有不同记载，游戏取 1489 年为约数。",
    sourceUrl: "https://whc.unesco.org/en/list/1366/",
  }),
];

export function hashStringForUI(value) { return hashString(value); }
