// Measure decoded output, including joints, clipped highlights and quantization.
// The command line emits a reproducible table in catalogue order.
import pow from "@stdlib/math-base-special-pow";
import { catalogue, rasterize } from "../dist/index.js";
import { pathToFileURL } from "node:url";

const linear = Array.from({ length: 256 }, (_, i) => {
  const x = i / 255;
  return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4);
});

export function measure({ base, orm }) {
  const sum = [0, 0, 0, 0, 0];
  for (let k = 0; k < base.length; k += 4) {
    for (let i = 0; i < 3; i++) sum[i] += linear[base[k + i]];
    sum[3] += orm[k + 1] / 255;
    sum[4] += orm[k + 2] / 255;
  }
  return sum.map(x => x * 4 / base.length);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("| Finish | Linear RGB target | Mean RGB | Roughness target | Mean | Metal target / mean |");
  console.log("|---|---|---|---|---|---|");
  for (const recipe of catalogue) {
    const { albedo, roughness, metalness } = recipe.reference;
    const [r, g, b, a, m] = measure(rasterize(recipe, 256)).map(x => x.toFixed(3));
    console.log(`| ${recipe.key} | ${albedo} | ${r},${g},${b} | ${roughness} | ${a} | ${metalness} / ${m} |`);
  }
}
