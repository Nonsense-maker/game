import { PACKS, RARITIES, RARITY_META, HISTORICAL_PEOPLE } from "./data.js?v=1.20";
import { effectiveOdds, experienceNeeded, getThemeRoster, grantPackSupply, MAX_OPEN_PACKS, processPackBatch, recyclableCards, recyclingReward, trackVersionTap } from "./engine.js?v=1.20";
import { claimAchievement, commitOpen, exportSnapshot, loadGame, prepareSnapshot, recycleAtomically, replaceSnapshot, saveCard, saveState, transactMarket } from "./store.js?v=1.20";
import { drawPortrait } from "./portrait.js?v=1.20";
import { getMarket } from "./market.js?v=1.20";
import { ALL_PACKS } from "./themes.js?v=1.20";
import { getAchievements } from "./achievements.js?v=1.20";
import { getCollectionSummary, renderCollectionSummary } from "./collection.js?v=1.12";
import { getAgeVersions, getLifeSlice } from "./life.js";
import { renderOpeningHistory } from "./opening-history.js?v=1.13";
import { drawJourneyScene } from "./journey-scene.js?v=1.19";
import { drawPackArt } from "./pack-art.js?v=1.19";

const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const fmtYear=year=>year<0?`公元前 ${Math.abs(year)} 年`:`${year || 1} 年`;
const STATS=[ ["physical","体魄"],["intelligence","智识"],["happiness","心境"],["fame","影响"],["luck","机缘"],["appearance","风采"] ];
const RANK={N:0,R:1,SR:2,SSR:3,UR:4};
const ATLAS_PAGE_SIZE = 24;
const PACK_BY_ID = new Map(ALL_PACKS.map(pack => [pack.id, pack]));
const DISCOVERY_LABEL = { person: "首次遇见", age: "新年龄" };

let state,people=[],cards=[],activeView="home",atlasMode="people",selectedRecycle=new Set(),duplicateFilter=false;
let activeDetail={personId:null,cardId:null,ageYears:null};
let busy=false,toastTimer,versionTimer,versionClicks=0;
let atlasPage = 0;
let displayedMarketDay;
let batchPack = null;
let currentReveal = null;
let quickPackId = null;
const personMap=()=>new Map(people.map(person=>[person.personId,person]));
const cardSort=(a,b)=>b.obtainedAt-a.obtainedAt||String(b.cardId).localeCompare(String(a.cardId));
const personNameOrder = new Intl.Collator("zh-CN");
const heldCardSort = {
  recent: (a, b) => cardSort(a.card, b.card),
  rarity: (a, b) => RANK[b.person.rarity] - RANK[a.person.rarity] || cardSort(a.card, b.card),
  "person-age": (a, b) => personNameOrder.compare(a.person.name, b.person.name) ||
    a.person.personId.localeCompare(b.person.personId) || a.card.ageYears - b.card.ageYears || cardSort(a.card, b.card),
};

async function boot(){
  try{
    await loadSession();
    if(!people.length)people=[...HISTORICAL_PEOPLE];
    $("#catalogue-size").textContent=`人物库 · ${HISTORICAL_PEOPLE.length} 位历史人物`;
    bindUI();populateFilters();renderAll();
  }catch(error){
    document.body.innerHTML=`<main style="max-width:620px;margin:12vh auto;padding:24px;font:15px/1.7 system-ui;color:#28342d"><p style="color:#889087;font-size:11px;letter-spacing:.14em">ONE IN A BILLION · ALPHA 1</p><h1>无法读取本地存档</h1><p>${esc(error.message||"请使用现代浏览器重新打开游戏。")}</p><p>本版本使用 IndexedDB 保存卡牌与游戏进度。请通过 GitHub Pages 或本地静态服务器打开。</p></main>`;
  }
}

async function loadSession() {
  const saved = await loadGame();
  state = saved.state;
  people = saved.people;
  cards = saved.cards;
}

async function handleWriteError(error, fallback) {
  if (error.code === "STALE_STATE") {
    try {
      await loadSession();
      selectedRecycle.clear();
      renderAll();
      showToast("另一标签页更新了存档，已刷新进度。请重试。");
      return;
    } catch {
      // Keep the original failure visible if refreshing also fails.
    }
  }
  showToast(error.message || fallback);
}

function bindUI(){
  $$("[data-view]").forEach(control => control.addEventListener("click", event => {
    event.preventDefault();
    showView(control.dataset.view);
  }));
  $("#market-free").addEventListener("click", () => exchangeMarketPack("free", PACKS[0].id));
  $("#theme-roster-missing").addEventListener("change", filterThemeRoster);
  $("#view-market").addEventListener("click", event => {
    const button = event.target.closest("[data-buy-pack]");
    if (button) exchangeMarketPack("buy", button.dataset.buyPack);
  });
  window.addEventListener("focus", refreshMarketAtMidnight);
  window.setInterval(refreshMarketAtMidnight, 15000);
  $$("[data-atlas-mode]").forEach(button => button.addEventListener("click", () => {
    if (atlasMode !== button.dataset.atlasMode && $("#atlas-filter-options")) {
      $("#atlas-filter-options").open = false;
    }
    atlasMode = button.dataset.atlasMode;
    selectedRecycle.clear();
    duplicateFilter = false;
    atlasPage = 0;
    renderAtlas();
  }));
  const refreshFilter = () => { atlasPage = 0; renderAtlasGrid(); };
  $("#atlas-search").addEventListener("input",refreshFilter);
  $("#rarity-filter").addEventListener("change",refreshFilter);
  $("#source-filter").addEventListener("change",refreshFilter);
  $("#region-filter")?.addEventListener("change",refreshFilter);
  $("#collection-summary").addEventListener("click", event => {
    const regionButton = event.target.closest("[data-collection-region]");
    const regionSelect = $("#region-filter");
    if (!regionButton || !regionSelect) return;
    const region = regionButton.dataset.collectionRegion;
    regionSelect.value = regionSelect.value === region ? "" : region;
    refreshFilter();
  });
  $("#card-status-filter").addEventListener("change",refreshFilter);
  $("#card-sort-order").addEventListener("change", refreshFilter);
  $("#recycle-rarity").addEventListener("change",refreshFilter);
  $("#atlas-clear-filters")?.addEventListener("click", () => {
    $("#rarity-filter").value = "";
    $("#source-filter").value = "";
    const regionSelect = $("#region-filter");
    if (regionSelect) regionSelect.value = "";
    $("#card-status-filter").value = "";
    refreshFilter();
    $("#atlas-filter-label").focus();
  });
  $("#atlas-prev").addEventListener("click", () => { atlasPage--; renderAtlasGrid(); });
  $("#atlas-next").addEventListener("click", () => { atlasPage++; renderAtlasGrid(); });
  $("#filter-duplicates").addEventListener("click",filterDuplicates);
  $("#recycle-selected").addEventListener("click",recycleSelected);
  $("#achievement-list").addEventListener("click", event => {
    const button = event.target.closest("[data-claim-achievement]");
    if (button) collectAchievementReward(button.dataset.claimAchievement);
  });
  $("#odds-open").addEventListener("click",showOdds);
  $("#market-odds").addEventListener("click",showOdds);
  $("#opening-history-open").addEventListener("click", () => {
    const historyDialog = $("#opening-history-dialog");
    renderOpeningHistory($("#opening-history-content"), state, ALL_PACKS, RARITIES);
    historyDialog.showModal();
  });
  $("#export-save").addEventListener("click",downloadSave);
  $("#import-save").addEventListener("change",importSave);
  $("#supply-form").addEventListener("submit",giveSupply);
  $("#supply-amount").addEventListener("input",updateSupplyButton);
  $("#supply-type").addEventListener("change",updateSupplyButton);
  $("#version-trigger").addEventListener("click",countVersionClick);
  $("#version-trigger").addEventListener("keydown", event => {
    if (event.repeat) event.preventDefault();
  });
  $("#batch-amount").addEventListener("input", updateBatchSummary);
  $("#batch-form").addEventListener("submit", submitBatch);
  if ($("#quick-open")) {
    window.matchMedia("(max-width: 730px)").addEventListener("change", () => {
      drawJourneyScene($("#journey-scene"), PACK_BY_ID.get(quickPackId));
    });
    $("#quick-open").addEventListener("click", openQuickPack);
    $("#quick-pack-select").addEventListener("change", event => {
      quickPackId = event.target.value;
      renderQuickOpen();
    });
    const quantity = $("#quick-qty");
    for (let count = 2; count <= MAX_OPEN_PACKS; count++) {
      quantity.add(new Option(`最多开 ${count} 包`, String(count)));
    }
    quantity.addEventListener("change", renderQuickOpen);
  }
  $("#home-recent")?.addEventListener("toggle", renderRecent);
  $$('[data-close-dialog]').forEach(button=>button.addEventListener("click",()=>button.closest("dialog").close()));
  $$("dialog").forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  });
  $("#result-content").addEventListener("click", resultClick);
  $("#result-content").addEventListener("keydown", event => {
    if (event.repeat && (event.key === "Enter" || event.key === " ") && event.target.closest("#quick-repeat")) {
      event.preventDefault();
    }
  });
  $("#detail-content").addEventListener("click",detailClick);
  $("#detail-content").addEventListener("change", event => {
    if (event.target.matches("[data-detail-age]")) selectDetailAge(Number(event.target.value), "[data-detail-age]");
  });
  fillSupplyTypes();
}

function showView(view){
  activeView=view;
  $$(".view").forEach(section=>section.classList.toggle("active",section.id===`view-${view}`));
  $$(".nav-button[data-view]").forEach(button => {
    const active = button.dataset.view === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if(view==="atlas")renderAtlas();
  if(view==="market")renderMarket();
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderAll(){
  renderProfile();
  renderHome();
  if(activeView==="atlas")renderAtlas();
  if(activeView==="market")renderMarket();
}
function renderProfile(){
  const need=experienceNeeded(state.level);$("#level-value").textContent=state.level;
  $("#xp-label").textContent=`${state.xp} / ${need} XP`;
  $("#xp-bar").style.width=`${Math.min(100,state.xp/need*100)}%`;
  const coins = Number(state.coins || 0).toLocaleString("zh-CN");
  $("#coin-value").textContent = coins;
  $("#market-coins").textContent = coins;
  $("#discover-count").textContent=Object.keys(state.discovered||{}).length;
  $("#held-count").textContent=cards.length;
  const claimable = getAchievements(state).filter(item => !item.claimed && item.progress >= item.target).length;
  const badge = $("#claimable-count");
  badge.textContent = claimable;
  badge.classList.toggle("hidden", claimable === 0);
  badge.setAttribute("aria-label", `${claimable} 项成就可领奖`);
  $("#save-meta").textContent=`最近保存：${new Date(state.updatedAt||state.createdAt||Date.now()).toLocaleString("zh-CN",{dateStyle:"medium",timeStyle:"short"})} · 自动存档正常`;
}

function renderHome(){
  renderQuickOpen();
  const grid=$("#pack-grid");grid.replaceChildren();
  for(const pack of ALL_PACKS){
    const count=state.inventory?.[pack.id]||0;
    if (pack.themeRegion && count === 0) continue;
    const article=document.createElement("article");
    article.className="pack-card";
    article.dataset.pack=pack.id;
    article.style.setProperty("--pack-color",pack.color);
    const batchButton = count >= 2
      ? `<button class="button secondary" data-open-batch type="button" aria-label="批量开启${esc(pack.name)}" ${busy ? "disabled" : ""}>批量</button>`
      : "";
    article.innerHTML=`
      <div class="pack-top"><canvas class="pack-icon" aria-hidden="true"></canvas><span class="pack-count">库存 ${count}</span></div>
      <h3>${esc(pack.name)}</h3><p class="pack-desc">${esc(pack.subtitle)}</p>
      <div class="pack-meta"><span>${pack.cards} 张卡</span><span>${pack.xp} XP</span></div>
      <div class="pack-actions">
        <button class="button ${count?"primary":"secondary"}" data-open-pack="${pack.id}" ${count&&!busy?"":"disabled"} type="button">${count?"开启一包":"暂时缺货"}</button>
        ${batchButton}
      </div>`;
    drawPackArt(article.querySelector(".pack-icon"), pack);
    article.querySelector("[data-open-pack]").addEventListener("click",()=>openPack(pack));
    article.querySelector("[data-open-batch]")?.addEventListener("click",()=>showBatch(pack));
    grid.append(article);
  }
  renderRecent();
  renderMarketHint();
}

function quickLimit() {
  const quantity = Number($("#quick-qty").value);
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_OPEN_PACKS ? quantity : 1;
}

function renderQuickOpen() {
  if (!$("#quick-open")) return;
  const available = ALL_PACKS.filter(pack => state.inventory[pack.id] > 0);
  const pack = available.find(item => item.id === quickPackId) ?? available[0];
  quickPackId = pack?.id ?? null;
  const chooser = $("#quick-pack-select");
  chooser.replaceChildren(...available.map(item => new Option(
    `${item.name} · 库存 ${state.inventory[item.id]} 包`, item.id,
  )));
  if (pack) chooser.value = pack.id;
  chooser.disabled = !pack || busy;
  $("#quick-qty").disabled = !pack || busy;
  const art = $("#quick-pack-art");
  const artKey = pack?.id ?? "";
  if (art.dataset.pack !== artKey) {
    art.dataset.pack = artKey;
    drawPackArt($("canvas", art), pack);
    drawJourneyScene($("#journey-scene"), pack);
  }
  $("#quick-pack-name").textContent = pack?.name ?? "暂无卡包";
  const stock = pack ? state.inventory[pack.id] : 0;
  const quantity = Math.min(stock, quickLimit());
  $("#quick-pack-meta").textContent = pack
    ? `本次开 ${quantity} 包 · ${quantity * pack.cards} 张卡 · 库存 ${stock} 包`
    : "去市场领取每日免费包或兑换卡包";
  const button = $("#quick-open");
  button.disabled = busy;
  button.textContent = busy ? "开包中…" : pack ? "一键开包" : "去卡包市场";
}

function openQuickPack() {
  if (busy) return;
  const pack = PACK_BY_ID.get(quickPackId);
  const quantityLimit = quickLimit();
  const quantity = pack ? Math.min(state.inventory[pack.id] || 0, quantityLimit) : 0;
  if (!quantity) {
    showView("market");
    return;
  }
  openPack(pack, quantity, {revealImmediately: true, quantityLimit});
}

function renderMarketHint() {
  $("#home-market-hint").textContent = getMarket(state).freeAvailable
    ? "今日免费卡包待领取"
    : "可用见闻币兑换卡包";
}

function renderMarket() {
  const market = getMarket(state);
  displayedMarketDay = market.day;
  const freeButton = $("#market-free");
  freeButton.textContent = market.freeAvailable ? "免费领取" : "今日已领取";
  freeButton.disabled = busy || !market.freeAvailable;

  const offers = $("#market-offers");
  offers.replaceChildren();
  const themeOffer = $("#market-theme-offer");
  themeOffer.replaceChildren();
  for (const offer of market.offers) {
    const pack = PACK_BY_ID.get(offer.packId);
    const soldOut = offer.remaining === 0;
    const canAfford = state.coins >= offer.price;
    const enabled = !soldOut && canAfford && !busy;
    const price = `◈ ${offer.price}`;
    const label = soldOut ? "今日售罄" : canAfford ? `${price} 兑换 1 包` : `${price} · 见闻币不足`;
    const card = document.createElement("article");
    card.dataset.pack = pack.id;
    card.style.setProperty("--pack-color", pack.color);
    const button = `<button class="button ${enabled ? "primary" : "secondary"}" data-buy-pack="${pack.id}"
      type="button" ${enabled ? "" : "disabled"}>${label}</button>`;
    if (pack.themeRegion) {
      const roster = getThemeRoster(pack, state.level);
      const found = roster.filter(({person}) => Object.hasOwn(state.discovered, person.personId)).length;
      card.className = "pack-card theme-offer";
      card.dataset.themeRegion = pack.themeRegion;
      card.innerHTML = `
        <canvas class="pack-icon" aria-hidden="true"></canvas>
        <div class="theme-copy">
          <h3>${esc(pack.name)}</h3>
          <p>历史人物卡 × ${pack.cards} · ${pack.xp} XP</p>
          <button class="text-button" id="theme-roster-open" type="button">查看名单 · 已遇 ${found}/${roster.length}</button>
        </div>
        <div class="theme-controls"><span class="pack-count">剩余 ${offer.remaining} 包</span>${button}</div>`;
      drawPackArt($("canvas", card), pack);
      $("#theme-roster-open", card).addEventListener("click", () => showThemeRoster(pack, roster));
      themeOffer.append(card);
      continue;
    }
    card.className = "market-row";
    card.innerHTML = `
      <canvas class="market-row-icon" aria-hidden="true"></canvas>
      <div class="market-row-copy">
        <h3>${esc(pack.name)}</h3><p>${pack.cards} 张卡 · ${pack.xp} XP</p>
      </div>
      <span class="pack-count">剩余 ${offer.remaining} 包</span>
      ${button}`;
    drawPackArt($("canvas", card), pack);
    offers.append(card);
  }
}

function showThemeRoster(pack, roster) {
  $("#theme-roster-title").textContent = pack.name + " · 可遇人物";
  $("#theme-roster-level").textContent = `Lv. ${state.level} · 单张概率`;
  $("#theme-roster-list").innerHTML = roster.map(({person, chance}) => {
    const found = Object.hasOwn(state.discovered, person.personId);
    const percent = chance < 0.01 ? "&lt;0.01%" : chance.toFixed(2) + "%";
    return `<li data-roster-person="${esc(person.personId)}" data-found="${found}">
      <span class="roster-grade" style="--grade:${RARITY_META[person.rarity].color}">${person.rarity}</span>
      <div><strong>${esc(person.name)}</strong><small>${esc(person.occupation)}</small></div>
      <div class="roster-odds"><span class="roster-chance">${percent}</span><small>${found ? "已遇见" : "未遇见"}</small></div>
    </li>`;
  }).join("");
  $("#theme-roster-missing").checked = false;
  filterThemeRoster();
  const dialog = $("#theme-roster-dialog");
  dialog.showModal();
  dialog.scrollTop = 0;
}

function filterThemeRoster() {
  const missing = $("#theme-roster-missing").checked;
  const rows = $$("#theme-roster-list li");
  for (const row of rows) row.classList.toggle("hidden", missing && row.dataset.found === "true");
  $("#theme-roster-complete").hidden = rows.some(row => !row.classList.contains("hidden"));
}

function refreshMarketAtMidnight() {
  if (!state || busy) return;
  renderMarketHint();
  if (activeView === "market" && getMarket(state).day !== displayedMarketDay) renderMarket();
}

async function exchangeMarketPack(action, packId) {
  if (busy) return;
  const pack = PACK_BY_ID.get(packId);
  const day = displayedMarketDay;
  busy = true;
  $("#market-free").disabled = true;
  $$("[data-buy-pack]").forEach(button => { button.disabled = true; });
  try {
    state = await transactMarket({action, packId, day, expectedUpdatedAt: state.updatedAt});
    const verb = action === "free" ? "已领取" : "已兑换";
    showToast(`${verb} 1 包「${pack.name}」，可在旅程中打开。`);
  } catch (error) {
    await handleWriteError(error, "卡包兑换失败，请重试。");
  } finally {
    busy = false;
    renderAll();
    if (activeView === "market" && action === "buy") {
      const button = $(`[data-buy-pack="${packId}"]`);
      if (button && !button.disabled) button.focus({preventScroll: true});
    }
  }
}

function renderRecent(){
  const grid=$("#recent-grid");grid.replaceChildren();
  const recentDetails = $("#home-recent");
  if (recentDetails && !recentDetails.open) return;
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
  $$(".atlas-tab").forEach(button=>{
    const active = button.dataset.atlasMode === atlasMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", active);
  });
  const browsingCards = atlasMode === "people" || atlasMode === "cards";
  const viewingAchievements = atlasMode === "achievements";
  $("#collection-summary").classList.toggle("hidden", atlasMode !== "people");
  $("#atlas-filters").classList.toggle("hidden", !browsingCards);
  ($("#atlas-status-field") ?? $("#card-status-filter")).classList.toggle("hidden", atlasMode !== "cards");
  $("#atlas-card-order-field").classList.toggle("hidden", atlasMode !== "cards");
  $("#recycle-toolbar").classList.toggle("hidden",atlasMode!=="recycle");
  $("#atlas-grid").classList.toggle("hidden", viewingAchievements);
  $("#achievement-panel").classList.toggle("hidden", !viewingAchievements);
  if (viewingAchievements) {
    $("#atlas-empty").classList.add("hidden");
    $("#atlas-pages").classList.add("hidden");
    renderAchievements();
    return;
  }
  if (atlasMode === "people") renderCollectionSummary($("#collection-summary"), state, HISTORICAL_PEOPLE);
  renderAtlasGrid();
}

function renderAtlasGrid(){
  if(!state || activeView !== "atlas" || atlasMode === "achievements")return;
  const grid=$("#atlas-grid");grid.replaceChildren();
  const q=atlasMode==="recycle" ? "" : $("#atlas-search").value.trim().toLocaleLowerCase();
  const rarityFilter=atlasMode==="recycle"?$("#recycle-rarity").value:$("#rarity-filter").value;
  const sourceFilter=atlasMode==="recycle"?"":$("#source-filter").value;
  const regionFilter = atlasMode === "recycle" ? "" : $("#region-filter")?.value || "";
  const cardStatus = atlasMode === "cards" ? $("#card-status-filter").value : "";
  if (atlasMode !== "recycle" && $("#atlas-filter-label")) {
    const activeCount = [rarityFilter, sourceFilter, regionFilter, cardStatus].filter(Boolean).length;
    $("#atlas-filter-label").textContent = activeCount ? `筛选 · ${activeCount} 项` : atlasMode === "cards" ? "筛选与排序" : "筛选";
    $("#atlas-clear-filters").hidden = activeCount === 0;
  }
  $$("[data-collection-region]", $("#collection-summary")).forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.collectionRegion === regionFilter));
  });
  const map=personMap();let entries=[];let duplicateLookup=new Map();
  const heldByPerson = new Map();
  if(atlasMode==="people"){
    for (const card of cards) {
      const held = heldByPerson.get(card.personId) || { count: 0, latest: null };
      held.count++;
      if (!held.latest || cardSort(card, held.latest) < 0) held.latest = card;
      heldByPerson.set(card.personId, held);
    }
    entries=Object.entries(state.discovered||{}).sort(([,a],[,b])=>b.lastSeen-a.lastSeen).map(([id,record])=>({
      person:map.get(id),card:heldByPerson.get(id)?.latest,record,
    })).filter(entry=>entry.person);
  }else if(atlasMode==="cards"){
    entries=cards.filter(card => !cardStatus || card[cardStatus] === true)
      .map(card=>({person:map.get(card.personId),card})).filter(entry=>entry.person);
  }else{
    const dupes=recyclableCards(cards);duplicateLookup=new Map(dupes.map(card=>[card.cardId,card]));
    const visible=duplicateFilter?dupes:[...cards];
    entries=visible.sort(cardSort).map(card=>({person:map.get(card.personId),card,duplicate:duplicateLookup.has(card.cardId)})).filter(entry=>entry.person);
    const chosenCards=dupes.filter(card=>selectedRecycle.has(card.cardId));
    const selectedCoins=chosenCards.reduce((sum,card)=>sum+recyclingReward(card.rarity),0);
    $("#recycle-summary").textContent=`可回收重复卡：${dupes.length} 张 · 已选 ${chosenCards.length} 张（◈ ${selectedCoins}）`;
    $("#recycle-selected").disabled=chosenCards.length===0||busy;
    $("#recycle-selected").textContent=chosenCards.length?`一键回收 ${chosenCards.length} 张`:"一键回收所选";
    $("#filter-duplicates").textContent=duplicateFilter?"取消筛选":"一键筛选重复卡";
  }
  entries = entries
    .filter(({person}) => !rarityFilter || person.rarity === rarityFilter)
    .filter(({person}) => !sourceFilter || person.source === sourceFilter)
    .filter(({person}) => !regionFilter || person.region === regionFilter)
    .filter(({person}) => !q || `${person.name} ${person.en || ""} ${person.region} ${person.occupation} ${person.location}`.toLocaleLowerCase().includes(q));
  if (atlasMode === "cards") {
    entries.sort(heldCardSort[$("#card-sort-order").value] ?? heldCardSort.recent);
  }
  const pages = Math.max(1, Math.ceil(entries.length / ATLAS_PAGE_SIZE));
  atlasPage = Math.max(0, Math.min(atlasPage, pages - 1));
  const first = atlasPage * ATLAS_PAGE_SIZE;
  for(const entry of entries.slice(first, first + ATLAS_PAGE_SIZE)){
    grid.append(makeTile(entry.person,entry.card,{
      record:entry.record,duplicate:entry.duplicate,selected:selectedRecycle.has(entry.card?.cardId),
      heldCount:heldByPerson.get(entry.person.personId)?.count,
    }));
  }
  $("#atlas-pages").classList.toggle("hidden", pages === 1);
  $("#atlas-prev").disabled = atlasPage === 0;
  $("#atlas-next").disabled = atlasPage >= pages - 1;
  $("#atlas-page-status").textContent = `第 ${atlasPage + 1} / ${pages} 页 · 共 ${entries.length} 项`;
  const empty=$("#atlas-empty");empty.classList.toggle("hidden",entries.length>0);
  if(!entries.length){
    if((q || rarityFilter || sourceFilter || regionFilter || cardStatus) && atlasMode !== "recycle") {
      $("#atlas-empty h3").textContent="没有符合条件的记录";
      $("#atlas-empty p").textContent="可以清除搜索或调整筛选条件。";
    }
    else if(atlasMode==="people"){$("#atlas-empty h3").textContent="旅程才刚刚开始";$("#atlas-empty p").textContent="打开第一包卡牌，这里就会留下相遇的记录。";}
    else if(atlasMode==="cards"){$("#atlas-empty h3").textContent="现在还没有持有卡牌";$("#atlas-empty p").textContent="曾经发现的人物仍会留在“人生档案”里。";}
    else{$("#atlas-empty h3").textContent=duplicateFilter?"没有可回收的重复卡":"没有符合条件的卡牌";$("#atlas-empty p").textContent="同一人物、同一年龄的重复副本才可以回收，收藏和锁定卡会保留。";}
  }
  $("#held-count").textContent=cards.length;
  $("#discover-count").textContent=Object.keys(state.discovered||{}).length;
}

function rewardLabel({coins, packId, quantity}) {
  const parts = [];
  if (coins) parts.push(`◈ ${coins} 见闻币`);
  if (packId) parts.push(`${PACK_BY_ID.get(packId).name} × ${quantity}`);
  return parts.join(" · ");
}

function renderAchievements() {
  const milestones = getAchievements(state);
  const claimed = milestones.filter(item => item.claimed).length;
  $("#achievement-summary").textContent = `已领奖 ${claimed} / ${milestones.length}`;
  $("#achievement-list").innerHTML = milestones.map(item => {
    const ready = item.progress >= item.target && !item.claimed;
    const label = item.claimed ? "已领取" : ready ? "领奖" : "未达成";
    return `
      <article class="achievement-card" data-status="${item.claimed ? "claimed" : ready ? "ready" : "pending"}" data-achievement="${esc(item.id)}">
        <div class="achievement-copy">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.description)}</p>
        </div>
        <div class="achievement-progress">
          <progress value="${Math.min(item.progress, item.target)}" max="${item.target}" aria-label="${esc(item.title)}进度"></progress>
          <span>${Math.min(item.progress, item.target)} / ${item.target}</span>
        </div>
        <div class="achievement-actions">
          <span class="achievement-reward">${esc(rewardLabel(item.reward))}</span>
          <button class="button ${ready ? "primary" : "secondary"}" type="button" data-claim-achievement="${esc(item.id)}"
            ${ready && !busy ? "" : "disabled"}>${label}</button>
        </div>
      </article>`;
  }).join("");
}

async function collectAchievementReward(id) {
  if (busy) return;
  const milestone = getAchievements(state).find(item => item.id === id);
  if (!milestone || milestone.claimed || milestone.progress < milestone.target) return;
  busy = true;
  renderAchievements();
  try {
    state = await claimAchievement({id, expectedUpdatedAt: state.updatedAt});
    showToast(`已领取 ${rewardLabel(milestone.reward)}`);
  } catch (error) {
    await handleWriteError(error, "领奖失败，请重试。");
  } finally {
    busy = false;
    renderAll();
  }
}

function makeTile(person,card,{record,duplicate,selected,heldCount=0}={}){
  const rarity=RARITY_META[person.rarity]||RARITY_META.N;
  const tile=document.createElement("article");tile.className="person-tile";tile.style.setProperty("--rarity-color",rarity.color);
  const age=card?card.ageYears:(record?.lastAgeYears??Math.max(0,Math.floor((person.lifespanYears||30)*.4)));
  tile.innerHTML=`<div class="portrait" role="button" tabindex="0" aria-label="查看${esc(person.name)}人物详情"><canvas></canvas><span class="rarity-badge">${person.rarity}</span>${atlasMode==="people"?`<span class="held-pill">${heldCount?`持有 ${heldCount}`:"已发现"}</span>`:""}${duplicate?'<span class="duplicate-stamp">重复卡</span>':""}</div><div class="tile-name"><strong title="${esc(person.name)}">${esc(person.name)}</strong><span>${age}岁</span></div><div class="tile-meta">${esc(person.region)} · ${esc(person.occupation)}</div><div class="tile-actions"></div>`;
  const canvas=$("canvas",tile);drawPortrait(canvas,person,card?.artSeed||person.seed,age);
  const portrait=$(".portrait",tile);portrait.addEventListener("click",()=>openDetail(person,card));portrait.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openDetail(person,card);}});
  const actions=$(".tile-actions",tile);
  if(atlasMode==="cards"&&card){
    const favorite=document.createElement("button");favorite.type="button";favorite.className=`icon-button ${card.favorite?"on":""}`;favorite.textContent=card.favorite?"★ 已收藏":"☆ 收藏";favorite.addEventListener("click",event=>{event.stopPropagation();toggleCard(card,"favorite");});
    const locked=document.createElement("button");locked.type="button";locked.className=`icon-button ${card.locked?"locked":""}`;locked.textContent=card.locked?"▣ 已锁定":"□ 锁定";locked.addEventListener("click",event=>{event.stopPropagation();toggleCard(card,"locked");});
    actions.append(favorite,locked);
  }
  if(atlasMode==="recycle"&&duplicate){
    const checkbox=document.createElement("input");checkbox.className="recycle-checkbox";checkbox.type="checkbox";checkbox.checked=Boolean(selected);checkbox.setAttribute("aria-label",`选择回收 ${person.name} ${age}岁`);
    checkbox.addEventListener("click",event=>event.stopPropagation());checkbox.addEventListener("change",()=>{if(checkbox.checked)selectedRecycle.add(card.cardId);else selectedRecycle.delete(card.cardId);renderAtlasGrid();});tile.append(checkbox);
  }
  return tile;
}


function showBatch(pack) {
  const available = Math.min(state.inventory[pack.id], MAX_OPEN_PACKS);
  if (busy || available < 2) return;
  batchPack = pack;
  $("#batch-title").textContent = `批量开启${pack.name}`;
  const input = $("#batch-amount");
  input.max = available;
  input.value = 2;
  updateBatchSummary();
  $("#batch-dialog").showModal();
  input.focus();
}

function updateBatchSummary() {
  if (!batchPack) return;
  const input = $("#batch-amount");
  const amount = input.valueAsNumber;
  const valid = input.validity.valid;
  $("#batch-summary").textContent = valid
    ? `共 ${amount * batchPack.cards} 张卡 · ${amount * batchPack.xp} XP`
    : `请选择 2 至 ${input.max} 包`;
  $("#batch-submit").disabled = !valid;
}

function submitBatch(event) {
  event.preventDefault();
  if (busy || !batchPack || !$("#batch-amount").validity.valid) return;
  const quantity = $("#batch-amount").valueAsNumber;
  const pack = batchPack;
  batchPack = null;
  $("#batch-dialog").close();
  openPack(pack, quantity);
}

async function openPack(pack, quantity = 1, {revealImmediately = false, quantityLimit = quantity} = {}) {
  if (busy) return;
  busy = true;
  renderHome();
  renderQuickRepeat();
  try{
    const result=processPackBatch(state,people,pack,quantity);
    state=await commitOpen({
      state:result.state,people:result.newPeople,cards:result.newCards,expectedUpdatedAt:state.updatedAt,
    });
    people.push(...result.newPeople);cards.push(...result.newCards);
    showResults(pack, result, {revealImmediately, quantityLimit});
  }catch(error){await handleWriteError(error, "开包失败，存档未写入。");}
  finally{busy=false;renderAll();renderQuickRepeat();}
}

function showResults(pack, {encounters,levelUps,gainedCoins,gainedXP,packCount}, {revealImmediately, quantityLimit}) {
  currentReveal = {
    encounters,
    revealed: 0,
    immediate: revealImmediately,
    repeat: revealImmediately ? {pack, quantityLimit} : null,
  };
  const nextQuantity = repeatQuantity();
  const rarityCounts = RARITIES.map(rarity => [rarity, encounters.filter(item => item.person.rarity === rarity).length]);
  const summary = rarityCounts.filter(([,count]) => count).map(([rarity,count]) => `${rarity} × ${count}`).join("　");
  const levels = levelUps.length
    ? `<div class="levelups" data-reveal-complete hidden>✧ 升级至 ${state.level} 级${levelUps.map(gift => `<br>等级奖励：随机获得「${esc(gift.name)}」× 1`).join("")}</div>`
    : "";
  const title = packCount === 1 ? `${pack.name}已开启` : `已开启 ${packCount} 包${pack.name}`;
  const resultCards = encounters.map(({person,card,discovery}, index) => `
    <button class="result-card" data-card-id="${esc(card.cardId)}" data-reveal-index="${index}"
      data-reveal-state="hidden" aria-label="翻开第 ${index + 1} 张卡" type="button">
      <div class="result-card-back" aria-hidden="true"><span class="card-back-mark">亿</span></div>
      <div class="result-card-front" hidden>
        <div class="portrait"><canvas></canvas></div>
        <strong>${esc(person.name)}</strong>
        <small><span style="color:${RARITY_META[person.rarity].color}">${person.rarity} · ${esc(RARITY_META[person.rarity].label)}</span> · ${card.ageYears}岁
          ${discovery ? `<span class="result-discovery">${DISCOVERY_LABEL[discovery]}</span>` : ""}
        </small>
        ${pack.themeRegion ? `<small class="result-origin">历史人物 · ${esc(person.region)}</small>` : ""}
      </div>
    </button>`).join("");
  const dialog = $("#result-dialog");
  const content = $("#result-content");
  delete content.dataset.revealQuick;
  content.innerHTML = `
    <h2 id="draw-result-title">${esc(title)}</h2>
    <div class="result-summary">
      <span id="reveal-progress" role="status">已翻开 0 / ${encounters.length}</span>
      <span data-reveal-complete hidden> · ${summary}</span>
    </div>
    <div class="result-grid">${resultCards}</div>
    ${levels}
    <div class="result-footer">
      <div class="result-rewards">获得 ${gainedXP} XP<span data-reveal-complete hidden> · 获得 ◈ ${gainedCoins} 见闻币</span></div>
      <div class="reveal-actions">
        ${revealImmediately ? "" : '<button class="button secondary" id="reveal-all" type="button">全部翻开</button>'}
        <button class="button ${nextQuantity ? "secondary" : "primary"}" data-result-finish data-close-dialog type="button">收下相遇</button>
        ${nextQuantity ? `<button class="button primary" id="quick-repeat" type="button">再开 ${nextQuantity} 包</button>` : ""}
      </div>
    </div>`;
  $("[data-close-dialog]", content).addEventListener("click",()=>dialog.close());
  if (revealImmediately) revealAllResultCards(content);
  if (!dialog.open) dialog.showModal();
  else {
    dialog.scrollTop = 0;
    ($("#quick-repeat") ?? $("[data-result-finish]", content)).focus({preventScroll: true});
  }
}

function resultClick(event) {
  if (!currentReveal) return;
  const content = $("#result-content");
  if (event.target.closest("#quick-repeat")) {
    const quantity = repeatQuantity();
    if (!busy && quantity) {
      const {pack, quantityLimit} = currentReveal.repeat;
      openPack(pack, quantity, {revealImmediately: true, quantityLimit});
    }
    return;
  }
  if (event.target.closest("#reveal-all")) {
    revealAllResultCards(content);
    return;
  }
  const card = event.target.closest("[data-reveal-index]");
  if (!card) return;
  if (card.dataset.revealState === "shown") {
    openCardDetail(card.dataset.cardId);
    return;
  }
  revealResultCard(card);
  updateRevealProgress();
}

function repeatQuantity() {
  const repeat = currentReveal?.repeat;
  return repeat ? Math.min(state.inventory[repeat.pack.id] || 0, repeat.quantityLimit) : 0;
}

function renderQuickRepeat() {
  const button = $("#quick-repeat");
  if (!button || !$("#result-dialog").open) return;
  const quantity = repeatQuantity();
  button.hidden = quantity === 0;
  button.disabled = busy || quantity === 0;
  button.textContent = busy ? "开包中…" : `再开 ${quantity} 包`;
  const finish = $("[data-result-finish]");
  finish.classList.toggle("primary", quantity === 0);
  finish.classList.toggle("secondary", quantity > 0);
}

function revealAllResultCards(content) {
  content.dataset.revealQuick = "true";
  $$('[data-reveal-state="hidden"]', content).forEach(revealResultCard);
  updateRevealProgress();
}

function revealResultCard(button) {
  const {person, card, discovery} = currentReveal.encounters[Number(button.dataset.revealIndex)];
  drawPortrait($("canvas", button), person, card.artSeed, card.ageYears);
  button.dataset.revealState = "shown";
  button.style.setProperty("--rarity-color", RARITY_META[person.rarity].color);
  const discoveryLabel = discovery ? `，${DISCOVERY_LABEL[discovery]}` : "";
  button.setAttribute("aria-label", `查看${person.name} ${card.ageYears} 岁详情${discoveryLabel}`);
  $(".result-card-back", button).hidden = true;
  $(".result-card-front", button).hidden = false;
  currentReveal.revealed++;
}

function updateRevealProgress() {
  const total = currentReveal.encounters.length;
  $("#reveal-progress").textContent = currentReveal.immediate
    ? `获得 ${total} 张卡`
    : `已翻开 ${currentReveal.revealed} / ${total}`;
  if (currentReveal.revealed < total) return;
  $$("[data-reveal-complete]", $("#result-content")).forEach(item => { item.hidden = false; });
  const revealButton = $("#reveal-all");
  if (revealButton) revealButton.disabled = true;
}

function populateFilters(){
  const options=RARITIES.map(r=>`<option value="${r}">${r} · ${RARITY_META[r].label}</option>`).join("");
  $("#rarity-filter").insertAdjacentHTML("beforeend",options);$("#recycle-rarity").insertAdjacentHTML("beforeend",options);
  const regions = getCollectionSummary(state, HISTORICAL_PEOPLE).regions;
  $("#region-filter")?.append(...regions.map(({name}) => new Option(name, name)));
}

function filterDuplicates(){
  duplicateFilter=!duplicateFilter;selectedRecycle.clear();
  atlasPage=0;
  if(duplicateFilter){
    const rarity = $("#recycle-rarity").value;
    const duplicates = recyclableCards(cards).filter(card => !rarity || card.rarity === rarity);
    for(const card of duplicates)if(RANK[card.rarity]<=RANK.SR)selectedRecycle.add(card.cardId);
    showToast(duplicates.length ? `已筛出 ${duplicates.length} 张重复卡，SSR 和 UR 留待手动选择。` : "没有符合条件的重复卡。");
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
    const result=await recycleAtomically(ids,{expectedUpdatedAt:state.updatedAt});state=result.state;const removed=new Set(result.removed);cards=cards.filter(card=>!removed.has(card.cardId));selectedRecycle.clear();duplicateFilter=false;
    renderProfile();renderHome();renderAtlas();showToast(`已回收 ${result.removed.length} 张重复卡，获得 ◈ ${result.coins} 见闻币。`);
  }catch(error){await handleWriteError(error, "回收失败，存档未写入。");}
  finally{busy=false;renderAtlasGrid();}
}

async function toggleCard(card,key){
  if (busy) return;
  busy = true;
  try {
    const saved = await saveCard({...card, [key]: !card[key]}, {flag: key, expectedUpdatedAt: state.updatedAt});
    state = saved.state;
    cards = cards.map(existing => existing.cardId === card.cardId ? saved.card : existing);
    if (key === "favorite") showToast(saved.card.favorite ? "已加入收藏" : "已取消收藏");
    else showToast(saved.card.locked ? "卡牌已锁定" : "已解除锁定");
  } catch (error) {
    await handleWriteError(error, "无法更新卡牌。");
  } finally {
    busy = false;
    renderAll();
  }
}

function openCardDetail(cardId) {
  const card = cards.find(item => item.cardId === cardId);
  const person = card && personMap().get(card.personId);
  if (person) openDetail(person, card);
}

function openDetail(person, card = null) {
  const record = state.discovered?.[person.personId];
  activeDetail = {
    personId: person.personId,
    cardId: card?.cardId ?? null,
    ageYears: card?.ageYears ?? record?.lastAgeYears ?? null,
  };
  renderDetail();
  $("#detail-dialog").showModal();
}

function detailAges() {
  const id = activeDetail.personId;
  return getAgeVersions(state.discovered?.[id], cards, id);
}

function selectDetailAge(ageYears, focus) {
  if (busy || ageYears === activeDetail.ageYears) return;
  activeDetail.ageYears = ageYears;
  activeDetail.cardId = null;
  renderDetail(focus);
}

function renderDetail(focus) {
  const person = personMap().get(activeDetail.personId);
  if (!person) return;
  const ages = detailAges();
  const selectedIndex = Math.max(0, ages.findIndex(entry => entry.ageYears === activeDetail.ageYears));
  const selected = ages[selectedIndex];
  const card = selected?.cards.find(item => item.cardId === activeDetail.cardId) ?? selected?.cards[0] ?? null;
  const age = selected?.ageYears ?? Math.max(0, activeDetail.ageYears ?? 0);
  activeDetail.ageYears = age;
  activeDetail.cardId = card?.cardId ?? null;
  const life = getLifeSlice(person, age);
  const eventRows = life.events.map(event => `
    <li class="timeline-item${event.position === "after" ? " is-after" : ""}">
      <b>${fmtYear(event.year)}</b>${esc(event.text)}
    </li>`);
  const snapshotMarker = `<li class="timeline-item is-current" aria-current="true">
    <b>${life.approximate ? "约 " : ""}${fmtYear(life.year)}</b>${age} 岁的人生切片
  </li>`;
  const following = life.events.findIndex(event => event.position === "after");
  eventRows.splice(following < 0 ? eventRows.length : following, 0, snapshotMarker);
  const rarity = RARITY_META[person.rarity] || RARITY_META.N;
  const dates = `${fmtYear(person.birthYear)} — ${fmtYear(person.deathYear)}${person.approximateDates ? "（约）" : ""}`;
  const stats = STATS.map(([key, label]) => `
    <div class="stat-row"><span>${label}</span><div class="stat-track"><span style="width:${person.stats?.[key] || 0}%"></span></div><b>${person.stats?.[key] || 0}</b></div>`).join("");
  const talents = (person.talents ?? []).map(talent => `
    <div class="talent"><strong>${esc(talent.name)}</strong><small>${esc(talent.field)} · ${esc(talent.grade)}</small></div>`).join("");
  const content = $("#detail-content");
  content.innerHTML = `
    <div class="detail-content">
      <div class="detail-header">
        <div class="detail-portrait"><canvas role="img" aria-label="${esc(person.name)} ${age} 岁像素卡面"></canvas></div>
        <div class="detail-copy">
          <span class="rarity-badge" style="position:static;display:inline-block;--rarity-color:${rarity.color}">${person.rarity} · ${rarity.label}</span>
          <h2 id="detail-name">${esc(person.name)}</h2>
          <div class="subtitle">${esc(person.en || `${person.period} · ${person.region}`)}</div>
          <p>${esc(person.bio || "")}</p>
          <div class="detail-tags">
            ${(person.domains ?? []).map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}
            <span class="tag">${esc(person.region)}</span>
          </div>
          <div class="detail-source">${esc(person.location)} · ${dates} · 终身影响力 ${person.impact}/100</div>
        </div>
      </div>
      <section class="life-slice" aria-label="年龄版本">
        <div><strong>${age} 岁 · ${esc(life.stage)}</strong>
          <span data-slice-year>${life.approximate ? "约 " : ""}${fmtYear(life.year)}</span>
          <span data-age-ownership>${selected?.cards.length ? `持有 ${selected.cards.length} 张` : "仅有发现记录"}</span>
        </div>
        ${ages.length > 1 ? `
          <div class="age-picker">
            <button class="button secondary" data-age-step="-1" type="button" aria-label="前一年龄" ${selectedIndex === 0 ? "disabled" : ""}>←</button>
            <select data-detail-age aria-label="已发现的年龄">${ages.map(({ageYears}) => `
              <option value="${ageYears}" ${ageYears === age ? "selected" : ""}>${ageYears} 岁</option>`).join("")}</select>
            <button class="button secondary" data-age-step="1" type="button" aria-label="后一年龄" ${selectedIndex === ages.length - 1 ? "disabled" : ""}>→</button>
          </div>` : ""}
      </section>
      <section class="detail-section"><h3>人生时间线</h3><ol class="timeline">${eventRows.join("")}</ol></section>
      <section class="detail-section"><h3>终身六维</h3><div class="stat-grid">${stats}</div></section>
      <section class="detail-section"><h3>天赋</h3><div class="talent-list">${talents || '<span class="muted">尚无天赋记录</span>'}</div></section>
      ${person.source === "generated" && person.wish ? `<section class="detail-section"><h3>人生愿望</h3><p class="muted">${esc(person.wish)}</p></section>` : ""}
      <div class="detail-actions">
        ${card ? `
          <button class="button secondary" data-detail-flag="favorite" type="button">${card.favorite ? "★ 取消收藏" : "☆ 收藏此卡"}</button>
          <button class="button secondary" data-detail-flag="locked" type="button">${card.locked ? "▣ 解除锁定" : "□ 锁定此卡"}</button>` : ""}
        ${person.source === "historical" && person.sourceUrl ? `<a class="button secondary" href="${esc(person.sourceUrl)}" target="_blank" rel="noreferrer">查看资料 ↗</a>` : ""}
      </div>
    </div>`;
  drawPortrait($("canvas", content), person, card?.artSeed ?? person.seed, age);
  if (focus) {
    const control = $(focus, content);
    (control && !control.disabled ? control : $("[data-detail-age]", content))?.focus({preventScroll: true});
  }
}

async function detailClick(event) {
  if (busy) return;
  const step = event.target.closest("[data-age-step]");
  if (step) {
    const ages = detailAges();
    const index = ages.findIndex(entry => entry.ageYears === activeDetail.ageYears);
    const direction = Number(step.dataset.ageStep);
    const next = ages[index + direction];
    if (next) selectDetailAge(next.ageYears, `[data-age-step="${direction}"]`);
    return;
  }
  const flag = event.target.closest("[data-detail-flag]");
  const card = flag && cards.find(item => item.cardId === activeDetail.cardId);
  if (card) {
    await toggleCard(card, flag.dataset.detailFlag);
    renderDetail(`[data-detail-flag="${flag.dataset.detailFlag}"]`);
  }
}

function showOdds(){
  const current = new Set(getMarket(state).offers.map(offer => offer.packId));
  const visible = ALL_PACKS.filter(pack => current.has(pack.id) || state.inventory[pack.id] > 0);
  const table=`<table class="odds-table"><thead><tr><th>卡包</th><th>N</th><th>R</th><th>SR</th><th>SSR</th><th>UR</th></tr></thead><tbody>${visible.map(pack=>`<tr><td>${esc(pack.name)}<br><small>${pack.cards}张 · ${pack.xp} XP</small></td>${effectiveOdds(pack,state.level).map(value=>`<td>${value.toFixed(value<1?2:1)}%</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("#odds-content").innerHTML=`<div class="odds-content"><h2>卡包抽取概率</h2><p class="muted">当前旅人等级 ${state.level}。每张卡独立抽取。主题包缺少候选人物的稀有度显示为 0%。</p>${table}</div>`;
  $("#odds-dialog").showModal();
}

function fillSupplyTypes(){
  $("#supply-type").innerHTML=PACKS.map(pack=>`<option value="${pack.id}">${esc(pack.name)}</option>`).join("");updateSupplyButton();
}
function updateSupplyButton(){
  const input = $("#supply-amount");
  const pack = PACK_BY_ID.get($("#supply-type").value);
  const button = $("#supply-submit");
  button.disabled = busy || !input.validity.valid || !pack;
  button.textContent = input.validity.valid && pack ? `加入 ${input.valueAsNumber} 包${pack.name}` : "加入库存";
}
function countVersionClick(){
  if (busy || $("#supply-dialog").open) return;
  const result=trackVersionTap(versionClicks);versionClicks=result.count;clearTimeout(versionTimer);versionTimer=setTimeout(()=>{versionClicks=0;},2300);
  if(result.unlocked){clearTimeout(versionTimer);updateSupplyButton();$("#supply-dialog").showModal();}
}
async function giveSupply(event){
  event.preventDefault();
  if (busy) return;
  const amount=$("#supply-amount").valueAsNumber;
  const pack=PACKS.find(item=>item.id===$("#supply-type").value);
  if(!pack || !Number.isInteger(amount))return;
  if(amount>1000&&!window.confirm(`即将补给 ${amount.toLocaleString()} 个「${pack.name}」卡包。补给会写入本地存档。继续吗？`))return;
  busy=true;
  $("#supply-submit").disabled=true;
  try{const next=grantPackSupply(state,pack.id,amount);state=await saveState(next,{expectedUpdatedAt:state.updatedAt});$("#supply-dialog").close();showToast(`已将 ${amount.toLocaleString()} 个「${pack.name}」包加入库存。`);}
  catch(error){await handleWriteError(error, "补给失败，存档未写入。");}
  finally{busy=false;updateSupplyButton();renderAll();}
}

async function downloadSave(){
  try{const snapshot=await exportSnapshot();const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=`one-in-a-billion-save-${new Date().toISOString().slice(0,10)}.json`;link.click();URL.revokeObjectURL(url);showToast("存档已导出到下载目录。");}
  catch(error){showToast(`导出失败：${error.message}`);}
}
async function importSave(event){
  const file=event.target.files?.[0];event.target.value="";if(!file || busy)return;
  busy=true;
  try{
    const snapshot=prepareSnapshot(JSON.parse(await file.text()));
    if(!window.confirm(`将导入 ${snapshot.people.length} 份人物档案、${snapshot.cards.length} 张卡牌，并替换当前本地存档。是否继续？`))return;
    await replaceSnapshot(snapshot, {expectedUpdatedAt:state.updatedAt});
    await loadSession();
    selectedRecycle.clear();atlasPage=0;
    renderAll();showToast("存档已恢复。");
  }catch(error){await handleWriteError(error, "导入失败，无法读取这个存档。");}
  finally{busy=false;renderAll();}
}

function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3100);}

boot();
