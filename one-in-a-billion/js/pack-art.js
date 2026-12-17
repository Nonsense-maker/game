// Dark seam, shaded folds, printed foil, reflected light and highlight.
const FOIL = {
  daily:   ["#112f31", "#124638", "#216353", "#36846a", "#69b68a", "#b5e0ac"],
  journey: ["#152843", "#1f4068", "#255b86", "#3882a7", "#75bace", "#bbecf0"],
  archive: ["#291d42", "#44305d", "#674b8b", "#8466ac", "#b28fd8", "#edcbeb"],
  epic:    ["#492637", "#783d33", "#a55730", "#d98138", "#f0af4c", "#ffe198"],
  legend:  ["#3e1836", "#671d40", "#922f54", "#bd475d", "#df7781", "#ffc2a4"],
  empty:   ["#303c3e", "#425151", "#566967", "#758785", "#9dadab", "#d3deda"],
};
const BRONZE = "#986335";
const GOLD = "#e1a44e";
const LIGHT = "#ffda80";
const FLASH = "#fff5bd";

function themeFoil(color) {
  return [26, 46, 75, 100, 135, 167].map(percent => {
    const channels = color.match(/\w\w/g).map(hex => Math.min(255, Math.round(parseInt(hex, 16) * percent / 100)));
    return `rgb(${channels.join(",")})`;
  });
}

function sealEdges(box, foil) {
  for (const bottom of [false, true]) {
    const edge = (color, x, y, width, height) => box(color, x, bottom ? 89 - y - height : y, width, height);
    edge(foil[0], 1, 1, 63, 8);
    edge(foil[3], 2, 2, 61, 5);
    for (let x = 2; x < 63; x += 4) {
      edge(foil[0], x - 1, 0, 3, 1);
      edge(foil[1], x - 1, 1, 1, 6);
      edge(foil[x < 30 ? 5 : 4], x, 1, 1, 6);
      edge(foil[2], x + 1, 2, 1, 5);
    }
    edge(foil[1], 2, 7, 61, 1);
    edge(bottom ? GOLD : LIGHT, 3, 8, 59, 1);
    edge(FLASH, 9, 8, 15, 1);
  }
}

function landscape(box, foil) {
  // Staggered ridgelines printed underneath the seal.
  for (let x = 5; x <= 59; x++) {
    const distant = Math.min(45 + Math.abs(x - 14), 40 + Math.abs(x - 45), 47 + Math.abs(x - 55));
    const middle = Math.min(49 + Math.abs(x - 9), 55 + Math.abs(x - 37), 50 + Math.abs(x - 57));
    const near = Math.round(54 + Math.min(x, 64 - x) * 0.55);
    box(foil[3], x, distant, 1, 75 - distant);
    box(foil[2], x, middle, 1, 75 - middle);
    box(foil[1], x, near, 1, 75 - near);
  }
}

function sparkle(box, x, y, radius) {
  box(LIGHT, x, y - radius, 1, radius * 2 + 1);
  box(FLASH, x - radius + 1, y, radius * 2 - 1, 1);
}

function frame(box, foil) {
  box(foil[0], 0, 8, 65, 73);
  box(foil[3], 1, 9, 63, 71);
  box(foil[1], 3, 9, 60, 71);
  box(foil[2], 5, 10, 55, 66);
  box(foil[4], 2, 10, 1, 66);
  box(foil[5], 2, 12, 1, 20);
  box(foil[0], 61, 12, 1, 65);
  landscape(box, foil);
  sealEdges(box, foil);

  // Mirrored corner filigree and a bevel along each side.
  for (const right of [false, true]) {
    const side = right ? GOLD : LIGHT;
    box(side, right ? 58 : 6, 17, 1, 55);
    for (const bottom of [false, true]) {
      const corner = (color, x, y, w, h) => box(color, right ? 65 - x - w : x, bottom ? 89 - y - h : y, w, h);
      corner(bottom ? GOLD : LIGHT, 11, 12, 22, 1);
      corner(side, 6, 12, 3, 3);
      corner(foil[1], 7, 13, 1, 1);
      for (let i = 0; i < 5; i++) corner(side, 7 + i, 17 - i, 1, 1);
      corner(side, 9, 18, 1, 5);
      corner(side, 12, 15, 5, 1);
      corner(FLASH, 12, 18, 2, 2);
    }
  }
  for (const [x, y, size] of [[15, 29, 2], [52, 24, 2], [49, 61, 2], [11, 55, 2], [42, 19, 1], [22, 65, 1]]) {
    sparkle(box, x, y, size);
  }

  // The four points form a compass behind the circular enamel face.
  for (let i = 0; i < 6; i++) {
    box(LIGHT, 32 - i, 16 + 2 * i, 1 + 2 * i, 2);
    box(GOLD, 32, 16 + 2 * i, i + 1, 2);
    box(GOLD, 32 - i, 71 - 2 * i, 1 + 2 * i, 2);
    box(LIGHT, 32 - i, 71 - 2 * i, i + 1, 2);
    box(GOLD, 8 + 2 * i, 44 - i, 2, i * 2 + 1);
    box(LIGHT, 55 - 2 * i, 44 - i, 2, i * 2 + 1);
  }
  for (const [radius, color] of [[20, foil[0]], [19, GOLD], [18, LIGHT], [17, foil[0]], [16, foil[1]]]) {
    disc(box, color, 32, 44, radius);
  }
  sparkle(box, 18, 31, 3);
  sparkle(box, 47, 55, 2);
}

function disc(box, color, x, y, radius) {
  for (let row = -radius; row <= radius; row++) {
    const halfWidth = Math.round(Math.sqrt(radius * radius - row * row));
    box(color, x - halfWidth, y + row, 2 * halfWidth + 1, 1);
  }
}

function letter(box) {
  box(BRONZE, 19, 36, 27, 18);
  box("#fff4cb", 19, 35, 27, 17);
  box("#ffe0a0", 20, 43, 25, 9);
  for (let step = 0; step < 7; step++) {
    const left = 19 + step * 2;
    const right = 44 - step * 2;
    for (const x of [left, right]) {
      box("#f9d285", x, 38 + step, 2, 6);
      box("#ae6d38", x, 37 + step, 2, 1);
      box("#cb9054", x, 51 - step, 2, 1);
    }
  }
  disc(box, "#9d2d24", 32, 45, 4);
  disc(box, "#d35131", 32, 44, 3);
  box("#ff9d5d", 30, 42, 3, 1);
  box(LIGHT, 32, 44, 1, 2);
}

function compass(box) {
  disc(box, LIGHT, 32, 44, 13);
  disc(box, "#206480", 32, 44, 11);
  for (let offset = -10; offset <= 10; offset += 20) {
    box(FLASH, 32 + offset, 43, 1, 3);
    box(FLASH, 31, 44 + offset, 3, 1);
  }
  for (let step = 0; step <= 10; step++) {
    const width = Math.round(4 - step * 0.4);
    box("#ff7656", 32 + step - width, 44 - step, 1 + width * 2, 1);
    box(FLASH, 32 - step - width, 44 + step, 1 + width * 2, 1);
  }
  disc(box, "#132f49", 32, 44, 3);
  disc(box, GOLD, 32, 44, 2);
}

function book(box) {
  box(GOLD, 19, 37, 27, 17);
  box(BRONZE, 20, 38, 25, 15);
  for (let i = 0; i <= 11; i++) {
    const curve = i < 3 ? 1 : i > 8 ? 2 : 0;
    box(FLASH, 20 + i, 34 + curve, 1, 16);
    box("#f5cf89", 44 - i, 34 + curve, 1, 16);
  }
  for (let i = 0; i < 3; i++) {
    box("#a77653", 22, 39 + 3 * i, 7 - i, 1);
    box("#a77653", 35, 39 + 3 * i, 7 - i, 1);
  }
  box("#be5367", 31, 36, 3, 20);
  box("#f2877e", 31, 36, 1, 18);
}

function sun(box) {
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const length = i % 2 === 0 ? 15 : 11;
    for (let r = 7; r <= length; r++) {
      const x = 32 + Math.round(Math.cos(angle) * r);
      const y = 44 + Math.round(Math.sin(angle) * r);
      if (r < length - 3) box(GOLD, x - 1, y - 1, 3, 3);
      box(FLASH, x, y, 1, 1);
    }
  }
  disc(box, "#c96735", 32, 44, 9);
  disc(box, LIGHT, 32, 44, 8);
  disc(box, FLASH, 32, 43, 6);
}

function gem(box) {
  for (let row = -14; row <= 14; row++) {
    const width = 11 - Math.round(Math.abs(row) * 11 / 14);
    box(FLASH, 32 - width, 44 + row, width * 2 + 1, 1);
    if (width < 2) continue;
    box(row < 0 ? "#ffbf90" : "#af344e", 33 - width, 44 + row, width - 1, 1);
    box(row < 0 ? "#ff7959" : "#ed5663", 33, 44 + row, width - 1, 1);
    const core = Math.floor(width / 2);
    box(row < 0 ? "#fff8cf" : "#ffb97a", 32 - core, 44 + row, core * 2 + 1, 1);
  }
  sparkle(box, 24, 39, 3);
  sparkle(box, 42, 49, 2);
}

function globe(box) {
  disc(box, LIGHT, 32, 44, 13);
  disc(box, "#387689", 32, 44, 11);
  for (const [x, y, w, h] of [
    [24, 37, 6, 6], [22, 40, 5, 4], [27, 42, 4, 4], [29, 46, 6, 4], [29, 50, 3, 4],
    [36, 35, 3, 6], [34, 39, 8, 3], [37, 41, 6, 4], [39, 44, 3, 3], [36, 49, 4, 3],
  ]) box("#abda8d", x, y, w, h);
  box(FLASH, 29, 32, 7, 1);
}

const EMBLEMS = { daily: letter, journey: compass, archive: book, epic: sun, legend: gem };

export function drawPackArt(canvas, pack) {
  canvas.width = 65;
  canvas.height = 89;
  const context = canvas.getContext("2d");
  function box(color, x, y, width, height) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
  const foil = pack?.themeRegion ? themeFoil(pack.color) : FOIL[pack?.id] ?? FOIL.empty;
  frame(box, foil);
  if (pack?.themeRegion) globe(box);
  else if (pack) EMBLEMS[pack.id]?.(box);
  else sparkle(box, 32, 44, 6);
}
