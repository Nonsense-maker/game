import { getThemeOffer } from "./themes.js?v=1.20";

const OFFERS = [
  { packId: "daily", price: 12, stock: 4 },
  { packId: "journey", price: 35, stock: 3 },
  { packId: "archive", price: 80, stock: 2 },
  { packId: "epic", price: 190, stock: 1 },
  { packId: "legend", price: 120, stock: 1 },
];
const FREE_PACK = "daily";
const shanghaiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  calendar: "gregory",
  numberingSystem: "latn",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function marketDay(now = Date.now()) {
  const date = Object.fromEntries(shanghaiDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${date.year}-${date.month}-${date.day}`;
}

function offersForDay(day) {
  return [...OFFERS, getThemeOffer(day)];
}

export function isValidMarketRecord(record) {
  if (record === undefined) return true;
  if (!record || typeof record.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(record.day) ||
      typeof record.freeClaimed !== "boolean" || !record.purchased ||
      typeof record.purchased !== "object" || Array.isArray(record.purchased)) {
    return false;
  }
  const timestamp = Date.parse(`${record.day}T00:00:00+08:00`);
  if (!Number.isFinite(timestamp) || marketDay(timestamp) !== record.day) return false;
  const offers = offersForDay(record.day);
  return Object.entries(record.purchased).every(([packId, quantity]) => {
    const offer = offers.find(item => item.packId === packId);
    return offer && Number.isSafeInteger(quantity) && quantity >= 0 && quantity <= offer.stock;
  });
}

export function getMarket(state, now = Date.now()) {
  const day = marketDay(now);
  const record = state?.market;
  const current = record?.day === day ? record : null;
  return {
    day,
    freeAvailable: !current?.freeClaimed,
    offers: offersForDay(day).map(({ packId, price, stock }) => ({
      packId,
      price,
      remaining: stock - (current?.purchased[packId] ?? 0),
    })),
  };
}

function marketError(code, message) {
  return Object.assign(new Error(message), { code });
}

export function applyMarketAction(state, { action, packId, day, now = Date.now() }) {
  const market = getMarket(state, now);
  if (day !== undefined && market.day !== day) {
    throw marketError("STALE_MARKET", "市场已刷新，请确认今日供应后再试。");
  }
  const oldRecord = state.market?.day === market.day ? state.market : null;
  const record = {
    day: market.day,
    freeClaimed: oldRecord?.freeClaimed ?? false,
    purchased: { ...oldRecord?.purchased },
  };
  let price = 0;
  let selectedPack;
  if (action === "free") {
    if (!market.freeAvailable) throw marketError("MARKET_FREE_USED", "今天的免费卡包已经领取。");
    selectedPack = FREE_PACK;
    record.freeClaimed = true;
  } else if (action === "buy") {
    const offer = market.offers.find(item => item.packId === packId);
    if (!offer) throw marketError("MARKET_INVALID", "找不到这款卡包。");
    if (offer.remaining < 1) throw marketError("MARKET_SOLD_OUT", "这款卡包今天已售罄。");
    if (state.coins < offer.price) throw marketError("MARKET_BALANCE", "见闻币不足。");
    selectedPack = offer.packId;
    price = offer.price;
    record.purchased[selectedPack] = (record.purchased[selectedPack] ?? 0) + 1;
  } else {
    throw marketError("MARKET_INVALID", "无法识别这笔市场操作。");
  }

  const quantity = (state.inventory[selectedPack] ?? 0) + 1;
  if (!Number.isSafeInteger(quantity)) throw marketError("MARKET_INVENTORY_FULL", "这款卡包的背包库存已达上限。");
  return {
    ...state,
    coins: state.coins - price,
    inventory: { ...state.inventory, [selectedPack]: quantity },
    market: record,
  };
}
