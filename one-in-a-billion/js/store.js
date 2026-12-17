import { HISTORICAL_PEOPLE, PACKS, RARITIES } from "./data.js?v=1.13";
import { recyclableCards, recyclingReward } from "./engine.js?v=1.13";
import { applyMarketAction, isValidMarketRecord } from "./market.js?v=1.13";
import { applyAchievementClaim, isValidAchievementRecord } from "./achievements.js?v=1.13";
import { THEME_PACKS } from "./themes.js?v=1.13";

const DB_NAME = "one-in-a-billion-alpha1";
const DB_VERSION = 1;
const themePackIds = new Set(THEME_PACKS.map(pack => pack.id));
let connection;

function requestValue(request) {
  return new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error("本地存档读取失败"));});
}
function transactionDone(transaction) {
  return new Promise((resolve,reject)=>{transaction.oncomplete=()=>resolve();transaction.onabort=()=>reject(transaction.error||new Error("存档事务已取消"));transaction.onerror=()=>reject(transaction.error||new Error("存档写入失败"));});
}

function openDatabase() {
  if(connection)return connection;
  connection=new Promise((resolve,reject)=>{
    if(!("indexedDB" in window)){reject(new Error("当前浏览器不支持本地存档 IndexedDB。请使用现代浏览器打开游戏。"));return;}
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains("state"))db.createObjectStore("state",{keyPath:"key"});
      if(!db.objectStoreNames.contains("people"))db.createObjectStore("people",{keyPath:"personId"});
      if(!db.objectStoreNames.contains("cards"))db.createObjectStore("cards",{keyPath:"cardId"});
    };
    request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result);};
    request.onerror=()=>{connection=null;reject(request.error||new Error("无法打开本地存档"));};
    request.onblocked=()=>{connection=null;reject(new Error("另一个游戏标签页正在更新存档，请先关闭重复的游戏页面。"));};
  });
  return connection;
}

export function freshState() {
  return {key:"player",schemaVersion:1,level:1,xp:0,totalXP:0,coins:0,inventory:{daily:4,journey:2,archive:1,epic:1,legend:1},discovered:{},openedPacks:0,history:[],createdAt:Date.now(),updatedAt:Date.now()};
}

function staleState() {
  return Object.assign(new Error("存档已在另一个标签页更新，请确认当前进度后再试。"), { code: "STALE_STATE" });
}

async function mutatePlayer({ stores = [], expectedUpdatedAt, read, change }) {
  const db = await openDatabase();
  const tx = db.transaction(["state", ...stores], "readwrite");
  const done = transactionDone(tx);
  const stateStore = tx.objectStore("state");
  const requests = [stateStore.get("player")];
  if (read) requests.push(read(tx));

  let pending = requests.length;
  let update;
  let failure;
  const values = [];
  for (const [index, request] of requests.entries()) {
    request.onsuccess = () => {
      values[index] = request.result;
      if (--pending > 0) return;

      // Queue writes in the read request callback so the transaction is still active in Safari.
      try {
        const [current, records] = values;
        if (expectedUpdatedAt !== undefined && expectedUpdatedAt !== current?.updatedAt) {
          throw staleState();
        }
        const { state, value } = change(current, records, tx);
        const priorTime = Number.isSafeInteger(current?.updatedAt) ? current.updatedAt : 0;
        const saved = { ...state, key: "player", updatedAt: Math.max(Date.now(), priorTime + 1) };
        stateStore.put(saved);
        update = { state: saved, value };
      } catch (error) {
        failure = error;
        tx.abort?.();
      }
    };
  }

  try {
    await done;
  } catch (error) {
    throw failure || error;
  }
  if (failure) throw failure;
  return update;
}

export async function loadGame() {
  const db=await openDatabase();
  const tx=db.transaction(["state","people","cards"],"readonly");
  const statePromise=requestValue(tx.objectStore("state").get("player"));
  const peoplePromise=requestValue(tx.objectStore("people").getAll());
  const cardsPromise=requestValue(tx.objectStore("cards").getAll());
  const [storedState,people,cards]=await Promise.all([statePromise,peoplePromise,cardsPromise]);
  await transactionDone(tx);
  const state=storedState||freshState();
  state.inventory={...freshState().inventory,...(state.inventory||{})};
  state.discovered=state.discovered||{};
  if(!storedState){
    const seedTx=db.transaction(["state","people"],"readwrite");
    const players=seedTx.objectStore("state");
    const pending=players.get("player");
    pending.onsuccess=()=>{if(!pending.result)players.put(state);};
    for(const person of HISTORICAL_PEOPLE)seedTx.objectStore("people").put(person);
    await transactionDone(seedTx);
    if(pending.result)return loadGame();
  }else{
    // New catalogue entries can be added without overwriting a player's local history.
    const seedTx=db.transaction("people","readwrite");
    for(const person of HISTORICAL_PEOPLE)seedTx.objectStore("people").put(person);
    await transactionDone(seedTx);
  }
  const currentPeople = new Map(people.map(person => [person.personId, person]));
  for (const historical of HISTORICAL_PEOPLE) currentPeople.set(historical.personId, historical);
  return {state,people:[...currentPeople.values()],cards};
}

export async function commitOpen({ state, people = [], cards = [], expectedUpdatedAt }) {
  const saved = await mutatePlayer({
    stores: ["people", "cards"],
    expectedUpdatedAt,
    change(_current, _records, tx) {
      const peopleStore = tx.objectStore("people");
      const cardStore = tx.objectStore("cards");
      for (const person of people) peopleStore.put(person);
      for (const card of cards) cardStore.put(card);
      return { state };
    },
  });
  return saved.state;
}

export async function saveState(state, { expectedUpdatedAt } = {}) {
  const saved = await mutatePlayer({ expectedUpdatedAt, change: () => ({ state }) });
  return saved.state;
}

export async function transactMarket({ action, packId, day, now, expectedUpdatedAt } = {}) {
  const saved = await mutatePlayer({
    expectedUpdatedAt,
    change(state) {
      if (!state) throw new Error("请先加载本地存档。");
      return { state: applyMarketAction(state, { action, packId, day, now }) };
    },
  });
  return saved.state;
}

export async function claimAchievement({ id, expectedUpdatedAt } = {}) {
  const saved = await mutatePlayer({
    expectedUpdatedAt,
    change(state) {
      if (!state) throw new Error("请先加载本地存档。");
      return { state: applyAchievementClaim(state, id) };
    },
  });
  return saved.state;
}

export async function saveCard(card, { flag, expectedUpdatedAt } = {}) {
  const saved = await mutatePlayer({
    stores: ["cards"],
    expectedUpdatedAt,
    read: tx => tx.objectStore("cards").get(card.cardId),
    change(state, current, tx) {
      if (!state || !current) throw staleState();
      const updated = { ...current };
      for (const key of (flag ? [flag] : ["favorite", "locked"])) {
        if ((key === "favorite" || key === "locked") && typeof card[key] === "boolean") {
          updated[key] = card[key];
        }
      }
      tx.objectStore("cards").put(updated);
      return { state, value: updated };
    },
  });
  return { state: saved.state, card: saved.value };
}

export async function recycleAtomically(cardIds, { expectedUpdatedAt } = {}) {
  const selected = new Set(cardIds);
  const saved = await mutatePlayer({
    stores: ["cards"],
    expectedUpdatedAt,
    read: tx => tx.objectStore("cards").getAll(),
    change(state, allCards, tx) {
      if (!state) throw staleState();
      const cardStore = tx.objectStore("cards");
      const actual = recyclableCards(allCards).filter(card => selected.has(card.cardId));
      let coins = 0;
      for (const card of actual) {
        coins += recyclingReward(card.rarity);
        cardStore.delete(card.cardId);
      }
      return {
        state: { ...state, coins: (state.coins || 0) + coins },
        value: { removed: actual.map(card => card.cardId), coins },
      };
    },
  });
  return { state: saved.state, ...saved.value };
}

export async function exportSnapshot() {
  const db=await openDatabase();const tx=db.transaction(["state","people","cards"],"readonly");
  const [state,people,cards]=await Promise.all([
    requestValue(tx.objectStore("state").get("player")),requestValue(tx.objectStore("people").getAll()),requestValue(tx.objectStore("cards").getAll()),
  ]);
  await transactionDone(tx);
  return {game:"one-in-a-billion",schemaVersion:1,exportedAt:new Date().toISOString(),state,people,cards};
}

export function prepareSnapshot(snapshot) {
  if (snapshot?.game !== "one-in-a-billion" || snapshot.schemaVersion !== 1 ||
      !Array.isArray(snapshot.people) || !Array.isArray(snapshot.cards)) {
    throw new Error("存档格式不正确或版本不兼容。");
  }

  const player = snapshot.state;
  const integer = value => Number.isSafeInteger(value) && value >= 0;
  const age = value => integer(value) && value <= 150;
  const identifier = value => typeof value === "string" && /^[\p{L}\p{N}-]+$/u.test(value);
  const inventory = player?.inventory;
  if (!inventory || !Number.isSafeInteger(player.level) || player.level < 1 ||
      ![player.xp, player.totalXP, player.coins, player.openedPacks].every(integer) ||
      !PACKS.every(pack => integer(inventory[pack.id]))) {
    throw new Error("存档的玩家进度字段无效。");
  }
  const themeInventory = Object.entries(inventory).filter(([id]) => id.startsWith("theme-"));
  if (!themeInventory.every(([id, count]) => themePackIds.has(id) && integer(count))) {
    throw new Error("存档的主题卡包库存无效。");
  }
  if (!isValidMarketRecord(player.market)) {
    throw new Error("存档的市场购买记录无效。");
  }
  if (!isValidAchievementRecord(player.achievements)) {
    throw new Error("存档的成就领取记录无效。");
  }

  const people = new Map(HISTORICAL_PEOPLE.map(person => [person.personId, person]));
  for (const person of snapshot.people) {
    if (!person || !identifier(person.personId)) throw new Error("人物档案无效。");
    if (people.has(person.personId) && person.source === "historical") continue;
    const stats = person.stats;
    const statKeys = ["physical", "intelligence", "happiness", "fame", "luck", "appearance"];
    if (people.has(person.personId) || person.source !== "generated" ||
        !RARITIES.includes(person.rarity) || !Number.isSafeInteger(person.birthYear) ||
        !Number.isSafeInteger(person.deathYear) || !age(person.lifespanYears) ||
        !integer(person.impact) || !integer(person.seed) || !stats ||
        !statKeys.every(key => integer(stats[key]) && stats[key] <= 100) ||
        !Array.isArray(person.domains) || !Array.isArray(person.events) ||
        !person.events.every(event => Array.isArray(event) && Number.isSafeInteger(event[0])) ||
        !Array.isArray(person.talents) || !person.talents.every(talent => talent && RARITIES.includes(talent.grade))) {
      throw new Error("存档的人物档案损坏。");
    }
    people.set(person.personId, person);
  }

  const cardIds = new Set();
  for (const card of snapshot.cards) {
    if (!card || !identifier(card.cardId) || cardIds.has(card.cardId) ||
        !people.has(card.personId) || !age(card.ageYears) || !integer(card.artSeed) ||
        !integer(card.obtainedAt) || !RARITIES.includes(card.rarity)) {
      throw new Error("存档的卡牌记录无效。");
    }
    cardIds.add(card.cardId);
  }

  const discovered = Object.entries(player.discovered || {});
  if (!discovered.every(([personId, record]) => people.has(personId) && record &&
      age(record.lastAgeYears) && Array.isArray(record.ageVersions) && record.ageVersions.every(age))) {
    throw new Error("存档的图鉴记录无效。");
  }
  return { ...snapshot, state: { ...player, discovered: Object.fromEntries(discovered) }, people: [...people.values()] };
}

export async function replaceSnapshot(snapshot, { expectedUpdatedAt } = {}) {
  const saved = await mutatePlayer({
    stores: ["people", "cards"],
    expectedUpdatedAt,
    change(_current, _records, tx) {
      const peopleStore = tx.objectStore("people");
      const cardsStore = tx.objectStore("cards");
      peopleStore.clear();
      cardsStore.clear();
      for (const person of snapshot.people) peopleStore.put(person);
      for (const card of snapshot.cards) cardsStore.put(card);
      return { state: snapshot.state };
    },
  });
  return saved.state;
}
