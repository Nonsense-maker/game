import { HISTORICAL_PEOPLE } from "./data.js";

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
  const currentPeople=storedState
    ? [...people,...HISTORICAL_PEOPLE.filter(seed=>!people.some(person=>person.personId===seed.personId))]
    : HISTORICAL_PEOPLE;
  return {state,people:currentPeople,cards};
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
  const groups=new Map();
  for(const card of allCards){const key=`${card.personId}:${card.ageYears}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(card);}
  const duplicateIds=new Set();
  for(const group of groups.values()){
    group.sort((a,b)=>a.obtainedAt-b.obtainedAt||String(a.cardId).localeCompare(String(b.cardId)));
    for(const duplicate of group.slice(1))if(!duplicate.favorite&&!duplicate.locked)duplicateIds.add(duplicate.cardId);
  }
  const actual=allCards.filter(card=>selected.has(card.cardId)&&duplicateIds.has(card.cardId)&&!card.favorite&&!card.locked);
  let coins=0;
  const values={N:2,R:5,SR:12,SSR:30,UR:80};
  for(const card of actual){coins+=values[card.rarity]||0;cardStore.delete(card.cardId);}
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

export async function replaceSnapshot(snapshot) {
  const db=await openDatabase();const tx=db.transaction(["state","people","cards"],"readwrite");
  const peopleStore=tx.objectStore("people"),cardsStore=tx.objectStore("cards");
  peopleStore.clear();cardsStore.clear();
  tx.objectStore("state").put({...snapshot.state,key:"player",updatedAt:Date.now()});
  for(const person of snapshot.people)peopleStore.put(person);
  for(const card of snapshot.cards)cardsStore.put(card);
  await transactionDone(tx);
}
