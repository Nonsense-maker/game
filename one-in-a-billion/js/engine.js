import { HISTORICAL_PEOPLE, PACKS, RARITIES, RARITY_META, TALENT_BANK, hashString, rarityForImpact } from "./data.js?v=1.20";
import { getThemeCandidates } from "./themes.js?v=1.20";

const CENTRAL_ASIAN_NAMES = {
  "费尔干纳谷地": ["Amina", "Hasan", "Maryam", "Sabir", "Yusuf", "Zaynab"],
  "塔拉斯河谷": ["Aibek", "Aigul", "Altynai", "Asan", "Ermek", "Tilek"],
  "帕米尔山麓": ["Dilshod", "Farida", "Karim", "Murad", "Nargis", "Rahim"],
};

const SOUTHEAST_ASIAN_NAMES = {
  "红河三角洲": () => `${pick(["Đỗ", "Lê", "Phạm", "Trần", "Vũ"])} ${pick(["An", "Hòa", "Lan", "Mai", "Nghĩa", "Tâm"])}`,
  "湄南河平原": () => pick(["Bua", "Daeng", "Kaeo", "Noi", "Sai", "Thong"]),
  "苏门答腊西岸": () => pick(["Aminah", "Hawa", "Jamilah", "Rahma", "Salim", "Zainal"]),
};

const REGIONS = [
  {name:"东亚", places:["江南水乡","关中平原","京都城下","朝鲜半岛南部"], eras:[[-700,-200,"先秦"],[200,900,"古代王朝"],[960,1640,"宋元明时期"],[1650,1910,"近代王朝"],[1911,2000,"近现代"]], jobs:["农人","织工","木匠","药师","抄书人","船工","陶匠","村塾先生","商贩"]},
  {name:"南亚", places:["恒河平原","德干高原","印度洋港口"], eras:[[-500,300,"古代王朝"],[300,1200,"中世纪诸国"],[1200,1800,"近代王朝"],[1800,2000,"近现代"]], jobs:["织工","农人","商旅","医者","乐师","石匠","书记员"]},
  {name:"西亚", places:["巴格达城郊","波斯高原","地中海东岸"], eras:[[500,1000,"早期王朝"],[1000,1500,"中世纪"],[1500,1900,"近代"],[1900,2000,"现代"]], jobs:["学徒抄写员","商旅","制陶匠","草药师","织工","天文观测者","面包师"]},
  {name:"非洲", places:["尼日尔河畔","东非高原","撒哈拉商道","西非海岸"], eras:[[700,1200,"古代王国"],[1200,1800,"中世纪诸国"],[1800,1950,"近代"],[1950,2000,"现代"]], jobs:["农人","铁匠","纺织者","商旅","鼓手","牧人","陶匠"]},
  {name:"欧洲", places:["莱茵河谷","地中海港口","喀尔巴阡山麓","英伦乡村"], eras:[[100,700,"古代晚期"],[700,1400,"中世纪"],[1400,1800,"文艺复兴与近代"],[1800,2000,"现代"]], jobs:["面包师","学徒工匠","农人","印刷工","助产士","钟表匠","船员"]},
  {name:"北美洲", places:["五大湖沿岸","阿巴拉契亚山麓","墨西哥高原","加勒比海岛屿"], eras:[[900,1500,"前哥伦布时期"],[1500,1800,"殖民时期"],[1800,2000,"近现代"]], jobs:["农人","渔民","木匠","教师","陶匠","商贩","护理者"]},
  {name:"南美洲", places:["安第斯山麓","亚马孙河支流","太平洋海岸"], eras:[[900,1500,"前哥伦布时期"],[1500,1800,"殖民时期"],[1800,2000,"近现代"]], jobs:["织工","农人","陶匠","渔民","矿工","药师","乐师"]},
  {name:"大洋洲", places:["南太平洋岛屿","澳大利亚东岸","珊瑚海沿岸"], eras:[[1200,1700,"古代社群"],[1700,1900,"近代"],[1900,2000,"现代"]], jobs:["渔民","织者","航海者","木匠","农人","故事讲述者"]},
  {
    name: "中亚",
    places: Object.keys(CENTRAL_ASIAN_NAMES),
    eras: [[1450, 1599, "15 至 16 世纪"], [1600, 1799, "近代早期"], [1800, 1930, "近代"]],
    jobs: ["牧人", "农人", "织工", "陶匠", "商贩", "木匠", "草药师", "抄书人"],
  },
  {
    name: "东南亚",
    places: Object.keys(SOUTHEAST_ASIAN_NAMES),
    eras: [[1450, 1599, "15 至 16 世纪"], [1600, 1799, "近代早期"], [1800, 1930, "近代"]],
    jobs: ["农人", "渔民", "织工", "陶匠", "船工", "木匠", "商贩", "草药师"],
  },
];
const EAST_FAMILY = ["林","沈","顾","陆","陈","柳","周","苏","许","叶","杜","秦","宋","白","韩","江"];
const EAST_GIVEN = ["阿莲","明远","小满","知夏","秋禾","安生","云舒","青禾","月宁","文秀","守义","玉成","兰生","春桃","景行","阿遥"];
const WEST_GIVEN = ["Mira","Elias","Nadia","Tomas","Lea","Amir","Sana","Mateo","Rosa","Idris","Lina","Noor","Milan","Asha"];
const WEST_FAMILY = ["Varga","Moreau","Okoro","Costa","Petrov","Rahman","Mensah","Duarte","Bello","Santos","Kovac","Diallo"];
const REGION_NAMES = {
  "东亚":()=>`${pick(EAST_FAMILY)}${pick(EAST_GIVEN)}`,
  "南亚":()=>`${pick(["Asha","Kiran","Meera","Arun","Leela","Dev","Anaya","Ravi","Saira","Nalin"])} ${pick(["Devi","Rao","Sen","Das","Kaur","Iyer","Shah","Patel"])}`,
  "西亚":()=>`${pick(["Layla","Omar","Samira","Farid","Mina","Yusuf","Darya","Amir"])} ${pick(["Haddad","Karimi","Nouri","Saleh","Rahimi","Aziz"])}`,
  "非洲":()=>`${pick(["Amina","Kofi","Zuri","Amara","Nia","Kwame","Sefu","Lela","Tariq","Imani"])} ${pick(["Mensah","Okafor","Diallo","Ndlovu","Kamau","Bello"])}`,
  "欧洲":()=>`${pick(WEST_GIVEN)} ${pick(WEST_FAMILY)}`,
  "北美洲":()=>`${pick(["Elena","James","Rosa","Noah","Maya","Samuel","Iris","Luis"])} ${pick(["Rivera","Brooks","Walker","Santiago","Miller","Reed"])}`,
  "南美洲":()=>`${pick(["Lucía","Mateo","Inés","Rafael","Camila","Tomás","Ana","Diego"])} ${pick(["Silva","Costa","Paredes","Gomes","Rojas","Almeida"])}`,
  "大洋洲":()=>`${pick(["Mara","Tane","Aroha","Noa","Kiri","Matiu","Lani","Talia"])} ${pick(["Te Rangi","Moana","Rere","Vai","Afa","Kealoha"])}`,
  "中亚": place => pick(CENTRAL_ASIAN_NAMES[place]),
  "东南亚": place => SOUTHEAST_ASIAN_NAMES[place](),
};

function pick(items) { return items[Math.floor(Math.random() * items.length)]; }
function int(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function weightedPick(items, weights) { let n = Math.random() * weights.reduce((a,b)=>a+b,0); for (let i=0;i<items.length;i++){ n-=weights[i]; if(n<0)return items[i]; } return items.at(-1); }
function clamp(value,min=10,max=99){return Math.max(min,Math.min(max,Math.round(value)));}

export function experienceNeeded(level) { return 80 + Math.max(0, level - 1) * 25; }

export function effectiveOdds(pack, level) {
  const uplift = Math.max(0, level - 1);
  const weights = pack.base.map((weight, i) => {
    const multipliers = [Math.max(.42,1-uplift*.013),Math.max(.68,1-uplift*.006),1+uplift*.003,1+uplift*.012,1+uplift*.026];
    return weight * multipliers[i];
  });
  const total = weights.reduce((a,b)=>a+b,0);
  return weights.map(weight => total ? weight / total * 100 : 0);
}

export function getThemeRoster(pack, level) {
  const odds = effectiveOdds(pack, level);
  const roster = [];
  for (let i = RARITIES.length - 1; i >= 0; i--) {
    if (odds[i] <= 0) continue;
    const candidates = getThemeCandidates(pack.themeRegion, RARITIES[i]);
    for (const person of candidates) {
      roster.push({ person, chance: odds[i] / candidates.length });
    }
  }
  return roster;
}

export function rollRarity(pack, level) {
  const odds = effectiveOdds(pack, level);
  const n = Math.random() * 100;
  let total = 0;
  for (let i=0;i<RARITIES.length;i++){ total += odds[i]; if(n < total) return RARITIES[i]; }
  // Percentages can sum to just under 100 because of floating-point rounding.
  const lastAvailable = odds.findLastIndex(chance => chance > 0);
  if (lastAvailable === -1) throw new Error("这款卡包暂无可抽取人物。");
  return RARITIES[lastAvailable];
}

export function createRandomPerson(rarity = "N") {
  const region = pick(REGIONS);
  const place = pick(region.places);
  const era = pick(region.eras);
  const birthYear = int(era[0], era[1]);
  const lifespanYears = int(47, 93);
  const impactRanges = {N:[1,14], R:[15,39], SR:[40,64], SSR:[65,84], UR:[85,100]};
  const impact = int(...(impactRanges[rarity] || impactRanges.N));
  const personId = `gen-${crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}`;
  const occupation = pick(region.jobs);
  const family = familyForJob(occupation);
  const base = archetypeForJob(occupation);
  const stats = {
    physical:clamp(base[0]+int(-18,18)), intelligence:clamp(base[1]+int(-17,19)),
    happiness:clamp(base[2]+int(-20,18)), fame:clamp(impact*.67+int(-5,8)), luck:clamp(45+int(-35,42)),
    appearance:clamp(57+int(-27,34)),
  };
  const names = TALENT_BANK.filter(t => t.field === family);
  const chosen = shuffle([...names,...TALENT_BANK.filter(t=>t.field!==family)]).slice(0, int(2,4));
  const gradeWeights = [23,36,26,12,3];
  const talents = chosen.map(t => ({...t,grade:weightedPick(RARITIES,gradeWeights)}));
  const moment1 = int(Math.max(4,Math.floor(lifespanYears*.18)),Math.max(5,Math.floor(lifespanYears*.5)));
  const moment2 = int(Math.max(moment1+4,Math.floor(lifespanYears*.56)),Math.max(moment1+5,lifespanYears-3));
  const name = REGION_NAMES[region.name](place);
  return {
    personId,source:"generated",name,birthYear,deathYear:birthYear+lifespanYears,lifespanYears,
    region:region.name,location:`${era[2]} · ${place}`,period:era[2],occupation,
    domains:[family,"生活"],impact,rarity:rarityForImpact(impact),stats,talents,
    events:[[birthYear,`出生于${region.name}`],[birthYear+moment1,`开始以${occupation}谋生，也逐渐承担起家庭与社区责任`],[birthYear+moment2,`将多年经验传给后辈，留下属于自己的生活印记`],[birthYear+lifespanYears,`人生止于${birthYear+lifespanYears}年`]],
    bio:`${name}，${era[2]}生活在${region.name}的${place}，以${occupation}为生。人生经历、愿望与能力均由生成器创作；其稀有度来自游戏内的历史影响力评分。`,
    wish:pick(["让家人过上安稳的日子","把一门手艺传给下一代","去更远的地方看看","留下值得记住的作品","在风雨中照料好邻里"]),
    seed:hashString(personId),generatorVersion:2,
  };
}

function shuffle(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function familyForJob(job){if(/织|陶|木|铁|工匠|工艺|匠/.test(job))return "工程";if(/教|抄|书记|学者/.test(job))return "文学";if(/商|旅/.test(job))return "商业";if(/药|医|护理/.test(job))return "科学";if(/牧|渔|农|照料/.test(job))return "生活";if(/航|船/.test(job))return "工程";if(/乐师|故事/.test(job))return "艺术";return "生活";}
function archetypeForJob(job){if(/农|渔|牧|照料/.test(job))return [65,50,63];if(/书|教|观测|医|抄/.test(job))return [46,72,55];if(/商|旅/.test(job))return [58,62,59];if(/航|铁|矿/.test(job))return [75,55,53];return [57,60,58];}

export function encounterPerson(rarity, knownPeople = []) {
  const historic = HISTORICAL_PEOPLE.filter(person => person.rarity === rarity);
  const generated = knownPeople.filter(person => person.source === "generated" && person.rarity === rarity);
  // A familiar generated life may return so its separate age cards can become true duplicates.
  if (generated.length && Math.random() < .23) return {...pick(generated),reused:true};
  const historicalChance = {N:0,R:.5,SR:.72,SSR:.9,UR:.94}[rarity] || 0;
  if (historic.length && Math.random() < historicalChance) return {...pick(historic),reused:true};
  return createRandomPerson(rarity);
}

export function ageSlice(person) {
  const totalMonths = Math.max(12, (person.lifespanYears || Math.max(1,(person.deathYear-person.birthYear))) * 12);
  const ageMonths = Math.floor(Math.random() * totalMonths);
  return {ageMonths,ageYears:Math.floor(ageMonths/12)};
}

export function drawCard(person, packId) {
  const {ageMonths,ageYears} = ageSlice(person);
  return {cardId:crypto.randomUUID?.() || `card-${Date.now()}-${Math.random().toString(36).slice(2)}`,personId:person.personId,ageMonths,ageYears,packId,obtainedAt:Date.now(),artSeed:Math.floor(Math.random()*0x7fffffff),favorite:false,locked:false};
}

export function openingReward(rarity) { return {N:3,R:6,SR:15,SSR:40,UR:100}[rarity] || 0; }
export function recyclingReward(rarity) { return {N:2,R:5,SR:12,SSR:30,UR:80}[rarity] || 0; }
export function pickLevelPack() { return weightedPick(PACKS,[38,29,18,11,4]); }

export function recyclableCards(cards) {
  const versions = new Map();
  for (const card of cards) {
    const key = `${card.personId}:${card.ageYears}`;
    if (!versions.has(key)) versions.set(key, []);
    versions.get(key).push(card);
  }
  return [...versions.values()].flatMap(group => {
    group.sort((a, b) => a.obtainedAt - b.obtainedAt || a.cardId.localeCompare(b.cardId));
    return group.slice(1).filter(card => !card.favorite && !card.locked);
  });
}

export function grantPackSupply(currentState, packId, amount) {
  const pack=PACKS.find(item=>item.id===packId);
  if(!pack)throw new Error("找不到这种卡包。");
  const quantity=Math.floor(Number(amount));
  if(!Number.isFinite(quantity)||quantity<1||quantity>99999)throw new Error("补给数量必须在 1 至 99,999 之间。");
  const next=structuredClone(currentState);
  next.inventory[pack.id]=(next.inventory[pack.id]||0)+quantity;
  next.updatedAt=Date.now();
  return next;
}

export function trackVersionTap(tapCount) {
  const count=tapCount+1;
  return count>=7?{count:0,unlocked:true}:{count,unlocked:false};
}

export function processPackOpening(currentState, knownPeople, pack) {
  if((currentState.inventory?.[pack.id]||0)<1)throw new Error("这类卡包暂时没有库存。");
  const next=structuredClone(currentState);
  next.inventory[pack.id]=Math.max(0,(next.inventory[pack.id]||0)-1);
  const map=new Map(knownPeople.map(person=>[person.personId,person]));
  const newPeople=[],newCards=[],encounters=[];let gainedCoins=0;
  for(let i=0;i<pack.cards;i++){
    const rarity = rollRarity(pack, next.level);
    let person = pack.themeRegion
      ? pick(getThemeCandidates(pack.themeRegion, rarity))
      : encounterPerson(rarity, [...map.values()]);
    if (!person) throw new Error("这款主题卡包暂无可抽取人物。");
    const wasKnown=map.has(person.personId);person={...person};delete person.reused;
    if(!wasKnown){map.set(person.personId,person);newPeople.push(person);}
    const card=drawCard(person,pack.id);card.rarity=person.rarity;
    const previousRecord = next.discovered[person.personId];
    const previousAges = previousRecord?.ageVersions ?? [];
    const discovery = !previousRecord ? "person" : previousAges.includes(card.ageYears) ? null : "age";
    newCards.push(card);encounters.push({card,person,discovery});gainedCoins+=openingReward(person.rarity);
    const record=previousRecord||{firstSeen:Date.now(),source:person.source,rarity:person.rarity};
    record.ageVersions=[...new Set([...previousAges,card.ageYears])].sort((a,b)=>a-b);
    record.lastAgeYears=card.ageYears;record.lastSeen=Date.now();next.discovered[person.personId]=record;
  }
  next.coins=(next.coins||0)+gainedCoins;next.openedPacks=(next.openedPacks||0)+1;
  next.xp=(next.xp||0)+pack.xp;next.totalXP=(next.totalXP||0)+pack.xp;
  const levelUps=[];
  while(next.xp>=experienceNeeded(next.level)){
    next.xp-=experienceNeeded(next.level);next.level++;
    const gift=pickLevelPack();next.inventory[gift.id]=(next.inventory[gift.id]||0)+1;levelUps.push(gift);
  }
  const history = Array.isArray(currentState.history) ? currentState.history : [];
  next.history = [...history.slice(-39), {
    at: Date.now(), packId: pack.id, count: encounters.length, rarities: encounters.map(item => item.person.rarity),
  }];
  next.updatedAt=Date.now();
  return {state:next,newPeople,newCards,encounters,levelUps,gainedCoins};
}

export const MAX_OPEN_PACKS = 10;

export function processPackBatch(currentState, knownPeople, pack, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_OPEN_PACKS) {
    throw new Error(`一次可开启 1 至 ${MAX_OPEN_PACKS} 包。`);
  }
  if ((currentState.inventory?.[pack.id] || 0) < quantity) {
    throw new Error("这类卡包的库存不足。");
  }

  const batch = {
    state: currentState,
    newPeople: [],
    newCards: [],
    encounters: [],
    levelUps: [],
    gainedCoins: 0,
    gainedXP: pack.xp * quantity,
    packCount: quantity,
  };
  const known = [...knownPeople];
  for (let index = 0; index < quantity; index++) {
    // Each pack sees the people and level reached by the previous pack.
    const result = processPackOpening(batch.state, known, pack);
    batch.state = result.state;
    known.push(...result.newPeople);
    batch.newPeople.push(...result.newPeople);
    batch.newCards.push(...result.newCards);
    batch.encounters.push(...result.encounters);
    batch.levelUps.push(...result.levelUps);
    batch.gainedCoins += result.gainedCoins;
  }
  return batch;
}

export { PACKS, RARITIES, RARITY_META, HISTORICAL_PEOPLE };
