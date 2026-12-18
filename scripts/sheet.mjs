// Orthographic previews of a metre panel and a metre diameter sphere.
// The labels use local five-column bit masks, independent of installed fonts.
import { writeFileSync } from "node:fs";
import sqrt from "@stdlib/math-base-special-sqrt";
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
const height = 220 * Math.ceil(catalogue.length / 4);
const sheet = new Uint8Array(width * height * 4).fill(255);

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

// Approximate arcsine using a polynomial in the absolute coordinate.
function asin(x) {
  const a = Math.abs(x);
  const p = ((-0.0187293 * a + 0.074261) * a - 0.2121144) * a + 1.5707288;
  return (x < 0 ? -1 : 1) * (1.57079632679 - sqrt(1 - a) * p);
}

const size = 152;
const n = 512;
const wrap = x => Math.floor(n * (x - Math.floor(x)));
function light(maps, metres, x, y, ball) {
  if (ball && x * x + y * y >= 1) return [247, 247, 245];
  const r = sqrt(1 - y * y);
  const z = ball ? sqrt(1 - x * x - y * y) : 1;
  const u = ball ? 0.5 * asin(x / r) : 0.5 * x;
  const v = ball ? 0.5 * asin(y) : 0.5 * y;
  const k = 4 * (wrap(u / metres[0]) + n * wrap(v / metres[1]));
  const a = maps.normal[k] / 127.5 - 1;
  const b = 1 - maps.normal[k + 1] / 127.5;
  const c = maps.normal[k + 2] / 127.5 - 1;
  const nx = ball ? x * c + (z * a - x * y * b) / r : a;
  const ny = ball ? y * c + r * b : b;
  const nz = ball ? z * c - (x * a + y * z * b) / r : c;
  const diffuse = Math.max(0, -0.48 * nx - 0.64 * ny + 0.6 * nz);
  const h = Math.max(0, -0.268 * nx - 0.358 * ny + 0.894 * nz);
  const rough = maps.orm[k + 1] / 255;
  const metal = maps.orm[k + 2] / 255;
  const gloss = 1 / (1 + (1 - h) * 60 / (0.02 + rough * rough));
  const ao = maps.orm[k] / 255;
  const gain = sqrt(ao * (0.22 + diffuse * 1.12 + metal * gloss));
  return [0, 1, 2].map(i => maps.base[k + i] * gain + gloss * (1 - rough) * 130);
}

function draw(left, top, maps, metres, ball) {
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const sum = [0, 0, 0];
      for (const a of [0.25, 0.75]) {
        for (const b of [0.25, 0.75]) {
          const rgb = light(maps, metres, 2 * (i + a) / size - 1, 2 * (j + b) / size - 1, ball);
          for (let c = 0; c < 3; c++) sum[c] += rgb[c] / 4;
        }
      }
      sheet.set(new Uint8ClampedArray(sum), 4 * ((top + j) * width + left + i));
    }
  }
}

for (const [index, recipe] of catalogue.entries()) {
  const left = 10 + index % 4 * 336;
  const top = 10 + Math.floor(index / 4) * 220;
  const maps = rasterize(recipe, n);
  draw(left, top, maps, recipe.metres, false);
  draw(left + 164, top, maps, recipe.metres, true);
  label(left, top + 164, recipe.key, 2);
  label(left, top + 187, recipe.metres.map(m => Math.round(m * 1000)).join(" x ") + " mm", 2);
}
writeFileSync("examples/contact.png", png(sheet, width, height));
