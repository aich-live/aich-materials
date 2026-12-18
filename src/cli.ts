#!/usr/bin/env node
// Render one recipe at a time to bound memory.
// External encoding uses a private temporary input directory.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { parseArgs } from "node:util";
import { catalogue, rasterize, recipeFor } from "./index.js";
import { png } from "./png.js";

function compress(bytes: Buffer, path: string, channel: string) {
  const dir = mkdtempSync(join(tmpdir(), "pbr-"));
  try {
    const input = join(dir, "tile.png");
    writeFileSync(input, bytes);
    const flags = channel === "base" ? [] : ["-linear"];
    if (channel === "normal") flags.push("-mip_renorm");
    execFileSync("basisu", [
      "-ktx2", "-uastc", "-mipmap", "-max_threads", "2", ...flags, "-file", input, "-output_file", path,
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      size: { type: "string" }, format: { type: "string" }, out: { type: "string" }, seed: { type: "string" },
    },
  });
  const [command, key] = positionals;
  const { format = "png", out = "out" } = values;
  if (command !== "render" || !key || positionals.length !== 2 || !["png", "ktx2"].includes(format)) {
    throw new Error("Usage: aich-materials render <key|all> --size N --format png|ktx2 --out dir [--seed N]");
  }
  const size = Number(values.size ?? 1024);
  const seed = Number(values.seed ?? 0);
  const keys = key === "all" ? catalogue.map(r => r.key) : [key];
  mkdirSync(out, { recursive: true });
  for (const name of keys) {
    const recipe = recipeFor(name, seed);
    for (const [channel, data] of Object.entries(rasterize(recipe, size))) {
      const ext = channel === "height" ? "png" : format;
      const path = resolve(out, recipe.key + "-" + channel + "." + ext);
      const bytes = png(data, size);
      if (ext === "png") writeFileSync(path, bytes);
      else compress(bytes, path, channel);
    }
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
