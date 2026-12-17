export const OPENING_HISTORY_LIMIT = 40;

const numberFormat = new Intl.NumberFormat("zh-CN");
const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  hourCycle: "h23",
});

function isOpening(entry, knownRarities) {
  if (!entry || typeof entry.packId !== "string" || !entry.packId.trim() ||
      !Number.isSafeInteger(entry.at) || entry.at <= 0 || !Number.isFinite(new Date(entry.at).getTime()) ||
      !Number.isSafeInteger(entry.count) || entry.count <= 0 ||
      !Array.isArray(entry.rarities) || entry.rarities.length !== entry.count) {
    return false;
  }
  for (const rarity of entry.rarities) {
    if (!knownRarities.has(rarity)) return false;
  }
  return true;
}

function formatTotal(value, unit) {
  return Number.isSafeInteger(value) && value >= 0 ? `${numberFormat.format(value)} ${unit}` : "—";
}

export function renderOpeningHistory(container, state, packs, rarities) {
  const document = container.ownerDocument;
  function element(tag, className, text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  const openedPacks = state?.openedPacks;
  const summary = element("dl", "opening-history-summary");
  for (const [label, value] of [
    ["累计开包", formatTotal(openedPacks, "包")],
    ["累计经验", formatTotal(state?.totalXP, "XP")],
  ]) {
    const stat = document.createElement("div");
    const name = document.createElement("dt");
    const total = document.createElement("dd");
    name.textContent = label;
    total.textContent = value;
    stat.append(name, total);
    summary.append(stat);
  }

  const knownRarities = new Set(rarities);
  const history = Array.isArray(state?.history) ? state.history : [];
  // Packs in the same batch can share a timestamp. Preserve newest append order for ties.
  const openings = history.filter(entry => isOpening(entry, knownRarities)).reverse()
    .sort((left, right) => right.at - left.at).slice(0, OPENING_HISTORY_LIMIT);

  if (!openings.length) {
    const message = openedPacks > 0 || history.length
      ? "这份存档没有可显示的开包明细。之后的开包会记录在这里。"
      : "还没有开包记录。开包后可以在这里查看每包抽到的卡片稀有度。";
    container.replaceChildren(summary, element("p", "opening-history-empty", message));
    return;
  }

  const packById = new Map(packs.map(pack => [pack.id, pack]));
  const list = element("ol", "opening-history-list");
  list.setAttribute("role", "list");
  list.setAttribute("aria-label", `最近 ${openings.length} 包的记录，按时间从新到旧排列`);
  for (const opening of openings) {
    const pack = packById.get(opening.packId);
    const item = element("li", "opening-history-entry");
    if (pack?.color) item.style.setProperty("--history-pack-color", pack.color);

    const identity = element("div", "opening-history-identity");
    const date = new Date(opening.at);
    const time = element("time", "opening-history-time", dateFormat.format(date));
    time.dateTime = date.toISOString();
    identity.append(element("strong", "opening-history-pack", pack?.name ?? "未知卡包"), time);

    const rarityCounts = new Map();
    for (const rarity of opening.rarities) {
      rarityCounts.set(rarity, (rarityCounts.get(rarity) ?? 0) + 1);
    }
    const breakdown = element("div", "opening-history-rarities");
    for (const rarity of knownRarities) {
      const count = rarityCounts.get(rarity);
      if (!count) continue;
      const badge = element("span", "opening-history-rarity", `${rarity} × ${numberFormat.format(count)}`);
      badge.dataset.rarity = rarity;
      breakdown.append(badge);
    }

    item.append(identity, element("span", "opening-history-count", `${numberFormat.format(opening.count)} 张`), breakdown);
    list.append(item);
  }
  container.replaceChildren(summary, list);
}
