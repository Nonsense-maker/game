import { PACKS, RARITIES, RARITY_META, HISTORICAL_PEOPLE } from "./data.js";
import { effectiveOdds, experienceNeeded, grantPackSupply, processPackOpening, recyclingReward, trackVersionTap } from "./engine.js";
import { commitOpen, exportSnapshot, loadGame, recycleAtomically, replaceSnapshot, saveCard, saveState } from "./store.js";

const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const fmtYear=year=>year<0?`公元前 ${Math.abs(year)} 年`:`${year} 年`;
const STATS=[ ["physical","体魄"],["intelligence","智识"],["happiness","心境"],["fame","影响"],["luck","机缘"],["appearance","风采"] ];
const RANK={N:0,R:1,SR:2,SSR:3,UR:4};

let state,people=[],cards=[],activeView="home",atlasMode="people",selectedRecycle=new Set(),duplicateFilter=false;
let activeDetail={personId:null,cardId:null};
let busy=false,toastTimer,versionTimer,versionClicks=0;
const personMap=()=>new Map(people.map(person=>[person.personId,person]));
const cardSort=(a,b)=>b.obtainedAt-a.obtainedAt||String(b.cardId).localeCompare(String(a.cardId));

async function boot(){
  try{
    const saved=await loadGame();state=saved.state;people=saved.people;cards=saved.cards;
    if(!people.length)people=[...HISTORICAL_PEOPLE];
    $("#catalogue-size").textContent=`人物库 · ${HISTORICAL_PEOPLE.length} 位历史人物`;
    bindUI();populateFilters();renderAll();
  }catch(error){
    document.body.innerHTML=`<main style="max-width:620px;margin:12vh auto;padding:24px;font:15px/1.7 system-ui;color:#28342d"><p style="color:#889087;font-size:11px;letter-spacing:.14em">ONE IN A BILLION · ALPHA 1</p><h1>无法读取本地存档</h1><p>${esc(error.message||"请使用现代浏览器重新打开游戏。")}</p><p>本版本使用 IndexedDB 保存卡牌与游戏进度。请通过 GitHub Pages 或本地静态服务器打开。</p></main>`;
  }
}

function bindUI(){
  $$('[data-view]').forEach(button=>button.addEventListener("click",()=>showView(button.dataset.view)));
  $$('[data-atlas-mode]').forEach(button=>button.addEventListener("click",()=>{atlasMode=button.dataset.atlasMode;selectedRecycle.clear();duplicateFilter=false;renderAtlas();}));
  $("#atlas-search").addEventListener("input",renderAtlasGrid);
  $("#rarity-filter").addEventListener("change",renderAtlasGrid);
  $("#source-filter").addEventListener("change",renderAtlasGrid);
  $("#recycle-rarity").addEventListener("change",renderAtlasGrid);
  $("#filter-duplicates").addEventListener("click",filterDuplicates);
  $("#recycle-selected").addEventListener("click",recycleSelected);
  $("#odds-open").addEventListener("click",showOdds);
  $("#export-save").addEventListener("click",downloadSave);
  $("#import-save").addEventListener("change",importSave);
  $("#supply-form").addEventListener("submit",giveSupply);
  $("#supply-amount").addEventListener("input",updateSupplyButton);
  $("#supply-type").addEventListener("change",updateSupplyButton);
  $("#version-trigger").addEventListener("click",countVersionClick);
  $$('[data-close-dialog]').forEach(button=>button.addEventListener("click",()=>button.closest("dialog").close()));
  ["detail-dialog","result-dialog","odds-dialog","supply-dialog"].forEach(id=>$("#"+id).addEventListener("click",event=>{if(event.target.id===id)event.target.close();}));
  $("#result-content").addEventListener("click",event=>{const cardEl=event.target.closest("[data-card-id]");if(cardEl){$("#result-dialog").close();openCardDetail(cardEl.dataset.cardId);}});
  $("#detail-content").addEventListener("click",detailClick);
  fillSupplyTypes();
}

function showView(view){
  activeView=view;
  $$(".view").forEach(section=>section.classList.toggle("active",section.id===`view-${view}`));
  $$(".nav-button[data-view]").forEach(button=>button.classList.toggle("active",button.dataset.view===view));
  if(view==="atlas")renderAtlas();
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderAll(){renderProfile();renderHome();renderAtlas();}
function renderProfile(){
  const need=experienceNeeded(state.level);$("#level-value").textContent=state.level;
  $("#xp-label").textContent=`${state.xp} / ${need} XP`;
  $("#xp-bar").style.width=`${Math.min(100,state.xp/need*100)}%`;
  $("#coin-value").textContent=Number(state.coins||0).toLocaleString("zh-CN");
  $("#discover-count").textContent=Object.keys(state.discovered||{}).length;
  $("#held-count").textContent=cards.length;
  $("#save-meta").textContent=`最近保存：${new Date(state.updatedAt||state.createdAt||Date.now()).toLocaleString("zh-CN",{dateStyle:"medium",timeStyle:"short"})} · 自动存档正常`;
}

function renderHome(){
  const grid=$("#pack-grid");grid.replaceChildren();
  for(const pack of PACKS){
    const count=state.inventory?.[pack.id]||0;
    const article=document.createElement("article");article.className="pack-card";article.style.setProperty("--pack-color",pack.color);
    article.innerHTML=`<div class="pack-top"><span class="pack-icon">${pack.icon}</span><span class="pack-count">库存 ${count}</span></div><h3>${esc(pack.name)}</h3><p class="pack-desc">${esc(pack.subtitle)}</p><div class="pack-meta"><span>${pack.cards} 张卡</span><span>${pack.xp} XP</span></div><button class="button ${count?"primary":"secondary"}" data-open-pack="${pack.id}" ${count?"":"disabled"} type="button">${count?"开启一包":"暂时缺货"}</button>`;
    article.querySelector("[data-open-pack]").addEventListener("click",()=>openPack(pack));grid.append(article);
  }
  renderRecent();
}

function renderRecent(){
  const grid=$("#recent-grid");grid.replaceChildren();
  const map=personMap();const latest=[...cards].sort(cardSort).slice(0,5);
  if(!latest.length){grid.innerHTML='<div class="recent-empty">卡包里还藏着怎样的人生？打开一包，来认识第一位旅人。</div>';return;}
  for(const card of latest){const person=map.get(card.personId);if(person)grid.append(makeMini(person,card));}
}

function makeMini(person,card){
  const rarity=RARITY_META[person.rarity]||RARITY_META.N;
  const button=document.createElement("button");button.type="button";button.className="mini-person";button.setAttribute("aria-label",`${person.name}，${card.ageYears}岁，查看人物详情`);
  button.innerHTML=`<div class="portrait"><canvas></canvas></div><strong>${esc(person.name)}</strong><small><span style="color:${rarity.color}">${person.rarity}</span> · ${card.ageYears} 岁</small>`;
  drawPortrait($("canvas",button),person,card.artSeed,card.ageYears);button.addEventListener("click",()=>openDetail(person,card));return button;
}

function renderAtlas(){
  $$(".atlas-tab").forEach(button=>button.classList.toggle("active",button.dataset.atlasMode===atlasMode));
  $("#atlas-filters").classList.toggle("hidden",atlasMode==="recycle");
  $("#recycle-toolbar").classList.toggle("hidden",atlasMode!=="recycle");
  if(atlasMode==="recycle"){$("#atlas-search").value="";$("#rarity-filter").value="";$("#source-filter").value="";}
  renderAtlasGrid();
}

function renderAtlasGrid(){
  if(!state)return;
  const grid=$("#atlas-grid");grid.replaceChildren();
  const q=$("#atlas-search").value.trim().toLocaleLowerCase();
  const rarityFilter=atlasMode==="recycle"?$("#recycle-rarity").value:$("#rarity-filter").value;
  const sourceFilter=atlasMode==="recycle"?"":$("#source-filter").value;
  const map=personMap();let entries=[];let duplicateLookup=new Map();
  if(atlasMode==="people"){
    entries=Object.entries(state.discovered||{}).map(([id,record])=>({person:map.get(id),card:latestCard(id),record})).filter(entry=>entry.person);
  }else if(atlasMode==="cards"){
    entries=[...cards].sort(cardSort).map(card=>({person:map.get(card.personId),card})).filter(entry=>entry.person);
  }else{
    const dupes=findDuplicates();duplicateLookup=new Map(dupes.map(card=>[card.cardId,card]));
    const visible=duplicateFilter?dupes:[...cards];
    entries=visible.sort(cardSort).map(card=>({person:map.get(card.personId),card,duplicate:duplicateLookup.has(card.cardId)})).filter(entry=>entry.person);
    const chosenCards=entries.filter(entry=>selectedRecycle.has(entry.card.cardId));
    const selectedCoins=chosenCards.reduce((sum,entry)=>sum+recyclingReward(entry.person.rarity),0);
    $("#recycle-summary").textContent=`可回收重复卡：${dupes.length} 张 · 已选 ${chosenCards.length} 张（◈ ${selectedCoins}）`;
    $("#recycle-selected").disabled=chosenCards.length===0||busy;
    $("#recycle-selected").textContent=chosenCards.length?`一键回收 ${chosenCards.length} 张`:"一键回收所选";
    $("#filter-duplicates").textContent=duplicateFilter?"显示全部重复卡":"筛选重复卡";
  }
  entries=entries.filter(({person})=>!rarityFilter||person.rarity===rarityFilter).filter(({person})=>!sourceFilter||person.source===sourceFilter).filter(({person})=>!q||`${person.name} ${person.en||""} ${person.region} ${person.occupation} ${person.location}`.toLocaleLowerCase().includes(q));
  for(const entry of entries){grid.append(makeTile(entry.person,entry.card,{record:entry.record,duplicate:entry.duplicate,selected:selectedRecycle.has(entry.card?.cardId)}));}
  const empty=$("#atlas-empty");empty.classList.toggle("hidden",entries.length>0);
  if(!entries.length){
    if(atlasMode==="people"){$("#atlas-empty h3").textContent="旅程才刚刚开始";$("#atlas-empty p").textContent="打开第一包卡牌，这里就会留下相遇的记录。";}
    else if(atlasMode==="cards"){$("#atlas-empty h3").textContent="现在还没有持有卡牌";$("#atlas-empty p").textContent="曾经发现的人物仍会留在“人生档案”里。";}
    else{$("#atlas-empty h3").textContent="没有持有卡牌";$("#atlas-empty p").textContent="同一人物、同一年龄的重复副本才可以回收；收藏和锁定卡会保留。";}
  }
  $("#held-count").textContent=cards.length;
  $("#discover-count").textContent=Object.keys(state.discovered||{}).length;
}

function latestCard(personId){return [...cards].filter(card=>card.personId===personId).sort(cardSort)[0]||null;}
function findDuplicates(){
  const groups=new Map();for(const card of cards){const key=`${card.personId}:${card.ageYears}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(card);}
  const duplicates=[];
  for(const group of groups.values()){
    group.sort((a,b)=>a.obtainedAt-b.obtainedAt||String(a.cardId).localeCompare(String(b.cardId)));
    for(const card of group.slice(1))if(!card.favorite&&!card.locked)duplicates.push(card);
  }
  return duplicates;
}

function makeTile(person,card,{record,duplicate,selected}={}){
  const rarity=RARITY_META[person.rarity]||RARITY_META.N;
  const tile=document.createElement("article");tile.className="person-tile";tile.style.setProperty("--rarity-color",rarity.color);
  const age=card?card.ageYears:(record?.lastAgeYears??Math.max(0,Math.floor((person.lifespanYears||30)*.4)));
  const heldCount=cards.filter(candidate=>candidate.personId===person.personId).length;
  tile.innerHTML=`<div class="portrait" role="button" tabindex="0" aria-label="查看${esc(person.name)}人物详情"><canvas></canvas><span class="rarity-badge">${person.rarity}</span>${atlasMode==="people"?`<span class="held-pill">${heldCount?`持有 ${heldCount}`:"已发现"}</span>`:""}${duplicate?'<span class="duplicate-stamp">重复卡</span>':""}</div><div class="tile-name"><strong title="${esc(person.name)}">${esc(person.name)}</strong><span>${age}岁</span></div><div class="tile-meta">${esc(person.region)} · ${esc(person.occupation)}</div><div class="tile-actions"></div>`;
  const canvas=$("canvas",tile);drawPortrait(canvas,person,card?.artSeed||person.seed,age);
  const portrait=$(".portrait",tile);portrait.addEventListener("click",()=>openDetail(person,card));portrait.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openDetail(person,card);}});
  const actions=$(".tile-actions",tile);
  if(atlasMode==="cards"&&card){
    const favorite=document.createElement("button");favorite.type="button";favorite.className=`icon-button ${card.favorite?"on":""}`;favorite.textContent=card.favorite?"★ 已收藏":"☆ 收藏";favorite.addEventListener("click",event=>{event.stopPropagation();toggleCard(card,"favorite");});
    const locked=document.createElement("button");locked.type="button";locked.className=`icon-button ${card.locked?"locked":""}`;locked.textContent=card.locked?"▣ 已锁定":"□ 锁定";locked.addEventListener("click",event=>{event.stopPropagation();toggleCard(card,"locked");});
    actions.append(favorite,locked);
  }
  if(atlasMode==="recycle"&&card&&!card.favorite&&!card.locked){
    const checkbox=document.createElement("input");checkbox.className="recycle-checkbox";checkbox.type="checkbox";checkbox.checked=Boolean(selected);checkbox.setAttribute("aria-label",`选择回收 ${person.name} ${age}岁`);
    checkbox.addEventListener("click",event=>event.stopPropagation());checkbox.addEventListener("change",()=>{if(checkbox.checked)selectedRecycle.add(card.cardId);else selectedRecycle.delete(card.cardId);renderAtlasGrid();});tile.append(checkbox);
  }
  return tile;
}

function drawPortrait(canvas,person,seed=0,ageYears=0){
  if(!canvas)return;const ctx=canvas.getContext("2d");const w=80,h=104;canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=false;
  const palettes={"东亚":["#d5b88a","#6f8e7c","#30483d"],"南亚":["#d3a75e","#a15f42","#6c3730"],"西亚":["#d7b77c","#839395","#354b53"],"非洲":["#d79a59","#799276","#34514b"],"欧洲":["#cdb69a","#7e99a1","#354d57"],"北美洲":["#d4b585","#81916d","#42574a"],"南美洲":["#d1a16a","#739583","#3d6252"],"大洋洲":["#d2b780","#79999b","#375355"]};
  const [sky,wall,ground]=palettes[person.region]||palettes["东亚"];
  let n=(Number(seed)||1)>>>0;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);ctx.fillStyle="#ead9ae";ctx.fillRect(7,9,18,18);ctx.fillRect(15,5,4,26);ctx.fillRect(3,16,26,4);
  ctx.fillStyle=wall;ctx.fillRect(0,46,w,39);ctx.fillStyle=ground;ctx.fillRect(0,85,w,19);
  ctx.fillStyle="#4d6256";ctx.fillRect(6,55,19,30);ctx.fillRect(54,50,18,35);ctx.fillStyle="#c7a36a";ctx.fillRect(10,60,10,12);ctx.fillRect(58,55,10,13);
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?"#e1ca9d":"#ebd8ae";ctx.fillRect(Math.floor(rand()*77),Math.floor(39+rand()*46),2,2);}
  const hue=Math.floor(rand()*38);const skin=["#bd8463","#d2a07a","#9d674f","#e1b38d"][Math.floor(rand()*4)];
  const hair=`hsl(${18+hue}, 25%, ${18+Math.floor(rand()*15)}%)`;const coat=["#284b43","#56687e","#844f4a","#9b7b45","#445c6d","#6c6450"][Math.floor(rand()*6)];
  const child=ageYears<12, older=ageYears>60;const head=child?13:14, headX=40-head/2, headY=child?38:35;
  ctx.fillStyle="#273630";ctx.fillRect(21,91,39,4);ctx.fillRect(27,87,27,4);
  ctx.fillStyle=coat;ctx.fillRect(26,58,28,26);ctx.fillRect(20,63,7,17);ctx.fillRect(53,63,7,17);ctx.fillRect(30,81,8,14);ctx.fillRect(43,81,8,14);
  ctx.fillStyle=skin;ctx.fillRect(headX,headY,head,16);ctx.fillRect(31,headY+10,4,4);ctx.fillRect(45,headY+10,4,4);
  ctx.fillStyle=hair;ctx.fillRect(headX-1,headY-4,head+2,8);ctx.fillRect(headX-1,headY,4,8);ctx.fillRect(headX+head-3,headY+2,4,6);
  if(older){ctx.fillStyle="#ddd5c3";ctx.fillRect(headX,headY-2,head,3);}
  if(person.source==="historical"&&/帝|统治|王/.test(person.occupation)){ctx.fillStyle="#c3954e";ctx.fillRect(32,25,16,5);ctx.fillRect(35,20,10,5);}
  if(person.source==="historical"&&/学|科学|数学|物理|医生|医学/.test(person.occupation)){ctx.fillStyle="#e1c17e";ctx.fillRect(27,68,7,8);ctx.fillStyle="#4d5546";ctx.fillRect(28,69,5,1);ctx.fillRect(28,72,4,1);}
  if(person.source==="generated"&&person.occupation){ctx.fillStyle="#d1b26f";ctx.fillRect(48,68,7,7);}
  ctx.fillStyle="#f2d6a5";ctx.fillRect(37,headY+8,2,2);ctx.fillRect(44,headY+8,2,2);ctx.fillStyle="#63493b";ctx.fillRect(39,headY+13,5,1);
  const rim={N:"#c4c9c3",R:"#7aa4bf",SR:"#9b7dbc",SSR:"#e1bd6f",UR:"#d88b9b"}[person.rarity]||"#c4c9c3";ctx.strokeStyle=rim;ctx.lineWidth=2;ctx.strokeRect(1,1,w-2,h-2);
}

async function openPack(pack){
  if(busy)return;
  if((state.inventory?.[pack.id]||0)<1){showToast("这类卡包暂时没有库存。点击版本号7次可领取开发补给。");return;}
  busy=true;renderHome();
  try{
    const result=processPackOpening(state,people,pack);
    await commitOpen({state:result.state,people:result.newPeople,cards:result.newCards});
    state=result.state;people.push(...result.newPeople);cards.push(...result.newCards);
    renderAll();showResults(pack,result.encounters,result.levelUps,result.gainedCoins);
  }catch(error){showToast(`开包失败：${error.message||"存档写入失败"}`);}
  finally{busy=false;renderHome();renderProfile();renderAtlasGrid();}
}

function showResults(pack,encounters,levelUps,coins){
  const rarityCounts=RARITIES.map(r=>[r,encounters.filter(item=>item.person.rarity===r).length]).filter(([,count])=>count);
  const summary=rarityCounts.map(([rarity,count])=>`${rarity} × ${count}`).join("　")||"旅人已加入图鉴";
  const levels=levelUps.length?`<div class="levelups">✧ 升级至 ${state.level} 级${levelUps.map(gift=>`<br>等级奖励：随机获得「${esc(gift.name)}」× 1`).join("")}</div>`:"";
  $("#result-content").innerHTML=`<p class="eyebrow">A NEW ENCOUNTER</p><h2>${esc(pack.name)}已开启</h2><div class="result-summary">${summary}</div>${levels}<div class="result-grid">${encounters.map(({person,card},index)=>`<button class="result-card reveal" style="--rarity-color:${RARITY_META[person.rarity].color};--delay:${index*65}ms" data-card-id="${esc(card.cardId)}" type="button"><div class="portrait"><canvas data-person="${esc(person.personId)}" data-seed="${card.artSeed}" data-age="${card.ageYears}"></canvas></div><strong>${esc(person.name)}</strong><small><span style="color:${RARITY_META[person.rarity].color}">${person.rarity} · ${esc(RARITY_META[person.rarity].label)}</span> · ${card.ageYears}岁</small></button>`).join("")}</div><div class="result-footer"><div class="result-rewards">获得 ${pack.xp} XP　·　获得 ◈ ${coins} 见闻币<br>卡片来自：真实人物库与时代地区生成器</div><button class="button primary" data-close-dialog type="button">收下相遇</button></div>`;
  for(const canvas of $$("canvas[data-person]",$("#result-content"))){const p=people.find(person=>person.personId===canvas.dataset.person)||encounters.find(item=>item.person.personId===canvas.dataset.person)?.person;if(p)drawPortrait(canvas,p,Number(canvas.dataset.seed),Number(canvas.dataset.age));}
  $("#result-content [data-close-dialog]").addEventListener("click",()=>$("#result-dialog").close());
  $("#result-dialog").showModal();
}

function populateFilters(){
  const options=RARITIES.map(r=>`<option value="${r}">${r} · ${RARITY_META[r].label}</option>`).join("");
  $("#rarity-filter").insertAdjacentHTML("beforeend",options);$("#recycle-rarity").insertAdjacentHTML("beforeend",options);
}

function filterDuplicates(){
  duplicateFilter=!duplicateFilter;selectedRecycle.clear();
  if(duplicateFilter){
    for(const card of findDuplicates())if(RANK[personMap().get(card.personId)?.rarity||"N"]<=RANK.SR)selectedRecycle.add(card.cardId);
    const total=findDuplicates().length;showToast(total?`已筛出 ${total} 张可回收的重复年龄卡；SSR、UR默认未选。`:"没有符合条件的重复卡。");
  }
  renderAtlasGrid();
}

async function recycleSelected(){
  const ids=[...selectedRecycle];if(!ids.length||busy)return;
  const selected=cards.filter(card=>ids.includes(card.cardId));const byRarity=Object.fromEntries(RARITIES.map(r=>[r,selected.filter(card=>card.rarity===r).length]).filter(([,n])=>n));
  const sum=selected.reduce((value,card)=>value+recyclingReward(card.rarity),0);
  const detail=Object.entries(byRarity).map(([r,count])=>`${r} ${count}张`).join("、");
  if(!window.confirm(`将回收 ${selected.length} 张重复卡（${detail}），获得 ◈ ${sum} 见闻币。收藏卡、锁定卡和每个年龄版本的首张卡都会保留。继续吗？`))return;
  busy=true;$("#recycle-selected").disabled=true;
  try{
    const result=await recycleAtomically(ids);state=result.state;const removed=new Set(result.removed);cards=cards.filter(card=>!removed.has(card.cardId));selectedRecycle.clear();duplicateFilter=false;
    renderProfile();renderHome();renderAtlas();showToast(`已回收 ${result.removed.length} 张重复卡，获得 ◈ ${result.coins} 见闻币。`);
  }catch(error){showToast(`回收失败：${error.message||"存档写入失败"}`);}
  finally{busy=false;renderAtlasGrid();}
}

async function toggleCard(card,key){
  const next={...card,[key]:!card[key]};
  try{await saveCard(next);cards=cards.map(existing=>existing.cardId===card.cardId?next:existing);renderAtlasGrid();renderRecent();showToast(key==="favorite"?(next.favorite?"已加入收藏":"已取消收藏"):(next.locked?"卡牌已锁定，不会进入批量回收":"已解除锁定"));}
  catch(error){showToast(`无法更新卡牌：${error.message}`);}
}

function openCardDetail(cardId){const card=cards.find(c=>c.cardId===cardId);const person=card&&personMap().get(card.personId);if(person)openDetail(person,card);}
function openDetail(person,card=null){
  activeDetail={personId:person.personId,cardId:card?.cardId||null};renderDetail();$("#detail-dialog").showModal();
}

function renderDetail(){
  const {personId,cardId}=activeDetail;const person=personMap().get(personId);if(!person)return;
  const variants=cards.filter(card=>card.personId===personId).sort((a,b)=>a.ageYears-b.ageYears||a.obtainedAt-b.obtainedAt);
  let card=variants.find(item=>item.cardId===cardId)||variants[0]||null;
  const age=card?.ageYears??Math.floor((person.lifespanYears||30)*.4);const rarity=RARITY_META[person.rarity]||RARITY_META.N;
  const timeline=(person.events||[]).map(([year,event])=>`<div class="timeline-item"><b>${fmtYear(year)}</b>${esc(event)}</div>`).join("");
  const stats=STATS.map(([key,label])=>`<div class="stat-row"><span>${label}</span><div class="stat-track"><span style="width:${person.stats?.[key]||0}%"></span></div><b>${person.stats?.[key]||0}</b></div>`).join("");
  const talents=(person.talents||[]).map(t=>`<div class="talent"><strong>${esc(t.name)}</strong><small>${esc(t.field)} · ${esc(t.grade)}</small></div>`).join("");
  const ageButtons=variants.length>1?`<div class="age-controls"><button data-age-step="-1" type="button">← 前一年龄</button><strong>${age} 岁</strong><button data-age-step="1" type="button">后一年龄 →</button></div>`:`<div class="age-controls"><strong>${age} 岁</strong><span class="detail-source">随机人生切片</span></div>`;
  const dates=`${fmtYear(person.birthYear)} — ${fmtYear(person.deathYear)}`;
  $("#detail-content").innerHTML=`<div class="detail-content"><div class="detail-header"><div class="detail-portrait"><canvas></canvas></div><div class="detail-copy"><p class="eyebrow">${person.source==="historical"?"HISTORICAL LIFE":"GENERATED LIFE"}</p><span class="rarity-badge" style="position:static;display:inline-block;--rarity-color:${rarity.color}">${person.rarity} · ${rarity.label}</span><h2>${esc(person.name)}</h2><div class="subtitle">${esc(person.en||`${person.period} · ${person.region}`)}</div><p>${esc(person.bio||"")}</p><div class="detail-tags">${(person.domains||[]).map(tag=>`<span class="tag">${esc(tag)}</span>`).join("")}<span class="tag">${esc(person.region)}</span></div><div class="detail-source">${esc(person.location)} · ${dates} · 终身影响力 ${person.impact}/100</div>${ageButtons}</div></div><section class="detail-section"><h3>终身六维 <span class="detail-source">（随年龄卡面变化，不随年龄切片变化）</span></h3><div class="stat-grid">${stats}</div></section><section class="detail-section"><h3>天赋</h3><div class="talent-list">${talents||'<span class="muted">尚无天赋记录</span>'}</div></section><section class="detail-section"><h3>人生时间线</h3><div class="timeline">${timeline}</div></section>${person.source==="generated"&&person.wish?`<section class="detail-section"><h3>人生愿望</h3><p class="muted">${esc(person.wish)}</p></section>`:""}<div class="detail-actions">${card?`<button class="button secondary" data-detail-flag="favorite" type="button">${card.favorite?"★ 取消收藏":"☆ 收藏此卡"}</button><button class="button secondary" data-detail-flag="locked" type="button">${card.locked?"▣ 解除锁定":"□ 锁定此卡"}</button>`:""}${person.source==="historical"&&person.sourceUrl?`<a class="button secondary" href="${esc(person.sourceUrl)}" target="_blank" rel="noreferrer">查看资料 ↗</a>`:""}</div></div>`;
  drawPortrait($("canvas",$("#detail-content")),person,card?.artSeed||person.seed,age);
}

async function detailClick(event){
  const step=event.target.closest("[data-age-step]");
  if(step){const variants=cards.filter(card=>card.personId===activeDetail.personId).sort((a,b)=>a.ageYears-b.ageYears||a.obtainedAt-b.obtainedAt);if(!variants.length)return;let index=variants.findIndex(card=>card.cardId===activeDetail.cardId);index=Math.max(0,Math.min(variants.length-1,index+Number(step.dataset.ageStep)));activeDetail.cardId=variants[index].cardId;renderDetail();return;}
  const flag=event.target.closest("[data-detail-flag]");if(flag){const card=cards.find(item=>item.cardId===activeDetail.cardId);if(card){await toggleCard(card,flag.dataset.detailFlag);renderDetail();}}
}

function showOdds(){
  const table=`<table class="odds-table"><thead><tr><th>卡包</th><th>N</th><th>R</th><th>SR</th><th>SSR</th><th>UR</th></tr></thead><tbody>${PACKS.map(pack=>`<tr><td>${esc(pack.name)}<br><small>${pack.cards}张 · ${pack.xp} XP</small></td>${effectiveOdds(pack,state.level).map((value,index)=>`<td>${value.toFixed(value<1?2:1)}%</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("#odds-content").innerHTML=`<div class="odds-content"><p class="eyebrow">CURRENT ODDS · LV ${state.level}</p><h2>卡包抽取概率</h2><p class="muted">概率按每张卡独立抽取；等级提升会逐步提高高稀有度权重，并对应减少低稀有度权重。实际数值会随旅人等级变化。</p>${table}<div class="odds-pack"><h3>评级依据</h3><p>历史人物按其历史影响力设定评级；虚构人生由时代与地区生成器创建，再依游戏内影响力分档。人物终身六维与天赋和当前年龄切片独立保存。</p></div></div>`;
  $("#odds-dialog").showModal();
}

function fillSupplyTypes(){
  $("#supply-type").innerHTML=PACKS.map(pack=>`<option value="${pack.id}">${esc(pack.name)}</option>`).join("");updateSupplyButton();
}
function updateSupplyButton(){const count=Math.max(1,Math.min(99999,Number($("#supply-amount").value)||1));const pack=PACKS.find(item=>item.id===$("#supply-type").value)||PACKS[0];$("#supply-submit").textContent=`给我 ${count} 个 ${pack.name} 包`;}
function countVersionClick(){
  const result=trackVersionTap(versionClicks);versionClicks=result.count;clearTimeout(versionTimer);versionTimer=setTimeout(()=>{versionClicks=0;},2300);
  if(result.unlocked){clearTimeout(versionTimer);updateSupplyButton();$("#supply-dialog").showModal();}
}
async function giveSupply(event){
  event.preventDefault();const amount=Math.max(1,Math.min(99999,Math.floor(Number($("#supply-amount").value)||1)));const pack=PACKS.find(item=>item.id===$("#supply-type").value);if(!pack)return;
  if(amount>1000&&!window.confirm(`即将补给 ${amount.toLocaleString()} 个「${pack.name}」卡包。补给会写入本地存档。继续吗？`))return;
  try{const next=grantPackSupply(state,pack.id,amount);await saveState(next);state=next;$("#supply-dialog").close();renderProfile();renderHome();showToast(`已将 ${amount.toLocaleString()} 个「${pack.name}」包加入库存。`);}
  catch(error){showToast(`补给失败：${error.message||"无法保存存档"}`);}
}

async function downloadSave(){
  try{const snapshot=await exportSnapshot();const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=`one-in-a-billion-save-${new Date().toISOString().slice(0,10)}.json`;link.click();URL.revokeObjectURL(url);showToast("存档已导出到下载目录。");}
  catch(error){showToast(`导出失败：${error.message}`);}
}
async function importSave(event){
  const file=event.target.files?.[0];event.target.value="";if(!file)return;
  try{
    const snapshot=JSON.parse(await file.text());
    if(snapshot.game!=="one-in-a-billion"||snapshot.schemaVersion!==1||!snapshot.state||!Array.isArray(snapshot.people)||!Array.isArray(snapshot.cards))throw new Error("存档格式不正确或版本不兼容。");
    if(!snapshot.state.inventory||!Number.isInteger(snapshot.state.level)||snapshot.state.level<1)throw new Error("存档的玩家进度字段无效。");
    if(!window.confirm(`将导入 ${snapshot.people.length} 份人物档案、${snapshot.cards.length} 张卡牌，并替换当前本地存档。是否继续？`))return;
    await replaceSnapshot(snapshot);state=snapshot.state;people=snapshot.people;cards=snapshot.cards;state.inventory={...Object.fromEntries(PACKS.map(pack=>[pack.id,0])),...state.inventory};state.discovered=state.discovered||{};
    for(const person of HISTORICAL_PEOPLE)if(!people.some(saved=>saved.personId===person.personId))people.push(person);
    renderAll();showToast("存档已恢复。");
  }catch(error){showToast(`导入失败：${error.message||"无法读取这个存档"}`);}
}

function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3100);}

boot();
