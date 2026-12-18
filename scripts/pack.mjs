// Hash the encoded PNG bytes so downloads can be verified independently.
// Each resolution has its own directory under the pack root.
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { catalogue, rasterize } from "../dist/index.js";
import { png } from "../dist/png.js";

const root = "out/pack/";
const index = [];
for (const size of [1024, 2048]) {
  mkdirSync(root + size, { recursive: true });
  for (const recipe of catalogue) {
    const maps = {};
    for (const [channel, pixels] of Object.entries(rasterize(recipe, size))) {
      const file = size + "/" + recipe.key + "-" + channel + ".png";
      const bytes = png(pixels, size);
      writeFileSync(root + file, bytes);
      maps[channel] = { file, sha256: createHash("sha256").update(bytes).digest("hex") };
    }
    index.push({ key: recipe.key, metres: recipe.metres, size, maps });
  }
}
writeFileSync(root + "index.json", JSON.stringify(index, null, 2) + "\n");
writeFileSync(root + "LICENSE", [
  "All textures and metadata in this pack are dedicated to the public domain under CC0-1.0.",
  "https://creativecommons.org/publicdomain/zero/1.0/legalcode", "",
].join("\n"));
