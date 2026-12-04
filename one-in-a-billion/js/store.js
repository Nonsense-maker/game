import { HISTORICAL_PEOPLE, PACKS, RARITIES } from "./data.js";
import { recyclableCards, recyclingReward } from "./engine.js";

const DB_NAME = "one-in-a-billion-alpha1";
const DB_VERSION = 1;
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
    seedTx.objectStore("state").put(state);
    for(const person of HISTORICAL_PEOPLE)seedTx.objectStore("people").put(person);
    await transactionDone(seedTx);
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

export async function commitOpen({state,people=[],cards=[]}) {
  const db=await openDatabase();
  const tx=db.transaction(["state","people","cards"],"readwrite");
  tx.objectStore("state").put({...state,updatedAt:Date.now()});
  for(const person of people)tx.objectStore("people").put(person);
  for(const card of cards)tx.objectStore("cards").put(card);
  await transactionDone(tx);
}

export async function saveState(state) {
  const db=await openDatabase();const tx=db.transaction("state","readwrite");
  tx.objectStore("state").put({...state,updatedAt:Date.now()});await transactionDone(tx);
}

export async function saveCard(card) {
  const db=await openDatabase();const tx=db.transaction("cards","readwrite");
  tx.objectStore("cards").put(card);await transactionDone(tx);
}

export async function recycleAtomically(cardIds) {
  const db=await openDatabase();
  const tx=db.transaction(["state","cards"],"readwrite");
  const cardStore=tx.objectStore("cards"),stateStore=tx.objectStore("state");
  const [allCards,state]=await Promise.all([requestValue(cardStore.getAll()),requestValue(stateStore.get("player"))]);
  const selected=new Set(cardIds);
  const actual=recyclableCards(allCards).filter(card=>selected.has(card.cardId));
  let coins=0;
  for(const card of actual){coins+=recyclingReward(card.rarity);cardStore.delete(card.cardId);}
  const nextState={...state,coins:(state?.coins||0)+coins,updatedAt:Date.now()};
  stateStore.put(nextState);
  await transactionDone(tx);
  return {state:nextState,removed:actual.map(card=>card.cardId),coins};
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

export async function replaceSnapshot(snapshot) {
  const db=await openDatabase();const tx=db.transaction(["state","people","cards"],"readwrite");
  const peopleStore=tx.objectStore("people"),cardsStore=tx.objectStore("cards");
  peopleStore.clear();cardsStore.clear();
  tx.objectStore("state").put({...snapshot.state,key:"player",updatedAt:Date.now()});
  for(const person of snapshot.people)peopleStore.put(person);
  for(const card of snapshot.cards)cardsStore.put(card);
  await transactionDone(tx);
}
