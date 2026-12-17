import { HISTORICAL_PEOPLE, PACKS, RARITIES } from "./data.js?v=1.12";

const regions = [
  ["east-asia", "东亚", "#667e75"],
  ["southeast-asia", "东南亚", "#457c79"],
  ["south-asia", "南亚", "#aa7545"],
  ["central-asia", "中亚", "#7a7899"],
  ["west-asia", "西亚", "#9a7059"],
  ["africa", "非洲", "#a17e49"],
  ["europe", "欧洲", "#647b97"],
  ["north-america", "北美洲", "#557c66"],
  ["south-america", "南美洲", "#997568"],
  ["oceania", "大洋洲", "#5f8193"],
];
const baseWeights = [0, 25, 48, 22, 5];
const candidates = new Map(regions.map(([, region]) => [
  region,
  new Map(RARITIES.map(rarity => [
    rarity,
    HISTORICAL_PEOPLE.filter(person =>
      person.source === "historical" && person.region === region && person.rarity === rarity
    ),
  ])),
]));

export function getThemeCandidates(region, rarity) {
  return candidates.get(region)?.get(rarity) ?? [];
}

export const THEME_PACKS = regions.map(([id, region, color]) => ({
  id: `theme-${id}`,
  name: `${region}见闻`,
  icon: "⌖",
  subtitle: `仅收录${region}历史人物`,
  themeRegion: region,
  cards: 2,
  xp: 5,
  color,
  base: baseWeights.map((weight, index) => getThemeCandidates(region, RARITIES[index]).length ? weight : 0),
}));

export const ALL_PACKS = [...PACKS, ...THEME_PACKS];

export function getThemeOffer(day) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new RangeError("主题卡包需要有效的市场日期。");
  }
  const date = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
    throw new RangeError("主题卡包需要有效的市场日期。");
  }
  // Market already supplies a Beijing calendar date. UTC here is only for the day index.
  const days = date.getTime() / 86400000;
  const index = ((days % THEME_PACKS.length) + THEME_PACKS.length) % THEME_PACKS.length;
  return { packId: THEME_PACKS[index].id, price: 70, stock: 1 };
}
