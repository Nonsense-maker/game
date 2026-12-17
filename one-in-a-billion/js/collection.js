const REGION_ORDER = [
  "东亚", "东南亚", "南亚", "中亚", "西亚",
  "非洲", "欧洲", "北美洲", "南美洲", "大洋洲",
];

export function getCollectionSummary(state, catalog = []) {
  const discovered = state?.discovered ?? {};
  const historicalIds = new Set();
  const byRegion = new Map();
  let found = 0;

  for (const person of catalog) {
    if (person?.source !== "historical" || typeof person.personId !== "string" || !person.personId ||
        historicalIds.has(person.personId)) {
      continue;
    }
    historicalIds.add(person.personId);

    const name = person.region || "其他地区";
    const info = byRegion.get(name) || { name, found: 0, total: 0 };
    info.total++;
    if (Object.hasOwn(discovered, person.personId)) {
      info.found++;
      found++;
    }
    byRegion.set(name, info);
  }

  const regionNames = [...REGION_ORDER, ...[...byRegion.keys()].filter(name => !REGION_ORDER.includes(name))];
  return { found, total: historicalIds.size, regions: regionNames.flatMap(name => byRegion.has(name) ? [byRegion.get(name)] : []) };
}

function element(document, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function progress(document, { found, total }, label) {
  const track = element(document, "progress", "collection-progress");
  track.max = total || 1;
  track.value = found;
  track.setAttribute("aria-label", label);
  return track;
}

export function renderCollectionSummary(container, state, catalog) {
  const score = getCollectionSummary(state, catalog);
  const document = container.ownerDocument;
  const wasOpen = container.querySelector("details")?.open ?? false;
  container.classList.add("collection-summary");

  const heading = element(document, "div", "collection-summary-head");
  heading.append(
    element(document, "strong", "collection-summary-title", "历史人物收集"),
    element(document, "span", "collection-count", `${score.found} / ${score.total}`),
  );
  container.replaceChildren(heading, progress(document, score, "历史人物收集进度"));

  if (!score.regions.length) return;
  const details = element(document, "details", "collection-regions");
  details.open = wasOpen;
  details.append(element(document, "summary", "", "各地区进度"));
  const list = element(document, "ul", "collection-region-list");
  for (const region of score.regions) {
    const item = element(document, "li", "collection-region");
    const label = element(document, "button", "collection-region-label");
    label.type = "button";
    label.dataset.collectionRegion = region.name;
    label.setAttribute("aria-pressed", "false");
    label.append(
      element(document, "span", "", region.name),
      element(document, "span", "collection-count", `${region.found} / ${region.total}`),
    );
    item.append(label, progress(document, region, `${region.name}收集进度`));
    list.append(item);
  }
  details.append(list);
  container.append(details);
}
