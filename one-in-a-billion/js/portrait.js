const WIDTH = 96;
const HEIGHT = 120;

const SCENES = {
  "东亚": { terrain: "mountains", sky: "#9fb9ab", horizon: "#e9cd92", far: "#6f9691", near: "#507c72", floor: "#435d4a" },
  "南亚": { terrain: "river", sky: "#d8a478", horizon: "#f3ce84", far: "#a76e70", near: "#725d77", floor: "#765344" },
  "东南亚": { terrain: "river", sky: "#9fba9c", horizon: "#f2d29b", far: "#619982", near: "#417b6d", floor: "#436855" },
  "中亚": { terrain: "desert", sky: "#b28e96", horizon: "#e9bc8d", far: "#ae7774", near: "#88606c", floor: "#5a4d5e" },
  "西亚": { terrain: "desert", sky: "#bc8d83", horizon: "#f1be82", far: "#b48175", near: "#926369", floor: "#634a53" },
  "非洲": { terrain: "savanna", sky: "#d59063", horizon: "#efc894", far: "#bd7960", near: "#87634f", floor: "#664e40" },
  "欧洲": { terrain: "town", sky: "#8fa8bd", horizon: "#cec6aa", far: "#7b8b9d", near: "#5c6d80", floor: "#4a5063" },
  "北美洲": { terrain: "forest", sky: "#8fabb7", horizon: "#e1c4a1", far: "#788c9c", near: "#567b78", floor: "#405c5d" },
  "南美洲": { terrain: "mountains", sky: "#a0ac91", horizon: "#edc78b", far: "#8e837f", near: "#687b61", floor: "#4d654f" },
  "大洋洲": { terrain: "coast", sky: "#88b7b5", horizon: "#ebc99c", far: "#679b9e", near: "#547d7f", floor: "#526d61" },
};

const SKIN = [
  ["#824e42", "#b77457", "#d4976e"], ["#925c47", "#c28763", "#e6ab7b"],
  ["#a56f56", "#d29a70", "#edbc91"], ["#b68269", "#e1af83", "#f6cba1"],
  ["#613f38", "#8f5847", "#bd7e5e"], ["#513935", "#744c40", "#a77457"],
];
const HAIR = ["#332829", "#302622", "#461f24", "#453530", "#543c33", "#5b4740"];
const CLOTHES = [
  ["#223f39", "#497160", "#6d9b7d"], ["#313751", "#516b91", "#809caa"],
  ["#512f3f", "#8e4f55", "#b97870"], ["#533f35", "#997143", "#bc965e"],
  ["#40374f", "#715b86", "#9a78a4"], ["#3d4c32", "#69724e", "#8e9860"],
];
const FRAME = {
  N: ["#3e4846", "#9da89f", "#d9e2d7"],
  R: ["#2c4258", "#7099bd", "#cadff1"],
  SR: ["#493758", "#ad86ca", "#eed3ff"],
  SSR: ["#5b402d", "#ce9e54", "#ffdf95"],
  UR: ["#513750", "#d48b9f", "#ffdfaf"],
};

// Art direction for selected historical figures. Ancient attire and scenes are stylized.
const PORTRAIT_DETAILS = {
  "real-qin-shihuang": { hair: "crown", garment: 2, skin: 2, symbol: "scroll" },
  "real-confucius": { hair: "knot", garment: 3, skin: 2, symbol: "scroll", beard: true },
  "real-newton": { hair: "curls", garment: 1, skin: 3, symbol: "orb" },
  "real-einstein": { hair: "wild", garment: 5, skin: 3, symbol: "chalk", beard: true },
  "real-leonardo-da-vinci": { hair: "long", garment: 2, skin: 2, symbol: "brush", beard: true },
  "real-ibn-sina": { hair: "wrap", garment: 0, skin: 1, symbol: "book", beard: true },
  "real-marie-curie": { hair: "knot", garment: 1, skin: 3, symbol: "flask" },
  "real-mansa-musa": { hair: "wrap", garment: 3, skin: 5, symbol: "coin" },
  "real-li-bai": { hair: "knot", garment: 1, skin: 2, symbol: "scroll", beard: true },
  "real-zheng-he": { hair: "cap", garment: 2, skin: 2, symbol: "compass" },
  "real-neil-armstrong": { hair: "crop", garment: 1, skin: 3, symbol: "orb" },
  "real-ada-lovelace": { hair: "curls", garment: 4, skin: 3, symbol: "book" },
  "real-frida-kahlo": { hair: "flowers", garment: 2, skin: 2, symbol: "brush" },
  "real-harriet-tubman": { hair: "wrap", garment: 1, skin: 5, symbol: "lantern" },
  "real-hokusai": { hair: "knot", garment: 0, skin: 2, symbol: "brush" },
  "real-bessie-coleman": { hair: "cap", garment: 3, skin: 4, symbol: "compass" },
  "real-hypatia": { hair: "long", garment: 4, skin: 2, symbol: "orb" },
  "real-pachacuti": { hair: "crown", garment: 2, skin: 1, symbol: "sun" },
};

function hash(value) {
  let number = 2166136261;
  for (const char of String(value)) {
    number ^= char.codePointAt(0);
    number = Math.imul(number, 16777619);
  }
  return number >>> 0;
}

function randomFrom(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * limit);
  };
}

function pixels(context) {
  function box(color, x, y, width, height) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
  function shape(color, points) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
  }
  return { box, shape };
}

function background({ box, shape }, scene, random, period) {
  const { terrain, sky, horizon, far, near, floor } = scene;
  box(sky, 0, 0, WIDTH, HEIGHT);
  box(horizon, 0, 30, WIDTH, 25);
  const sunX = 19 + random(48);
  box("#e9d7ad", sunX - 6, 17, 12, 12);
  box("#f8e6b9", sunX - 4, 15, 8, 16);
  box("#f8e6b9", sunX - 8, 19, 16, 8);
  for (let i = 0; i < 8; i++) {
    const x = random(84) + 6;
    const y = random(34) + 9;
    box(i % 2 ? "#eddbb4" : "#e0caa5", x, y, 3 + random(12), 1);
  }
  shape(far, [[0, 48], [13, 40], [23, 44], [38, 33], [55, 48], [71, 37], [89, 40], [96, 36], [96, 88], [0, 88]]);
  shape(near, [[0, 58], [11, 50], [25, 54], [35, 48], [48, 59], [66, 49], [79, 53], [91, 46], [96, 51], [96, 96], [0, 96]]);
  box(floor, 0, 79, WIDTH, 41);
  if (terrain === "coast" || terrain === "river") {
    box("#688f91", 0, 63, WIDTH, 16);
    shape("#91b0a4", [[0, 64], [96, 64], [96, 69], [63, 68], [44, 71], [19, 70], [0, 74]]);
    shape(floor, [[0, 94], [17, 81], [28, 80], [52, 74], [74, 78], [96, 75], [96, 100], [0, 100]]);
    for (let i = 0; i < 9; i++) box("#c0beb0", random(90), 64 + random(13), 3 + random(7), 1);
    box("#4e655d", 76, 72, 12, 2);
    shape("#d6b789", [[79, 70], [79, 61], [86, 70]]);
  } else if (terrain === "desert" || terrain === "savanna") {
    shape("#a97a5b", [[0, 67], [13, 62], [26, 61], [42, 66], [58, 70], [77, 64], [96, 63], [96, 81], [0, 87]]);
    if (terrain === "desert") {
      for (const [x, y, w] of [[8, 56, 14], [19, 63, 10], [76, 57, 17]]) {
        box(near, x, y, w, 15);
        box(near, x + 2, y - 3, w - 4, 5);
        box("#d5a979", x + 5, y + 5, 2, 4);
      }
    } else {
      tree(box, 15, 64, 13, floor);
      tree(box, 81, 59, 17, near);
    }
  } else if (terrain === "town") {
    const modern = /现代|近代|当代/.test(period);
    for (const [x, y, w] of [[6, 61, 12], [17, 52, 12], [75, 53, 14], [86, 60, 10]]) {
      box("#7a7376", x, y, w, 22);
      if (modern) box("#6b6370", x - 1, y - 2, w + 2, 3);
      else shape("#6b6370", [[x - 2, y + 2], [x + Math.floor(w / 2), y - 7], [x + w + 2, y + 2]]);
      box("#dab695", x + 3, y + 5, 2, 4);
      box("#ad9a8d", x + 7, y + 11, 2, 4);
    }
  } else {
    for (const [x, y, w] of [[12, 60, 10], [6, 72, 8], [81, 60, 13], [87, 72, 11]]) {
      tree(box, x, y, w, near);
    }
    if (terrain === "mountains") {
      box("#d6b285", 13, 75, 15, 9);
      shape(floor, [[10, 76], [20, 67], [31, 76]]);
      box(near, 19, 78, 3, 6);
    }
  }
  for (let i = 0; i < 30; i++) {
    const x = random(94);
    const y = 81 + random(37);
    box(i % 3 ? near : "#a99a74", x, y, 1 + random(4), 1);
  }
}

function tree(box, x, y, spread, color) {
  const half = Math.floor(spread / 2);
  box(color, x, y, 2, 23);
  box(color, x - half, y + 3, spread + 1, 4);
  box(color, x - half + 2, y, spread - 3, 3);
  box(color, x - half + 3, y + 7, spread - 4, 3);
}

function propFor(person) {
  const job = [person.occupation, ...(person.domains || [])].join(" ");
  if (/航海|飞行|航天|船|探险/.test(job)) return "compass";
  if (/画|艺术|艺术家|雕刻|书法|音乐/.test(job)) return "brush";
  if (/帝|统治|王|政治|领袖/.test(job)) return "scroll";
  if (/物理|医学|化学|医|药/.test(job)) return "flask";
  if (/科学|数学|天文|工程/.test(job)) return "orb";
  if (/史学|文学|哲学|教育|作家|诗/.test(job)) return "book";
  if (/商|贸易|经济/.test(job)) return "coin";
  if (/农|农人|种植/.test(job)) return "wheat";
  return "lantern";
}

function figure(context, person, details, appearance, age) {
  const child = age < 13;
  const senior = age >= 58;
  const scale = age < 6 ? .67 : child ? .81 : 1;
  context.save();
  context.translate(48, 99);
  context.scale(scale, scale);
  const { box, shape } = pixels(context);
  const [shade, mid, light] = SKIN[details.skin ?? appearance(6)];
  const [darkCoat, coat, coatTrim] = CLOTHES[details.garment ?? appearance(6)];
  const hairColor = HAIR[appearance(HAIR.length)];
  const hair = senior ? "#c1ac99" : hairColor;
  const eyesWide = 2 + appearance(2);
  const hairStyle = child && /crown|cap/.test(details.hair) ? "crop" : details.hair || ["crop", "long", "curls", "knot"][appearance(4)];
  const ink = "#332c2f";
  const shoulder = child ? 15 : 19;

  box("#353e3b", -24, 0, 48, 2);
  box("#353e3b", -17, -2, 34, 5);
  shape(ink, [[-shoulder, -35], [-10, -43], [10, -43], [shoulder, -35], [25, -14], [19, -10], [17, 2], [-18, 2], [-19, -9], [-25, -14]]);
  shape(darkCoat, [[-shoulder + 2, -33], [-9, -41], [9, -41], [shoulder - 2, -33], [22, -15], [17, -12], [14, 0], [-15, 0], [-17, -12], [-22, -15]]);
  shape(coat, [[-14, -33], [-8, -38], [9, -38], [15, -31], [12, -2], [-12, -2]]);
  shape(coatTrim, [[-9, -42], [9, -42], [10, -37], [1, -26], [-1, -26], [-10, -37]]);
  shape(darkCoat, [[-6, -40], [6, -40], [7, -37], [0, -31], [-7, -37]]);
  box("#c4a26c", -13, -9, 26, 2);
  box("#dfbf87", -2, -10, 4, 4);
  box(coatTrim, -17, -22, 2, 8);
  box(darkCoat, 11, -22, 2, 8);
  box(mid, -21, -15, 5, 4);
  box(mid, 16, -15, 5, 4);
  box(shade, -5, -47, 10, 9);

  if (hairStyle === "long" || hairStyle === "curls" || hairStyle === "flowers") {
    shape(ink, [[-10, -68], [10, -68], [14, -60], [15, -44], [11, -40], [-12, -40], [-15, -47], [-14, -60]]);
    box(hair, -13, -62, 26, 19);
    box(hairColor, -13, -50, 3, 9);
    box(hairColor, 10, -48, 4, 8);
  }
  shape(ink, [[-9, -69], [9, -69], [13, -63], [13, -54], [10, -46], [6, -42], [-7, -42], [-12, -47], [-14, -55], [-14, -63]]);
  box(shade, -12, -60, 24, 10);
  box(shade, -10, -50, 20, 5);
  box(mid, -9, -64, 18, 19);
  box(mid, -10, -60, 21, 11);
  box(light, -8, -62, 13, 6);
  box(light, -8, -52, 5, 3);
  box(light, 5, -52, 3, 2);
  box(shade, -12, -56, 3, 5);
  box(shade, 10, -56, 3, 5);
  box(hairColor, -8, -57, 5, 1);
  box(hairColor, 3, -57, 5, 1);
  box(ink, -7, -55, eyesWide, 1);
  box(ink, 4, -55, eyesWide, 1);
  box(shade, 0, -54, 2, 4);
  box(light, -1, -53, 1, 3);
  box("#74453e", -2, -47, 4, 1);

  drawHair(box, shape, hairStyle, hair, hairColor, ink, age);
  if (!child && age > 22 && details.beard) {
    box(hair, -7, -45, 14, 3);
    box(hair, -4, -43, 8, senior ? 7 : 3);
    box(hairColor, -3, -45, 6, 1);
    box("#74453e", -2, -46, 4, 1);
  }
  if (senior) {
    box(shade, -8, -53, 3, 1);
    box(shade, 5, -53, 3, 1);
  }
  drawProp(box, child ? "lantern" : details.symbol || propFor(person));
  context.restore();
}

function drawHair(box, shape, style, hair, shadow, ink, age) {
  shape(hair, [[-13, -60], [-13, -66], [-8, -70], [9, -70], [13, -65], [12, -58], [9, -62], [7, -65], [1, -65], [-3, -62], [-10, -63], [-11, -59]]);
  if (style === "knot" && age >= 10) {
    box(ink, -4, -77, 8, 8);
    box(hair, -3, -76, 6, 6);
    box("#c4a26c", -4, -71, 8, 1);
  }
  if (style === "curls" || style === "wild") {
    for (const [x, y] of [[-15, -62], [-15, -58], [-14, -53], [10, -62], [11, -58], [10, -53], [-11, -68], [-6, -72], [1, -71], [7, -69]]) {
      box(ink, x, y, 5, 4);
      box(hair, x + 1, y, 4, 3);
    }
    if (style === "wild" && age >= 36) box("#e0cfb8", -9, -72, 18, 3);
  }
  if (style === "flowers") {
    for (const x of [-11, -6, 1, 7]) {
      box("#983f4d", x, -69, 5, 4);
      box("#de7868", x + 1, -70, 3, 2);
      box("#e7ad73", x + 2, -68, 1, 1);
    }
  }
  if (style === "wrap") {
    shape("#ded0a7", [[-14, -66], [-10, -71], [-4, -72], [10, -72], [14, -68], [14, -63], [-13, -61]]);
    box("#b29d79", -13, -64, 26, 2);
    box("#efe2b9", -9, -70, 17, 2);
  }
  if (style === "cap") {
    box(ink, -11, -74, 22, 6);
    box(shadow, -8, -73, 16, 2);
    box("#ad875e", -13, -68, 26, 2);
    box(ink, -13, -66, 26, 3);
  }
  if (style === "crown") {
    box(ink, -14, -73, 28, 7);
    box("#bb8d52", -16, -74, 32, 3);
    box("#dfb571", -16, -73, 32, 1);
    for (const x of [-15, -12, 11, 14]) box("#d8ae6e", x, -71, 1, 8);
  }
}

function drawProp(box, symbol) {
  const rim = "#393133";
  const gilt = "#d7ad6a";
  const paper = "#eadbb0";
  switch (symbol) {
    case "book":
    case "scroll":
      box(rim, 13, -24, 12, 12);
      box(paper, 14, -23, 10, 9);
      box(gilt, 14, -23, 2, 9);
      box(rim, 18, -20, 5, 1);
      box(gilt, 16, -17, 6, 1);
      break;
    case "brush":
    case "wheat":
    case "chalk":
      box(rim, 19, -30, 3, 17);
      box(gilt, 20, -28, 1, 14);
      box(symbol === "brush" ? "#b96867" : paper, 18, -32, 5, 4);
      box(paper, 21, -26, 3, 1);
      break;
    case "flask":
      box(rim, 18, -27, 5, 6);
      box(rim, 15, -21, 11, 9);
      box("#bad1bd", 19, -26, 3, 7);
      box("#bad1bd", 16, -20, 9, 7);
      box("#6d9a85", 17, -17, 7, 3);
      box("#ecdfb7", 17, -19, 2, 3);
      break;
    case "coin":
    case "compass":
    case "sun":
    case "orb":
      box(rim, 16, -25, 9, 12);
      box(rim, 14, -23, 13, 8);
      box(gilt, 17, -24, 7, 10);
      box(gilt, 15, -22, 11, 6);
      box(paper, 17, -22, 5, 5);
      box("#845c53", 20, -22, 1, 5);
      box("#845c53", 19, -20, 3, 1);
      break;
    default:
      box(rim, 14, -24, 11, 13);
      box(gilt, 16, -25, 7, 2);
      box(gilt, 15, -22, 9, 9);
      box(paper, 17, -22, 5, 7);
      box("#ab714d", 19, -16, 1, 3);
  }
}

function edge({ box }, rarity) {
  const [frameDark, frame, shine] = FRAME[rarity] || FRAME.N;
  box(frameDark, 0, 0, WIDTH, 4);
  box(frameDark, 0, HEIGHT - 4, WIDTH, 4);
  box(frameDark, 0, 0, 4, HEIGHT);
  box(frameDark, WIDTH - 4, 0, 4, HEIGHT);
  box(frame, 3, 3, WIDTH - 6, 1);
  box(frame, 3, HEIGHT - 4, WIDTH - 6, 1);
  box(frame, 3, 4, 1, HEIGHT - 8);
  box(frame, WIDTH - 4, 4, 1, HEIGHT - 8);
  for (const [x, y, directionX, directionY] of [[5, 5, 1, 1], [90, 5, -1, 1], [5, 114, 1, -1], [90, 114, -1, -1]]) {
    for (let n = 0; n < 7; n++) {
      box(shine, x + n * directionX, y, 1, 1);
      box(shine, x, y + n * directionY, 1, 1);
    }
  }
  if (rarity === "SSR" || rarity === "UR") {
    box(frameDark, 42, 2, 12, 4);
    box(shine, 47, 4, 2, 7);
    box(shine, 44, 7, 8, 1);
  }
  if (rarity === "UR") {
    box("#94cab8", 24, 3, 18, 1);
    box("#bda6ec", 54, 3, 18, 1);
    box("#bda6ec", 24, HEIGHT - 4, 18, 1);
    box("#94cab8", 54, HEIGHT - 4, 18, 1);
  }
}

export function drawPortrait(canvas, person, artSeed = 0, ageYears = 0) {
  if (!canvas || !person) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  context.imageSmoothingEnabled = false;
  const age = Math.max(0, Number(ageYears) || 0);
  const appearance = randomFrom(hash(person.personId || person.name));
  const scene = SCENES[person.region] || SCENES["东亚"];
  const sprite = pixels(context);
  background(sprite, scene, randomFrom(hash(`${person.personId}:${artSeed}`)), person.period || "");
  figure(context, person, PORTRAIT_DETAILS[person.personId] || {}, appearance, age);
  edge(sprite, person.rarity);
}
