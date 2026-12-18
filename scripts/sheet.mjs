// Light the catalogue from the upper left for a compact relief preview.
// Each row follows the same order as the public catalogue.
import { writeFileSync } from "node:fs";
import { catalogue, rasterize } from "../dist/index.js";
import { png } from "../dist/png.js";

const size = 88;
const resolution = size * 4;
const stride = size + 6;
const columns = 8;
const width = columns * stride;
const rows = Math.ceil(catalogue.length / columns);
const height = stride * rows;
const sheet = new Uint8ClampedArray(width * height * 4).fill(255);

for (const [index, recipe] of catalogue.entries()) {
  const { base, normal, orm } = rasterize(recipe, resolution);
  const row = Math.floor(index / columns);
  const count = Math.min(columns, catalogue.length - row * columns);
  const left = 3 + (index % columns + (columns - count) / 2) * stride;
  const top = 3 + row * stride;
  const sum = new Float64Array(4 * size * size);
  for (let i = 0; i < resolution * resolution; i++) {
    const p = 4 * i;
    const q = 4 * (Math.floor(i % resolution / 4) + Math.floor(i / (resolution * 4)) * size);
    const light = 1 + (normal[p + 1] - normal[p]) / 210 + (normal[p + 2] - 255) / 240;
    const shade = light * (0.4 + 0.6 * orm[p] / 255);
    for (let c = 0; c < 3; c++) sum[q + c] += base[p + c] * shade / 16;
  }
  for (let i = 0; i < size * size; i++) {
    const q = 4 * (left + i % size + (top + Math.floor(i / size)) * width);
    for (let c = 0; c < 3; c++) sheet[q + c] = sum[i * 4 + c];
  }
}
writeFileSync("examples/contact.png", png(sheet, width, height));
