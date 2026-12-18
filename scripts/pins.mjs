// Explicit fixture refresh for reviewed changes to the sampler.
// Each line holds one map digest in catalogue order.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { catalogue, rasterize } from "../dist/index.js";

const lines = [];
for (const recipe of catalogue) {
  for (const [channel, data] of Object.entries(rasterize(recipe, 256))) {
    const hash = createHash("sha256").update(data).digest("hex");
    lines.push(hash + "  " + recipe.key + "/" + channel);
  }
}
writeFileSync("test/maps.sha256", lines.join("\n") + "\n");
