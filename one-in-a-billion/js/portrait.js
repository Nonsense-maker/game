const WIDTH = 96;
const HEIGHT = 120;

const SCENES = {
  "han-library": { terrain: "interior", sky: "#aa7961", horizon: "#f3dca8", far: "#825342", near: "#633937", floor: "#4b3234" },
  "telegraph-room": { terrain: "interior", sky: "#90a1a2", horizon: "#f3cd93", far: "#705348", near: "#493536", floor: "#3e3d46" },
  "high-himalayas": { terrain: "glacier", sky: "#759fbe", horizon: "#d7e6e0", far: "#7898b0", near: "#587b9b", floor: "#bccfdb" },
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
  "jurassic-coast": { terrain: "coast", sky: "#a3b7bc", horizon: "#d9c3a0", far: "#a29479", near: "#8c715d", floor: "#636155" },
  "central-ranges": { terrain: "ranges", sky: "#8fb1be", horizon: "#ebc183", far: "#aa777c", near: "#ab624a", floor: "#9a7055" },
  "victoria-river": { terrain: "ranges", sky: "#a5baad", horizon: "#e4be7f", far: "#a37c77", near: "#9a6551", floor: "#89644c" },
  "optics-room": { terrain: "interior", sky: "#514758", horizon: "#9c8882", far: "#383943", near: "#6d5355", floor: "#4a4148" },
  "drawing-studio": { terrain: "interior", sky: "#b2bbb3", horizon: "#dce3cd", far: "#778e94", near: "#877d72", floor: "#686e68" },
  "architecture-studio": { terrain: "interior", sky: "#a7a6aa", horizon: "#dcd8ce", far: "#6c707f", near: "#857380", floor: "#5a5665" },
  "recording-room": { terrain: "interior", sky: "#a79581", horizon: "#dec29c", far: "#64584f", near: "#8d7264", floor: "#695348" },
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
  ["#775744", "#c5a785", "#e6d5b3"], ["#5c3b34", "#b65f35", "#ec9955"],
  ["#26413c", "#477663", "#9ab788"], ["#433241", "#9e4665", "#df89a1"],
  ["#302e37", "#464552", "#686376"],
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
  // Portrait references include Nobel Prize, NASA, Leiden Libraries and the Library of Congress.
  "real-tagore": {
    hair: "long", garment: 3, skin: 1, beard: "full", symbol: "book", careerAge: 17,
  },
  "real-kalpana-chawla": {
    hair: "bob", garment: 1, careerGarment: 7, skin: 1, accessory: "flight-patch",
    symbol: "shuttle", careerAge: 32,
  },
  "real-kartini": {
    hair: "knot", garment: 6, skin: 1, accessory: "woven-edge", symbol: "letter", careerAge: 19,
  },
  "real-liliuokalani": {
    hair: "flowers", garment: 4, skin: 1, accessory: "sash", accessoryAge: 52,
    symbol: "score", careerAge: 28,
  },
  // Tupaia's chart provides the visual cue, while the likeness and clothing are interpretive.
  "real-tupaia": { hair: "knot", garment: 3, skin: 4, symbol: "chart", careerAge: 18 },
  "real-gabriela-mistral": {
    hair: "swept", garment: 1, skin: 2, accessory: "shawl", symbol: "book", careerAge: 16,
  },
  "real-santos-dumont": {
    hair: "straw-hat", garment: 6, skin: 2, symbol: "biplane", careerAge: 24,
  },
  "real-wangari-maathai": {
    hair: "wrap", headwearColor: "#527974", garment: 8, skin: 5, accessory: "woven-edge",
    symbol: "seedling", careerAge: 37,
  },
  "real-miriam-makeba": {
    hair: "short-curls", garment: 9, skin: 5, accessory: "earrings", symbol: "microphone", careerAge: 20,
  },
  "real-katherine-johnson": {
    hair: "short-curls", garment: 2, skin: 4, accessory: "glasses", accessoryAge: 35,
    symbol: "orbit", careerAge: 35,
  },
  // Court clothes and the older portraits are interpretive, including the choice of colors.
  "real-murasaki-shikibu": {
    hair: "long", garment: 4, skin: 2, accessory: "court-layers", symbol: "scroll", careerAge: 30,
  },
  "real-artemisia-gentileschi": {
    hair: "curls", careerHair: "wrap", headwearColor: "#e0d5bb",
    garment: 2, skin: 3, accessory: "white-collar", symbol: "palette", careerAge: 17,
  },
  "real-hildegard-of-bingen": {
    hair: "long", careerHair: "veil", garment: 5, careerGarment: 1,
    skin: 3, symbol: "score", careerAge: 14,
  },
  "real-ulugh-beg": {
    hair: "crop", careerHair: "wrap", headwearColor: "#76a29a", garment: 1, careerGarment: 4,
    skin: 2, beard: true, symbol: "armillary", careerAge: 30,
  },
  "real-ousmane-sembene": {
    hair: "short-curls", careerHair: "woven-cap", headwearColor: "#987046",
    garment: 0, careerGarment: 3, skin: 5, accessory: "woven-edge", symbol: "movie-camera", careerAge: 40,
  },
  "real-hatshepsut": {
    hair: "long", careerHair: "nemes", garment: 6, skin: 1,
    accessory: "royal-collar", symbol: "sun", careerAge: 32,
  },
  // Anning's bonnet and ammonite take cues from the Geological Society portrait.
  "real-mary-anning": {
    hair: "knot", careerHair: "bonnet", garment: 0, skin: 3, scene: "jurassic-coast",
    accessory: "neck-ribbon", symbol: "ammonite", careerAge: 12,
  },
  // The eclipse diagram recalls Wang's lamp, tabletop and mirror demonstration.
  "real-wang-zhenyi": {
    hair: "knot", garment: 8, careerGarment: 4, skin: 2,
    accessory: "scholar-robe", symbol: "eclipse-model", careerAge: 18,
  },
  "real-tesla": {
    hair: "crop", careerHair: "side-part", garment: 5, careerGarment: 1, skin: 3,
    accessory: "moustache", accessoryAge: 24, symbol: "tesla-coil", careerAge: 34,
  },
  "real-albert-namatjira": {
    hair: "short-curls", garment: 5, careerGarment: 6, skin: 4, scene: "central-ranges",
    accessory: "white-collar", symbol: "watercolours", careerAge: 32,
  },
  "real-mercedes-sosa": {
    hair: "long", garment: 2, careerGarment: 9, skin: 2,
    accessory: "poncho", accessoryAge: 30, symbol: "microphone", careerAge: 20,
  },
  // The portrait and violin reference the National Portrait Gallery's Zitkála-Šá record.
  "real-zitkala-sa": {
    hair: "long", careerHair: "braids", garment: 2, careerGarment: 6, skin: 1,
    accessory: "white-collar", symbol: "violin", careerAge: 22,
  },
  // The optics experiment is documented. The likeness and medieval clothing are interpretive.
  "real-ibn-al-haytham": {
    hair: "crop", careerHair: "wrap", headwearColor: "#d9c29c", garment: 0, careerGarment: 3,
    skin: 1, beard: true, careerScene: "optics-room", symbol: "camera-obscura", careerAge: 45,
  },
  "real-maryam-mirzakhani": {
    hair: "long", careerHair: "side-part", garment: 4, careerGarment: 1, skin: 2,
    accessory: "work-shirt", careerScene: "drawing-studio", symbol: "geometry-sheets", careerAge: 27,
  },
  "real-zaha-hadid": {
    hair: "bob", garment: 2, careerGarment: 10, skin: 2,
    accessory: "draped-collar", careerScene: "architecture-studio", symbol: "architectural-model", careerAge: 27,
  },
  "real-maria-orosa": {
    hair: "knot", careerHair: "swept", garment: 8, careerGarment: 6, skin: 1,
    accessory: "white-collar", symbol: "preserves", careerAge: 29,
  },
  // The phonograph recalls the 1899 session preserved by the National Film and Sound Archive.
  "real-fanny-cochrane-smith": {
    hair: "swept", garment: 4, careerGarment: 10, skin: 1,
    accessory: "high-collar", accessoryAge: 22, careerScene: "recording-room", symbol: "phonograph", careerAge: 65,
  },
  // The National Archives photograph records Lingiari holding the lease documents at Daguragu.
  "real-vincent-lingiari": {
    hair: "short-curls", careerHair: "stockman-hat", garment: 5, careerGarment: 1, skin: 4,
    accessory: "work-shirt", scene: "victoria-river", symbol: "lease-document", careerAge: 56,
  },
  // Ban Zhao's slips and Shen Kuo's suspended needle are period-inspired illustrations.
  "real-ban-zhao": {
    hair: "long", careerHair: "pinned-knot", garment: 2, careerGarment: 0, skin: 2,
    accessory: "court-layers", accessoryAge: 18, careerScene: "han-library", symbol: "bound-slips", careerAge: 47,
  },
  "real-shen-kuo": {
    hair: "knot", careerHair: "scholar-cap", garment: 0, careerGarment: 1, skin: 2, beard: true,
    accessory: "scholar-robe", accessoryAge: 20, symbol: "suspended-needle", careerAge: 57,
  },
  // Zheng Xie's 1742 Orchids and Bamboo provides the date for the ink painting.
  "real-zheng-banqiao": {
    hair: "crop", careerHair: "cap", garment: 8, careerGarment: 5, skin: 2, beard: true,
    accessory: "scholar-robe", accessoryAge: 20, symbol: "bamboo-painting", careerAge: 49,
  },
  "real-bashō": {
    hair: "crop", careerHair: "traveller-hat", garment: 3, careerGarment: 10, skin: 2,
    accessory: "traveller-strap", symbol: "walking-staff", careerAge: 45,
  },
  "real-maria-sibylla-merian": {
    hair: "curls", garment: 4, careerGarment: 2, skin: 3,
    accessory: "white-collar", accessoryAge: 18, careerScene: "drawing-studio", symbol: "butterfly-study", careerAge: 52,
  },
  "real-janaki-ammal": {
    hair: "knot", careerHair: "swept", garment: 1, careerGarment: 8, skin: 1,
    accessory: "shawl", accessoryAge: 20, symbol: "sugarcane", careerAge: 37,
  },
  // The brass key references the Smithsonian's 1844 Morse–Vail telegraph transmitter.
  "real-morse": {
    hair: "side-part", careerHair: "swept", garment: 1, careerGarment: 10, skin: 3, beard: true,
    accessory: "white-collar", accessoryAge: 20, careerScene: "telegraph-room", symbol: "telegraph-key", careerAge: 53,
  },
  "real-edmund-hillary": {
    hair: "crop", careerHair: "climbing-hood", garment: 1, careerGarment: 7, skin: 3,
    accessory: "climbing-rope", careerScene: "high-himalayas", symbol: "ice-axe", careerAge: 34,
  },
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
  if (terrain === "interior") {
    const windowX = 9 + random(6);
    box(far, windowX, 16, 21, 37);
    box(horizon, windowX + 2, 18, 17, 33);
    box(near, windowX + 10, 18, 1, 33);
    box(near, windowX + 2, 32, 17, 2);
    box(near, windowX - 2, 52, 25, 3);
    box(far, 72, 48, 20, 3);
    for (const [x, height] of [[74, 8], [77, 11], [80, 7], [87, 10]]) {
      box(x % 2 ? far : near, x, 48 - height, 3, height);
    }
    box(near, 0, 77, WIDTH, 4);
    box(floor, 0, 81, WIDTH, 39);
    for (const y of [88, 101, 114]) box(near, 0, y, WIDTH, 1);
    return;
  }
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
  if (terrain === "glacier") {
    for (const [x, y] of [[15, 33], [73, 24], [92, 41]]) {
      shape(near, [[x - 24, 69], [x, y], [x + 25, 69]]);
      shape("#f0f1e8", [[x - 19, 62], [x, y], [x + 12, y + 21], [x + 1, y + 13],
        [x - 3, y + 22], [x - 9, y + 19]]);
    }
    shape(floor, [[0, 55], [31, 79], [66, 72], [96, 54], [96, 83], [0, 83]]);
    shape("#e7e9e5", [[0, 63], [31, 83], [70, 78], [96, 67], [96, 79], [29, 91], [0, 82]]);
  } else if (terrain === "coast" || terrain === "river") {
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
  } else if (terrain === "ranges") {
    shape("#cc8c60", [[0, 63], [21, 58], [34, 62], [46, 61], [57, 71], [74, 66], [96, 60], [96, 82], [0, 82]]);
    shape("#dfae78", [[0, 80], [19, 77], [33, 79], [51, 74], [77, 78], [96, 75], [96, 81], [0, 86]]);
    tree(box, 15, 63, 12, "#6a755e");
    tree(box, 82, 55, 17, "#65745d");
    box("#e0b690", 82, 65, 1, 15);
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
  const inCareer = age >= (details.careerAge ?? 13);
  const accessory = age >= (details.accessoryAge ?? details.careerAge ?? 13) ? details.accessory : null;
  const scale = age < 6 ? .67 : child ? .81 : 1;
  context.save();
  context.translate(48, 99);
  context.scale(scale, scale);
  const { box, shape } = pixels(context);
  const [shade, mid, light] = SKIN[details.skin ?? appearance(6)];
  const garment = inCareer ? details.careerGarment ?? details.garment : details.garment;
  const [darkCoat, coat, coatTrim] = CLOTHES[garment ?? appearance(6)];
  const hairColor = HAIR[appearance(HAIR.length)];
  const hair = senior ? "#c1ac99" : hairColor;
  const eyesWide = 2 + appearance(2);
  const chosenHair = inCareer ? details.careerHair ?? details.hair : details.hair;
  const hairStyle = /^(crown|cap|straw-hat)$/.test(chosenHair) && !inCareer
    ? "crop"
    : chosenHair || ["crop", "long", "curls", "knot"][appearance(4)];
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

  if (["long", "curls", "flowers", "bob"].includes(hairStyle)) {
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

  drawHair(box, shape, hairStyle, hair, hairColor, ink, age, details.headwearColor);
  if (!child && age > 22 && details.beard) {
    box(hair, -7, -45, 14, 3);
    box(hair, -4, -43, 8, senior ? 7 : 3);
    box(hairColor, -3, -45, 6, 1);
    box("#74453e", -2, -46, 4, 1);
    if (details.beard === "full" && age >= 34) {
      shape(hair, [[-10, -53], [-7, -45], [7, -45], [10, -53], [11, -43], [6, -34], [0, -29], [-7, -34], [-11, -42]]);
      shape(senior ? "#e8dcba" : hairColor, [[-7, -43], [0, -38], [6, -43], [4, -35], [0, -32]]);
    }
  }
  if (senior) {
    box(shade, -8, -53, 3, 1);
    box(shade, 5, -53, 3, 1);
  }
  drawAccessory(box, shape, accessory, coatTrim, ink);
  const symbol = inCareer ? details.symbol || propFor(person) : child ? "lantern" : "book";
  drawProp(box, shape, symbol);
  context.restore();
}

function drawHair(box, shape, style, hair, shadow, ink, age, headwearColor) {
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
    shape(headwearColor || "#ded0a7", [[-14, -66], [-10, -71], [-4, -72], [10, -72], [14, -68], [14, -63], [-13, -61]]);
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
  if (style === "straw-hat") {
    shape("#ad8457", [[-12, -68], [-9, -77], [7, -77], [11, -73], [12, -68]]);
    box("#e6d1a0", -8, -76, 15, 4);
    box("#4c3c3a", -11, -71, 23, 3);
    box("#d4b785", -16, -68, 33, 3);
    box("#ac855d", -13, -65, 28, 1);
  }
  if (style === "bob") {
    box(hair, -13, -65, 3, 15);
    box(hair, 10, -63, 4, 15);
    box(shadow, -13, -49, 4, 3);
    box(shadow, 10, -47, 4, 2);
  }
  if (style === "short-curls") {
    for (const [x, y] of [[-13, -66], [-9, -70], [-4, -72], [1, -72], [6, -70], [10, -66]]) {
      box(ink, x, y, 5, 4);
      box(hair, x + 1, y, 4, 3);
    }
  }
  if (style === "swept") {
    shape(hair, [[-14, -63], [-13, -69], [-4, -73], [5, -72], [13, -68], [13, -58],
      [10, -56], [9, -64], [6, -68], [2, -67], [-5, -62], [-12, -58]]);
    shape(shadow, [[-11, -65], [-4, -70], [5, -71], [2, -68], [-5, -65]]);
  }
  if (style === "veil") {
    const cloth = "#353945";
    shape(cloth, [[-15, -48], [-17, -63], [-13, -72], [-7, -75], [8, -75], [14, -71],
      [17, -62], [16, -46], [21, -36], [12, -32], [10, -50], [9, -64], [-9, -64],
      [-11, -48], [-10, -34], [-19, -39]]);
    box("#ebe0c8", -11, -66, 22, 3);
    shape("#dbccb3", [[-12, -61], [-9, -61], [-9, -50], [-5, -45], [7, -45],
      [10, -50], [10, -61], [13, -61], [13, -49], [9, -43], [3, -41], [-5, -42], [-11, -47]]);
  }
  if (style === "woven-cap") {
    shape(ink, [[-14, -65], [-12, -73], [11, -74], [15, -66], [13, -63], [-12, -63]]);
    box(headwearColor || "#987046", -11, -72, 23, 7);
    box("#d1ac70", -11, -71, 23, 1);
    box("#d1ac70", -12, -65, 25, 1);
    for (const x of [-8, -2, 4, 10]) {
      box("#705342", x, -69, 2, 3);
      box("#d1ac70", x, -69, 2, 1);
    }
  }
  if (style === "nemes") {
    const blue = "#345970";
    const gold = "#d8b466";
    shape(ink, [[-14, -71], [15, -71], [19, -38], [8, -34], [10, -62], [-10, -62],
      [-8, -34], [-19, -38]]);
    box(blue, -13, -70, 27, 7);
    shape(blue, [[-14, -64], [-10, -63], [-9, -38], [-17, -39]]);
    shape(blue, [[14, -64], [10, -63], [9, -38], [17, -39]]);
    box(gold, -13, -67, 27, 2);
    box(gold, -1, -74, 3, 8);
    box(gold, 0, -75, 3, 2);
    for (const y of [-60, -56, -52, -48, -44, -40]) {
      const edge = y <= -52 ? 14 : y <= -44 ? 15 : 16;
      box(gold, -edge, y, edge - 8, 1);
      box(gold, 9, y, edge - 8, 1);
    }
  }
  if (style === "bonnet") {
    shape(ink, [[-19, -65], [-18, -72], [-12, -78], [4, -79], [12, -75], [16, -66],
      [13, -50], [10, -48], [11, -64], [-11, -64], [-12, -51], [-16, -53]]);
    shape("#c7a578", [[-18, -66], [-16, -72], [-11, -76], [4, -77], [11, -74],
      [14, -67], [12, -56], [10, -66], [-12, -66], [-14, -55]]);
    box("#ecddbe", -12, -67, 24, 3);
    box("#ecddbe", -14, -64, 2, 11);
    box("#ecddbe", 11, -65, 2, 11);
    box("#a88362", -16, -71, 28, 2);
  }
  if (style === "side-part") {
    shape(hair, [[-14, -61], [-14, -68], [-9, -73], [4, -73], [13, -69], [13, -61],
      [9, -65], [4, -68], [0, -65], [-10, -64], [-12, -59]]);
    shape(shadow, [[-11, -69], [-5, -72], [4, -72], [-2, -68], [-10, -67]]);
  }
  if (style === "braids") {
    for (const [x, end] of [[-14, -29], [9, -26]]) {
      shape(ink, [[x - 1, -64], [x + 5, -61], [x + 5, end], [x, end + 2], [x - 1, -44]]);
      box(hair, x, -59, 4, end + 57);
      for (let y = -54; y < end - 2; y += 4) box(shadow, x + ((y + 54) % 8 === 0 ? 1 : 0), y, 3, 1);
      box("#b1725b", x, end - 3, 5, 2);
    }
  }
  if (style === "stockman-hat") {
    shape(ink, [[-12, -68], [-10, -76], [-4, -77], [4, -75], [10, -76], [13, -68], [19, -70],
      [18, -65], [12, -62], [-12, -62], [-20, -65], [-20, -68]]);
    shape("#b39971", [[-11, -67], [-9, -75], [-4, -76], [4, -74], [9, -75], [12, -67],
      [18, -69], [17, -65], [11, -64], [-13, -64], [-18, -66]]);
    box("#675247", -12, -69, 24, 2);
    box("#d0b98c", -9, -74, 3, 4);
  }
  if (style === "pinned-knot") {
    box(ink, -7, -77, 12, 9);
    box(hair, -5, -79, 8, 10);
    box("#ce9a50", -12, -73, 23, 2);
    box("#7ebfa7", -13, -74, 4, 4);
    box("#c8504d", 9, -74, 3, 3);
    box("#f3cb81", 11, -71, 1, 5);
  }
  if (style === "scholar-cap") {
    box("#222635", -10, -76, 20, 11);
    box("#3d4152", -8, -75, 13, 6);
    box("#222635", -22, -67, 44, 3);
    box("#485269", -13, -66, 26, 2);
    box("#c1935d", -2, -67, 4, 3);
  }
  if (style === "traveller-hat") {
    shape(ink, [[-23, -62], [0, -78], [23, -62], [21, -60], [-21, -60]]);
    shape("#b58753", [[-20, -63], [0, -76], [20, -63]]);
    shape("#dcb980", [[-19, -63], [0, -76], [-6, -63]]);
    box("#f0cf91", -21, -63, 42, 2);
    box("#8d6943", -15, -67, 30, 1);
  }
  if (style === "climbing-hood") {
    shape(ink, [[-19, -41], [-17, -66], [-11, -75], [10, -75], [17, -66],
      [19, -41], [10, -40], [11, -62], [-11, -62], [-10, -40]]);
    shape("#ad4d34", [[-18, -42], [-16, -65], [-10, -74], [9, -74], [16, -65],
      [18, -42], [11, -42], [12, -64], [-12, -64], [-11, -42]]);
    box(ink, -15, -68, 30, 4);
    for (const x of [-10, 1]) {
      box("#e6daca", x, -70, 9, 7);
      box("#203f52", x + 1, -69, 7, 5);
      box("#65b2c0", x + 2, -69, 3, 2);
    }
  }
}

function drawAccessory(box, shape, accessory, trim, ink) {
  switch (accessory) {
    case "flight-patch":
      box("#354754", -10, -36, 7, 6);
      box("#deebe2", -9, -35, 2, 2);
      box("#edc77e", 4, -33, 7, 2);
      break;
    case "woven-edge":
      for (const x of [-15, 13]) {
        box(trim, x, -32, 2, 19);
        for (const y of [-30, -26, -22, -18]) box("#a8785f", x, y, 2, 1);
      }
      break;
    case "sash":
      shape("#6ba49b", [[-13, -37], [-8, -40], [13, -14], [13, -7], [9, -10]]);
      box("#eccf98", 6, -18, 4, 4);
      break;
    case "shawl":
      shape("#b2a1b4", [[-17, -32], [-9, -42], [-5, -37], [12, -14], [11, -7], [-5, -18]]);
      box("#d7c7c1", -11, -36, 3, 3);
      break;
    case "earrings":
      box("#e2ba71", -13, -50, 2, 5);
      box("#e2ba71", 11, -50, 2, 5);
      break;
    case "glasses":
      for (const x of [-9, 2]) {
        box(ink, x, -57, 8, 1);
        box(ink, x, -52, 8, 1);
        box(ink, x, -56, 1, 4);
        box(ink, x + 7, -56, 1, 4);
      }
      box(ink, -1, -55, 3, 1);
      break;
    case "court-layers":
      shape("#b7716d", [[-11, -40], [-7, -41], [3, -28], [11, -40], [14, -37], [3, -23]]);
      shape("#d7bc9d", [[-9, -39], [-7, -39], [3, -26], [11, -39], [12, -38], [3, -24]]);
      box("#829477", -15, -18, 4, 2);
      box("#aa79a4", -15, -15, 4, 2);
      break;
    case "white-collar":
      shape("#e6d6bf", [[-10, -40], [-4, -38], [0, -32], [5, -38], [10, -40], [11, -37], [0, -29], [-11, -37]]);
      box("#d8c6aa", -20, -18, 5, 3);
      break;
    case "royal-collar":
      shape("#bd8e53", [[-13, -39], [-8, -41], [1, -33], [9, -41], [14, -39], [13, -34], [1, -27], [-12, -34]]);
      shape("#508389", [[-10, -38], [-8, -39], [1, -32], [9, -39], [12, -37], [1, -29]]);
      for (const x of [-8, -5, -2, 1, 4, 7, 10]) box("#e0bf73", x, -33 + Math.min(3, 4 - Math.abs(x - 1) / 3), 1, 2);
      break;
    case "neck-ribbon":
      box("#a8584f", -6, -42, 12, 2);
      shape("#b76255", [[-7, -40], [-2, -41], [1, -38], [6, -40], [7, -36], [2, -35], [3, -31], [-1, -34], [-3, -32], [-3, -36], [-7, -36]]);
      box("#d48b6d", -2, -39, 4, 2);
      break;
    case "scholar-robe":
      shape("#c3ac99", [[-11, -40], [-7, -41], [7, -31], [13, -30], [13, -27], [6, -28]]);
      box("#a582a8", -15, -20, 5, 2);
      box("#a582a8", 10, -20, 5, 2);
      break;
    case "moustache":
      shape(ink, [[-6, -49], [-3, -51], [3, -51], [7, -48], [4, -47], [0, -48], [-4, -47]]);
      break;
    case "poncho":
      shape("#46383d", [[-20, -33], [-9, -41], [0, -35], [9, -41], [19, -34], [23, -22],
        [11, -16], [0, -13], [-11, -16], [-23, -22]]);
      shape("#a45358", [[-19, -30], [-16, -33], [0, -23], [16, -33], [20, -29], [0, -19]]);
      shape("#d08767", [[-17, -27], [0, -22], [17, -27], [18, -25], [0, -20], [-18, -25]]);
      break;
    case "work-shirt":
      shape(trim, [[-9, -40], [-4, -40], [0, -32], [-6, -35], [-10, -32]]);
      shape(trim, [[4, -40], [9, -40], [10, -32], [6, -35], [0, -32]]);
      box(ink, 0, -31, 1, 20);
      box(trim, 5, -28, 6, 1);
      break;
    case "draped-collar":
      shape("#777181", [[-12, -37], [-8, -41], [-3, -36], [6, -32], [13, -33], [12, -29], [4, -27], [-6, -31]]);
      shape("#312d38", [[-11, -34], [-8, -35], [1, -30], [12, -28], [10, -23], [1, -25], [-6, -29]]);
      break;
    case "high-collar":
      box("#696375", -6, -43, 12, 4);
      box("#bcae9d", -5, -42, 10, 1);
      box("#827689", -1, -37, 2, 22);
      for (const y of [-36, -31, -26, -21]) box("#cbb790", 0, y, 1, 1);
      break;
    case "traveller-strap":
      shape("#a07f64", [[-15, -38], [-11, -39], [12, -12], [9, -10]]);
      box("#534039", -15, -21, 14, 9);
      box("#9d755a", -14, -20, 12, 4);
      box("#e3c082", -9, -18, 2, 3);
      break;
    case "climbing-rope":
      for (const x of [-13, -10, -7]) {
        shape("#f3cb85", [[x, -38], [x + 1, -39], [x + 6, -27], [x + 5, -20],
          [x, -15], [x - 2, -16], [x + 3, -21], [x + 4, -27]]);
      }
      box(ink, 1, -33, 1, 23);
      break;
  }
}

function drawProp(box, shape, symbol) {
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
    case "letter":
    case "score":
    case "chart":
    case "orbit":
      box(rim, 12, -25, 16, 12);
      box(paper, 13, -24, 14, 10);
      if (symbol === "letter") {
        for (const [x, y] of [[14, -23], [17, -22], [20, -21], [23, -22]]) box(gilt, x, y, 3, 1);
        box("#b46054", 19, -19, 3, 3);
      } else if (symbol === "score") {
        for (const y of [-22, -20, -18, -16]) box(gilt, 15, y, 10, 1);
        box(rim, 17, -19, 2, 2);
        box(rim, 19, -23, 1, 5);
        box(rim, 22, -17, 2, 2);
        box(rim, 24, -21, 1, 5);
      } else {
        const curveColor = symbol === "orbit" ? "#4a7480" : "#9a7350";
        for (const [x, y] of [[15, -17], [17, -19], [20, -21], [23, -22]]) box(curveColor, x, y, 3, 1);
        box(rim, 22, -18, 2, 2);
        box(rim, 16, -22, 1, 1);
      }
      break;
    case "seedling":
      box(rim, 15, -20, 12, 7);
      box("#ac785b", 16, -19, 10, 5);
      box("#749456", 20, -30, 2, 11);
      box("#a5bb75", 16, -29, 5, 3);
      box("#8ba35b", 22, -32, 5, 4);
      box("#cbcd8f", 25, -32, 2, 1);
      break;
    case "microphone":
      box(rim, 19, -27, 4, 14);
      box("#887f86", 20, -26, 2, 12);
      box(rim, 17, -33, 8, 7);
      box("#b5acaa", 18, -32, 6, 4);
      box("#6f6971", 18, -30, 6, 1);
      break;
    case "biplane":
      box(rim, 12, -26, 17, 3);
      box(paper, 13, -25, 15, 1);
      box(rim, 15, -21, 14, 3);
      box(gilt, 16, -20, 12, 1);
      box(rim, 17, -24, 1, 6);
      box(rim, 24, -24, 1, 6);
      box(rim, 19, -17, 6, 2);
      break;
    case "shuttle":
      box(rim, 18, -33, 6, 16);
      box(paper, 19, -32, 4, 12);
      box(rim, 19, -30, 4, 2);
      box(paper, 16, -25, 10, 5);
      box("#ca8257", 19, -16, 4, 2);
      break;
    case "palette":
      box(rim, 13, -24, 15, 8);
      box(gilt, 15, -25, 9, 10);
      box("#bc7768", 16, -23, 2, 2);
      box("#6d8e7b", 20, -24, 2, 2);
      box(paper, 22, -20, 2, 2);
      box(rim, 25, -29, 2, 10);
      box("#a26564", 25, -30, 2, 3);
      break;
    case "armillary":
      box(rim, 14, -25, 14, 12);
      box(gilt, 15, -26, 12, 1);
      box(gilt, 15, -14, 12, 1);
      box(gilt, 15, -23, 1, 7);
      box(gilt, 26, -23, 1, 7);
      box(gilt, 20, -25, 2, 10);
      box(paper, 16, -20, 10, 1);
      box(rim, 18, -12, 6, 2);
      break;
    case "movie-camera":
      box(rim, 14, -24, 12, 9);
      box("#59676a", 15, -23, 10, 7);
      box(rim, 26, -23, 3, 5);
      box("#adbdba", 26, -22, 2, 3);
      for (const x of [14, 21]) {
        box(rim, x, -29, 5, 5);
        box("#8b9996", x + 1, -28, 3, 3);
      }
      box(rim, 19, -15, 2, 4);
      break;
    case "ammonite":
      shape(rim, [[17, -29], [24, -29], [29, -25], [29, -18], [25, -15], [16, -15], [13, -20], [13, -24]]);
      shape("#9f8a73", [[17, -28], [24, -28], [28, -24], [28, -19], [24, -16], [16, -17], [14, -21], [14, -24]]);
      box(paper, 17, -26, 7, 1);
      box(paper, 24, -25, 2, 6);
      box(paper, 18, -19, 7, 1);
      box(paper, 17, -23, 2, 4);
      box(paper, 19, -23, 4, 1);
      box(paper, 22, -22, 1, 2);
      break;
    case "eclipse-model":
      box(rim, 12, -26, 19, 12);
      box(paper, 13, -25, 17, 10);
      box("#b87755", 14, -22, 3, 4);
      box(gilt, 15, -23, 1, 6);
      box("#ad875f", 19, -20, 5, 2);
      box("#ad875f", 21, -18, 1, 2);
      box("#60838a", 26, -22, 3, 4);
      box("#95b3aa", 27, -22, 2, 2);
      break;
    case "tesla-coil":
      box(rim, 14, -17, 15, 4);
      box(rim, 17, -27, 9, 10);
      box("#828a8e", 14, -29, 15, 3);
      box("#d0d5d1", 16, -30, 11, 2);
      for (const y of [-25, -23, -21, -19]) box("#ce9469", 18, y, 7, 1);
      shape("#bfe5de", [[21, -31], [26, -38], [27, -37], [24, -34], [30, -35], [26, -31], [26, -33]]);
      box(gilt, 15, -16, 13, 1);
      break;
    case "watercolours":
      box(rim, 12, -26, 17, 13);
      box(paper, 13, -25, 15, 10);
      box("#95b1ae", 14, -24, 13, 4);
      shape("#c48166", [[14, -19], [19, -22], [22, -22], [27, -19], [27, -17], [14, -17]]);
      box("#8c9978", 16, -20, 2, 3);
      box(rim, 29, -29, 2, 13);
      box(gilt, 29, -25, 1, 8);
      break;
    case "violin":
      shape(rim, [[15, -18], [14, -22], [17, -25], [21, -24], [27, -31], [30, -31],
        [30, -28], [24, -22], [25, -19], [22, -15], [18, -14]]);
      shape("#c1865c", [[15, -21], [17, -24], [21, -23], [28, -30], [29, -29], [23, -22],
        [24, -19], [21, -16], [18, -15], [16, -17]]);
      shape("#e6be81", [[17, -18], [22, -22], [28, -29], [23, -22], [18, -17]]);
      box(rim, 18, -20, 3, 1);
      break;
    case "camera-obscura":
      box(rim, 12, -29, 21, 16);
      box("#536071", 13, -28, 19, 14);
      box("#9aaea9", 21, -27, 1, 5);
      box("#9aaea9", 21, -21, 1, 6);
      box("#d5cab3", 30, -27, 1, 12);
      shape("#f3c478", [[14, -27], [21, -22], [30, -17], [30, -16], [21, -21], [14, -26]]);
      shape("#f3c478", [[14, -17], [21, -22], [30, -26], [30, -25], [21, -21], [14, -16]]);
      box("#f3c478", 20, -22, 2, 1);
      break;
    case "geometry-sheets":
      box(rim, 13, -24, 17, 11);
      box("#cfc0a5", 14, -23, 15, 9);
      box(rim, 16, -27, 16, 11);
      box("#ede6ce", 17, -26, 14, 9);
      shape("#4d897e", [[18, -22], [21, -25], [27, -25], [30, -22], [28, -19], [26, -18], [21, -18], [18, -20]]);
      box("#ede6ce", 22, -23, 5, 2);
      box("#a4c1ac", 20, -21, 8, 1);
      box("#4d897e", 24, -19, 2, 1);
      break;
    case "architectural-model":
      box(rim, 12, -17, 22, 4);
      box("#87949a", 13, -17, 20, 2);
      shape(rim, [[13, -17], [18, -23], [23, -29], [28, -28], [30, -23], [34, -21], [34, -17]]);
      shape("#c8d4ce", [[14, -18], [19, -23], [23, -28], [27, -27], [29, -23], [33, -20], [33, -18]]);
      shape("#738c91", [[14, -18], [21, -21], [27, -21], [33, -18], [33, -17], [15, -17]]);
      box("#dce6da", 22, -25, 5, 2);
      box("#465b67", 20, -19, 4, 1);
      box("#465b67", 26, -19, 4, 1);
      break;
    case "preserves":
      box(rim, 16, -30, 11, 4);
      box(gilt, 17, -29, 9, 2);
      shape(rim, [[17, -26], [26, -26], [29, -23], [29, -14], [26, -12], [17, -12], [14, -14], [14, -23]]);
      box("#b9734f", 15, -23, 13, 8);
      box("#e7a36c", 16, -23, 2, 6);
      box(paper, 18, -21, 9, 5);
      box("#a85d3d", 21, -20, 3, 3);
      box("#879a60", 23, -21, 2, 1);
      box("#d3a272", 17, -15, 9, 2);
      break;
    case "phonograph":
      box(rim, 14, -18, 17, 5);
      box("#99674d", 15, -17, 15, 3);
      box("#d4b479", 18, -20, 8, 2);
      box(rim, 26, -25, 3, 7);
      shape(rim, [[13, -33], [17, -34], [21, -29], [28, -26], [28, -23], [21, -24], [16, -23], [12, -25]]);
      shape("#c38b59", [[14, -32], [17, -33], [20, -29], [27, -26], [27, -24], [20, -25], [16, -24], [13, -26]]);
      box("#e7ba76", 14, -31, 2, 5);
      break;
    case "lease-document":
      box(rim, 14, -27, 15, 15);
      box("#f1e1b9", 15, -26, 12, 13);
      box("#c4aa83", 27, -25, 1, 11);
      for (const y of [-24, -22, -20]) box("#87735d", 17, y, 8, 1);
      box("#ad604d", 21, -18, 4, 3);
      break;
    case "bound-slips":
      box(rim, 11, -29, 19, 17);
      for (let x = 12; x < 29; x += 3) {
        box(gilt, x, -28, 2, 15);
        box(paper, x, -27, 1, 13);
        box("#795337", x, -23, 1, 3);
      }
      for (const y of [-26, -17]) box("#995643", 11, y, 19, 1);
      break;
    case "suspended-needle":
      box(rim, 11, -15, 20, 4);
      box(gilt, 12, -14, 18, 2);
      box(rim, 12, -33, 3, 19);
      box(rim, 12, -33, 15, 3);
      box(gilt, 13, -32, 13, 1);
      box(paper, 22, -30, 1, 8);
      shape(rim, [[15, -18], [21, -23], [31, -25], [24, -20]]);
      shape("#e4e2cd", [[16, -19], [22, -22], [30, -24], [23, -21]]);
      break;
    case "bamboo-painting":
      box(rim, 13, -34, 17, 24);
      box(paper, 14, -33, 15, 22);
      for (const y of [-35, -11]) box("#7d5136", 11, y, 21, 2);
      shape(rim, [[16, -12], [20, -24], [25, -32], [21, -23], [18, -12]]);
      shape("#445f4c", [[20, -23], [16, -25], [15, -29], [19, -26]]);
      shape("#445f4c", [[19, -20], [24, -23], [27, -22]]);
      shape(rim, [[22, -26], [27, -30], [26, -27]]);
      box("#ad4f42", 24, -16, 3, 3);
      break;
    case "walking-staff":
      box(rim, 20, -45, 3, 48);
      box("#b38557", 21, -44, 1, 46);
      box("#64432d", 19, -46, 5, 5);
      box(gilt, 20, -40, 3, 2);
      box("#bf8a60", 19, -16, 4, 5);
      break;
    case "butterfly-study":
      box(rim, 11, -32, 20, 22);
      box(paper, 12, -31, 18, 20);
      for (const side of [-1, 1]) {
        const x = side < 0 ? 14 : 22;
        box("#493b4a", x, -27, 6, 6);
        box("#de8952", x + 1, -26, 4, 4);
        box("#617092", x + 1, -21, 4, 4);
        box("#d9b172", x + 2, -20, 2, 2);
        box(rim, 20 + side * 2, -28, 2, 2);
      }
      box(rim, 20, -26, 2, 9);
      box("#658652", 17, -15, 8, 2);
      break;
    case "sugarcane":
      for (const x of [16, 21, 26]) {
        box("#344934", x, -34, 4, 25);
        box("#a6ac53", x + 1, -33, 2, 23);
        for (const y of [-30, -24, -18, -12]) box("#e0d98b", x, y, 4, 1);
        shape("#477644", [[x + 2, -33], [x - 3, -39], [x - 6, -39], [x - 1, -37]]);
        shape("#879940", [[x + 2, -33], [x + 3, -39], [x + 7, -42], [x + 4, -37]]);
      }
      box("#bc7e49", 15, -17, 16, 2);
      break;
    case "telegraph-key":
      box(rim, 10, -16, 23, 6);
      box("#a16b4e", 11, -15, 21, 4);
      for (const x of [13, 18, 28]) {
        box(rim, x, -22, 3, 6);
        box(gilt, x + 1, -21, 1, 5);
      }
      shape(gilt, [[12, -20], [30, -25], [30, -22], [12, -18]]);
      box(rim, 26, -27, 6, 4);
      box("#957559", 27, -27, 4, 1);
      break;
    case "ice-axe":
      box(rim, 20, -38, 4, 37);
      box("#be8151", 21, -36, 2, 32);
      shape(rim, [[13, -41], [17, -41], [22, -39], [29, -38], [34, -32],
        [27, -35], [21, -35], [13, -37]]);
      shape("#d1dadd", [[14, -40], [21, -38], [29, -37], [32, -34],
        [27, -36], [21, -36], [14, -38]]);
      box("#926642", 19, -16, 6, 5);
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
  const details = PORTRAIT_DETAILS[person.personId] || {};
  const appearance = randomFrom(hash(person.personId || person.name));
  const careerScene = age >= (details.careerAge ?? 13) ? details.careerScene : null;
  const scene = SCENES[careerScene || details.scene || person.region] || SCENES["东亚"];
  const sprite = pixels(context);
  background(sprite, scene, randomFrom(hash(`${person.personId}:${artSeed}`)), person.period || "");
  figure(context, person, details, appearance, age);
  edge(sprite, person.rarity);
}
