import { HISTORICAL_PEOPLE } from "./data.js?v=1.20";

const historicalRarity = new Map(HISTORICAL_PEOPLE.map(person => [person.personId, person.rarity]));
const milestones = [
  {
    id: "first-pack", title: "启程", description: "累计开启 1 包卡包",
    metric: "openedPacks", target: 1, reward: { coins: 12 },
  },
  {
    id: "open-10", title: "十次启封", description: "累计开启 10 包卡包",
    metric: "openedPacks", target: 10, reward: { packId: "journey", quantity: 1 },
  },
  {
    id: "discover-10", title: "初识群像", description: "发现 10 位不同的历史人物",
    metric: "historicalPeople", target: 10, reward: { packId: "archive", quantity: 1 },
  },
  {
    id: "age-3", title: "一生三幕", description: "发现同一人物的 3 个不同年龄",
    metric: "mostAgeVersions", target: 3, reward: { coins: 35 },
  },
  {
    id: "first-ur", title: "千载一遇", description: "发现 1 位 UR 人物",
    metric: "urPeople", target: 1, reward: { packId: "legend", quantity: 1 },
  },
  {
    id: "level-5", title: "远行旅人", description: "旅人达到 5 级",
    metric: "level", target: 5, reward: { coins: 100 },
  },
  {
    id: "discover-30", title: "人物志", description: "发现 30 位不同的历史人物",
    metric: "historicalPeople", target: 30, reward: { coins: 80 },
  },
  {
    id: "open-50", title: "阅历渐丰", description: "累计开启 50 包卡包",
    metric: "openedPacks", target: 50, reward: { packId: "epic", quantity: 1 },
  },
];
const milestoneIds = new Set(milestones.map(milestone => milestone.id));

function progressMetrics(state) {
  const progress = {
    openedPacks: state.openedPacks ?? 0,
    level: state.level ?? 1,
    historicalPeople: 0,
    mostAgeVersions: 0,
    urPeople: 0,
  };
  for (const [personId, record] of Object.entries(state.discovered ?? {})) {
    if (!record) continue;
    if (record.source === "historical" || historicalRarity.has(personId)) progress.historicalPeople++;
    if ((record.rarity ?? historicalRarity.get(personId)) === "UR") progress.urPeople++;
    const ages = Array.isArray(record.ageVersions) ? new Set(record.ageVersions).size : 0;
    progress.mostAgeVersions = Math.max(progress.mostAgeVersions, ages);
  }
  return progress;
}

export function getAchievements(state) {
  const metrics = progressMetrics(state);
  const claims = state.achievements ?? {};
  return milestones.map(({ metric, ...milestone }) => ({
    ...milestone,
    progress: Math.min(metrics[metric], milestone.target),
    reward: { ...milestone.reward },
    claimed: Object.hasOwn(claims, milestone.id),
  }));
}

export function isValidAchievementRecord(record) {
  if (record === undefined) return true;
  if (!record || typeof record !== "object" || Array.isArray(record)) return false;
  return Object.entries(record).every(([id, time]) => milestoneIds.has(id) &&
    Number.isSafeInteger(time) && time >= 0);
}

function achievementError(code, message) {
  return Object.assign(new Error(message), { code });
}

export function applyAchievementClaim(state, id) {
  const achievement = getAchievements(state).find(item => item.id === id);
  if (!achievement) throw achievementError("ACHIEVEMENT_UNKNOWN", "找不到这项成就。");
  if (achievement.claimed) throw achievementError("ACHIEVEMENT_CLAIMED", "这项成就的奖励已经领取。");
  if (achievement.progress < achievement.target) {
    throw achievementError("ACHIEVEMENT_LOCKED", "达成成就后即可领取奖励。");
  }

  const next = {
    ...state,
    achievements: { ...state.achievements, [id]: Date.now() },
  };
  const { coins, packId, quantity } = achievement.reward;
  if (coins) {
    next.coins = state.coins + coins;
    if (!Number.isSafeInteger(next.coins)) throw achievementError("ACHIEVEMENT_FULL", "见闻币已达上限。");
  }
  if (packId) {
    const inventory = (state.inventory[packId] ?? 0) + quantity;
    if (!Number.isSafeInteger(inventory)) throw achievementError("ACHIEVEMENT_FULL", "卡包库存已达上限。");
    next.inventory = { ...state.inventory, [packId]: inventory };
  }
  return next;
}
