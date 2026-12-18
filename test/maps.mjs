// Compare raw bytes independently of PNG compression and test metre UVs.
// A synthetic valley checks both the green channel sign and cavity response.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { RepeatWrapping, SRGBColorSpace } from "three";
import { catalogue, rasterize, recipeFor } from "aich-materials";
import { materialFor } from "aich-materials/three";

const pins = new Map(readFileSync("test/maps.sha256", "utf8").trim().split(/\r?\n/).map(line =>
  line.split("  ").reverse()));

test("complete catalogue", () => {
  assert.equal(new Set(catalogue.map(item => item.key)).size, 52);
  assert.equal(pins.size, 156);
  assert.throws(() => recipeFor("unknown"));
  assert.throws(() => rasterize(catalogue[0], 0));
});

for (const recipe of catalogue) {
  test(recipe.key, () => {
    for (const t of [0, 0.125, 0.375, 0.75]) {
      assert.deepEqual(recipe.sample(-0.125, t), recipe.sample(0.875, t + 1));
      assert.deepEqual(recipe.sample(t, 0), recipe.sample(t, 1));
      assert.deepEqual(recipe.sample(0, t), recipe.sample(1, t));
    }
    const maps = rasterize(recipe, 256);
    for (const channel of ["base", "normal", "orm"]) {
      const data = maps[channel];
      assert.equal(data.length, 256 * 256 * 4);
      const hash = createHash("sha256").update(data).digest("hex");
      assert.equal(hash, pins.get(recipe.key + "/" + channel), channel);
    }
  });
}

test("wrapped slopes and packed channels", () => {
  const { base, orm, normal } = rasterize({
    key: "valley", colour: "#a08020", metres: [0.004, 0.004],
    sample: (_, v) => ({ height: v < 0.25 ? 0 : 1, gain: 1, roughness: 0.6, metalness: 1 }),
  }, 4);
  assert.deepEqual([...base.slice(0, 4)], [160, 128, 32, 255]);
  assert.deepEqual([...orm.slice(0, 4)], [128, 153, 255, 255]);
  assert.equal(normal[0], 128);
  assert.ok(normal[17] > 128);
  assert.ok(normal[49] < 128);
});

test("metre UVs and ORM sharing", () => {
  const m = materialFor("wood-ash", { size: 16 });
  assert.equal(m.map.colorSpace, SRGBColorSpace);
  assert.equal(m.metalnessMap, m.aoMap);
  assert.equal(m.roughnessMap, m.aoMap);
  for (const map of [m.map, m.normalMap, m.aoMap]) {
    assert.equal(map.wrapS, RepeatWrapping);
    assert.equal(map.wrapT, RepeatWrapping);
    assert.deepEqual(map.repeat.toArray(), [1 / 1.28, 1 / 0.32]);
    assert.equal(map.flipY, true);
  }
});

test("CLI preserves all map bytes", () => {
  const dir = mkdtempSync(join(tmpdir(), "maps-"));
  try {
    const key = "metal-satin";
    execFileSync(process.execPath, ["dist/cli.js", "render", key, "--size", "8", "--out", dir]);
    for (const [channel, bytes] of Object.entries(rasterize(recipeFor(key), 8))) {
      const png = readFileSync(join(dir, key + "-" + channel + ".png"));
      const rows = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
      assert.deepEqual([...rows.filter((_, i) => i % 33)], [...bytes]);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("PNG compression round trips long runs and distant repeats", async () => {
  const { deflate } = await import("../dist/deflate.js");
  const data = Buffer.alloc(70000);
  for (let i = 0; i < 32000; i++) data[i] = (i * 31 + (i >> 7)) & 255;
  data.copy(data, 32768, 0, 32000);
  assert.deepEqual(inflateSync(deflate(data)), data);
});
