// Time one serial pass over the catalogue, excluding file encoding and I/O.
// Touch each result before proceeding to the next material.
import { performance } from "node:perf_hooks";
import { catalogue, rasterize } from "../dist/index.js";

const start = performance.now();
let bytes = 0;
for (const recipe of catalogue) {
  for (const data of Object.values(rasterize(recipe, 1024))) bytes += data.byteLength;
}
console.log(catalogue.length, "tiles at 1024 px,", bytes, "bytes,", (performance.now() - start) / 1000, "s");
