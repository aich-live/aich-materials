// Orthographic previews of a metre panel and a metre diameter sphere.
// The labels use local five-column bit masks, independent of installed fonts.
import { writeFileSync } from "node:fs";
import { pyramid } from "./mips.mjs";
import { catalogue, rasterize } from "../dist/index.js";
import { png } from "../dist/png.js";

const glyphs = [
  "0e11111f111111","1e11111e11111e","0f10101010100f","1e11111111111e","1f10101e10101f","1f10101e101010",
  "0f10101311110f","1111111f111111","0e04040404040e","0702020212120c","11121418141211","1010101010101f",
  "111b1515111111","11191513111111","0e11111111110e","1e11111e101010","0e11111115120d","1e11111e141211",
  "0f10100e01011e","1f040404040404","1111111111110e","11111111110a04","1111111515150a","11110a040a1111",
  "11110a04040404","1f01020408101f","0e11131519110e","040c040404040e","0e11010204081f","1e01010e01011e",
  "02060a121f0202","1f10101e01011e","0e10101e11110e","1f010204080808","0e11110e11110e","0e11110f01010e",
  "0000001f000000","00000000000606",
];
const width = 4 * 336;
let sheet;

function label(x, y, text, scale) {
  for (const char of text.toUpperCase()) {
    const bits = glyphs["ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-.".indexOf(char)];
    for (let j = 0; bits && j < 7 * scale; j++) {
      const row = 2 * Math.floor(j / scale);
      const mask = parseInt(bits.slice(row, row + 2), 16);
      for (let i = 0; i < 5 * scale; i++) {
        if (mask & (16 >> Math.floor(i / scale))) sheet.set([38, 42, 47], 4 * ((y + j) * width + x + i));
      }
    }
    x += scale * 6;
  }
}

import { light } from "./light.mjs";
const n = 512;
function draw(left, top, maps, metres, ball, size) {
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const sum = [0, 0, 0];
      for (const a of [0.25, 0.75]) {
        for (const b of [0.25, 0.75]) {
          const rgb = light(maps, metres, 2 * (i + a) / size - 1, 2 * (j + b) / size - 1, ball, size);
          for (let c = 0; c < 3; c++) sum[c] += rgb[c] / 4;
        }
      }
      sheet.set(new Uint8ClampedArray(sum), 4 * ((top + j) * width + left + i));
    }
  }
}

function compose(recipes, size) {
  const height = (size + 84) * Math.ceil(recipes.length / 4);
  sheet = new Uint8Array(width * height * 4).fill(255);
  for (const [index, recipe] of recipes.entries()) {
    const left = 10 + index % 4 * 336;
    const top = 10 + Math.floor(index / 4) * (size + 84);
    const maps = pyramid(rasterize(recipe, n));
    draw(left + 152 - size, top, maps, recipe.metres, false, size);
    draw(left + 164, top, maps, recipe.metres, true, size);
    const key = recipe.key;
    const split = key.length <= 23 ? key.length : key.lastIndexOf("-", 22) + 1;
    label(left, top + size + 10, key.slice(0, split), 2);
    label(left, top + size + 30, key.slice(split), 2);
    label(left, top + size + 52, recipe.metres.map(m => Math.round(m * 1000)).join(" x ") + " mm", 2);
  }
  return png(sheet, width, height);
}

function render(recipes, path) {
  const start = recipes.length > 12 ? 96 : 152;
  for (let size = start; size >= 56; size -= 16) {
    const bytes = compose(recipes, size);
    if (bytes.length < 1000000) return writeFileSync(path, bytes);
  }
  throw new Error(path + " exceeds image budget");
}

const groups = Object.groupBy(catalogue, recipe => recipe.key.split("-")[0]);
for (const [family, recipes] of Object.entries(groups)) render(recipes, "examples/" + family + ".png");
render(Object.values(groups).map(group => group[0]), "examples/contact.png");
