// The same valley from dawn to night. Each pack has its own sky, water and ridge colours.
const palettes = {
  daily:   ["#81b9ac", "#ffe9ae", "#fff9ce", "#a5b699", "#729d85", "#417767", "#26574a", "#143e39", "#9dc9a8", "#d49454"],
  journey: ["#5398bb", "#f6e4bc", "#fff6cc", "#93b4bc", "#7097a6", "#3d758e", "#285671", "#163e55", "#81c4d3", "#cc8257"],
  archive: ["#666599", "#fbd5bb", "#fff0d8", "#b0a1b8", "#8c81a1", "#635b85", "#494669", "#302e4e", "#afa8c6", "#cb835b"],
  epic:    ["#d37751", "#ffdd95", "#fff5bd", "#d99461", "#af674a", "#874e43", "#5d3632", "#3a2b2d", "#edaf66", "#f3b952"],
  legend:  ["#24294f", "#c0798e", "#fff0ca", "#946281", "#67486b", "#4c4165", "#303357", "#1d233e", "#996389", "#efa55e"],
  theme:   ["#588c9c", "#f8dcaa", "#fff1cc", "#b6b58a", "#899875", "#607968", "#405a53", "#243d40", "#94b9aa", "#df7951"],
};

export function drawJourneyScene(canvas, pack) {
  const key = pack?.themeRegion ? "theme" : pack?.id;
  const [sky, horizon, light, distant, hill, leaf, pine, ink, lake, tile] = palettes[key] ?? palettes.daily;
  const width = canvas.width = 320;
  const height = canvas.height = 128;
  const context = canvas.getContext("2d");
  function box(color, x, y, w = 1, h = 1) {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  let seed = 713;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const gradient = context.createLinearGradient(0, 0, 0, 75);
  gradient.addColorStop(0, sky);
  gradient.addColorStop(1, horizon);
  box(gradient, 0, 0, width, height);
  if (key === "legend" || key === "archive") {
    for (let i = 0; i < 70; i++) box(light, random() * width, random() * 38);
  }
  const sunX = window.matchMedia("(max-width: 730px)").matches ? 230 : 173;
  for (let y = -13; y <= 13; y++) {
    const half = Math.round(Math.sqrt(13 ** 2 - y ** 2));
    box(light, sunX - half, 32 + y, 2 * half + 1);
  }
  for (const [x, y, size] of [[70, 24, 38], [120, 36, 52], [186, 13, 24], [222, 42, 38], [272, 25, 46], [33, 11, 20]]) {
    box(light + "9e", x, y, size, 1);
    box(light + "9e", x + 6, y - 2, size * .65, 2);
    box(light + "9e", x + 13, y - 4, size * .32, 2);
    box(light + "75", x - 9, y + 3, size * .5, 1);
  }
  for (const [x, y] of [[139, 24], [146, 21], [152, 25], [259, 32], [265, 29]]) {
    box(pine, x, y, 2);
    box(pine, x + 2, y + 1);
    box(pine, x + 3, y, 2);
  }

  function mountain(x, y, color, shadow) {
    for (let row = 0; row < 86 - y; row++) {
      const left = x - row * 1.28 + Math.sin(row * .42) * 2;
      const right = x + row * 1.5 + Math.cos(row * .24) * 3;
      box(color, left, y + row, right - left);
      const edge = x + row * .36 + Math.sin(row * .74) * 3;
      if (edge < right) box(shadow, edge, y + row, right - edge);
    }
  }
  mountain(89, 28, distant, hill);
  mountain(133, 44, distant, hill);
  mountain(212, 34, distant, hill);
  mountain(256, 47, distant, hill);
  mountain(303, 27, hill, leaf);
  box(horizon + "60", 0, 57, width, 17);
  for (let x = 0; x < width; x++) {
    const top = 66 + 6 * Math.sin(x * .05 - .5) - 3 * Math.sin(x * .112) - random() * 3;
    box(hill, x, top, 1, 84 - top);
    box(leaf, x, top + 7 - random() * 3, 1, 16);
  }
  box(lake, 0, 80, width, 48);
  for (let i = 0; i < 410; i++) {
    const x = random() * width;
    const y = 80 + random() * 48;
    box(Math.abs(x - sunX) < random() * 26 ? light : sky, x, y, 1 + random() * 7);
  }

  function tree(x, base, size, shade, sunlit) {
    box(shade, x - 1, base - size, 2, size);
    for (let tier = 0; tier < 4; tier++) {
      const length = Math.ceil(size * (.23 + tier * .04));
      for (let i = 0; i < length; i++) {
        const y = base - size + tier * size * .18 + i;
        const radius = Math.floor(i * .5 + random() * 1.5);
        box(shade, x - radius, y, radius * 2 + 1);
        if (radius) box(sunlit, x - radius, y, Math.ceil(radius * .7));
      }
    }
  }
  function roof(x, y, radius, color) {
    for (let i = 0; i < 5; i++) box(color, x - radius * (i + 1) / 5, y + i, radius * 2 * (i + 1) / 5);
    box(ink, x - radius, y + 5, radius * 2);
    box(color, x - radius - 1, y + 3, 2);
    box(color, x + radius - 1, y + 3, 2);
  }
  for (let x = 244; x < width; x += 4) tree(x, 83, 8 + random() * 22, pine, leaf);
  for (let floor = 0; floor < 3; floor++) {
    const y = 48 + floor * 10;
    const radius = 6 + floor * 2;
    box(ink, 276 - radius, y + 5, 2 * radius, 6);
    for (let x = 277 - radius; x < 276 + radius; x += 4) box(light, x, y + 7, 2, 3);
    roof(276, y, radius + 4, pine);
    box(tile, 276 - radius, y + 6, radius * 2);
  }
  box(ink, 276, 42, 1, 7);
  box(tile, 275, 43, 3);
  for (const x of [247, 258, 290, 302]) {
    box(horizon, x - 5, 79, 10, 5);
    box(ink, x, 80, 2, 4);
    roof(x, 73, 7, tile);
  }
  for (let x = 0; x < width; x++) {
    if (x >= 235) box(pine, x, 84, 1, 2 + (x - 235) * .1);
    const leftBank = 96 - Math.max(0, x - 102) * .29 + 1.5 * Math.sin(x * .11);
    if (leftBank > 80) box(leaf, x, 80, 1, leftBank - 80);
    const front = 115 + 9 * Math.sin(x * .04) - Math.max(0, x - 259) * .35;
    box(leaf, x, front - random() * 3, 1, 27);
    box(pine, x, front + 2 - random() * 2, 1, 26);
  }
  for (let x = 85; x < 148; x += 5) tree(x, 90, 12 + random() * 27, pine, leaf);
  for (const [x, size] of [[111, 68], [125, 54], [139, 29], [153, 18], [289, 26], [300, 41], [311, 69], [319, 88]]) {
    tree(x, 118, size, ink, pine);
  }
  for (let x = 0; x < width; x++) {
    const edge = 124 - 4 * Math.sin(x * .07) - random() * 4;
    box(ink, x, edge, 1, 12);
    if (random() < .12) box(random() < .5 ? tile : light, x, edge - 2, 2, 1);
  }
}
