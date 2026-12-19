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
import { measure } from "../scripts/calibration.mjs";
import { catalogue, rasterize, recipeFor, variant, layout, patterns } from "aich-materials";
import { materialFor } from "aich-materials/three";

const pins = new Map(readFileSync("test/maps.sha256", "utf8").trim().split(/\r?\n/).map(line =>
  line.split("  ").reverse()));

test("complete catalogue", () => {
  assert.equal(new Set(catalogue.map(item => item.key)).size, 165);
  assert.equal(pins.size, 660);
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
    const { albedo, roughness, metalness, source } = recipe.reference;
    assert.ok(source);
    const target = [...albedo, roughness, metalness];
    measure(maps).forEach((value, i) => {
      assert.ok(Math.abs(value - target[i]) <= (i === 4 ? 0 : 0.03), [i, value, target[i]].join(" "));
    });
    for (const channel of ["base", "normal", "orm", "height"]) {
      const data = maps[channel];
      assert.equal(data.length, 256 * 256 * (channel === "height" ? 2 : 4));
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
      const gray = channel === "height";
      assert.deepEqual([...png.slice(24, 26)], gray ? [16, 0] : [8, 6]);
      assert.deepEqual([...rows.filter((_, i) => i % (gray ? 17 : 33))], [...bytes]);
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

test("height zero and signed millimetres are encoded big endian", () => {
  const { height } = rasterize({
    ...catalogue[0], sample: u => ({ height: u < 0.5 ? -1 : 0, gain: 1, roughness: 1, metalness: 0 }),
  }, 2);
  assert.deepEqual([...height], [124, 24, 128, 0, 124, 24, 128, 0]);
});

test("stochastic shader shares lattice and inverse ranks", () => {
  const material = materialFor("wood-pine", { size: 32, antiTiling: true });
  const shader = { uniforms: {}, fragmentShader: [
    "map_fragment", "normal_fragment_maps", "aomap_fragment",
    "metalnessmap_fragment", "roughnessmap_fragment",
  ].map(name => "#include <" + name + ">").join("\n") };
  material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.inverseRanks.value.image.height, 3);
  for (const map of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"]) {
    assert.ok(shader.fragmentShader.includes("stochasticMap(" + map + ","), map);
  }
  material.dispose();
});

for (const recipe of catalogue) {
  test(recipe.key + " seeded repeat", () => {
    const other = variant(recipe.key, 42);
    const maps = rasterize(other, 64);
    assert.deepEqual(maps, rasterize(recipeFor(recipe.key, 42), 64));
    const baseline = rasterize(recipe, 64);
    assert.deepEqual(baseline, rasterize(variant(recipe.key, 0), 64));
    assert.notDeepEqual(maps.height, baseline.height);
    assert.deepEqual(other.sample(-0.25, 0), other.sample(0.75, 1));
    const means = measure(baseline);
    measure(maps).forEach((x, i) => assert.ok(Math.abs(x - means[i]) < 0.05));
  });
}

for (const pattern of patterns) {
  test(pattern + " periodic units", () => {
    const square = ["hexagon", "penny-round"].includes(pattern);
    const unitMm = square ? [98, 98] : [198, 98];
    const options = { pattern, unitMm, jointMm: 2, depthMm: 3, seed: 11 };
    const tile = layout(recipeFor("wood-ash"), options);
    for (let i = 0; i < 16; i++) {
      assert.deepEqual(tile.sample(i / 16, -0.125), tile.sample(1 + i / 16, 0.875));
    }
    const heights = Array.from({ length: 128 * 128 }, (_, i) =>
      tile.sample((i % 128) / 128, Math.floor(i / 128) / 128).height);
    assert.equal(Math.min(...heights), -3);
    assert.ok(Math.max(...heights) > 0);
  });
}

test("joint spacing, course offset and edge damage", () => {
  const finish = {
    ...recipeFor("wood-ash"),
    sample: () => ({ height: 0, gain: 1, roughness: 0.5, metalness: 0 }),
  };
  const settings = { unitMm: [215, 65], jointMm: 10, depthMm: 4, chipMm: 0 };
  const wall = layout(finish, { ...settings, pattern: "stretcher" });
  assert.deepEqual(wall.metres, [0.9, 0.3]);
  assert.equal(wall.sample(0, 0.125).height, -4);
  assert.equal(wall.sample(0, 0.375).height, 0);
  assert.equal(wall.sample(5 / 900, 0.125).height, -4);
  assert.equal(wall.sample(7 / 900, 0.125).height, 0);
  const damaged = layout(finish, { ...settings, pattern: "stretcher", chipMm: 4 });
  assert.notDeepEqual(rasterize(wall, 128).height, rasterize(damaged, 128).height);
  assert.throws(() => layout(finish, { ...settings, pattern: "basket-weave", unitMm: [200, 65] }));
  assert.throws(() => variant(finish.key, 1.5));
});

test("regional courses include 10 mm mortar", () => {
  const formats = { uk: [215, 65], nf: [240, 71], us: [194, 57], thai: [140, 40], block: [390, 190] };
  for (const [region, face] of Object.entries(formats)) {
    const wall = recipeFor("brick-" + region + "-natural");
    assert.deepEqual(wall.metres, face.map(x => 4 * (x + 10) / 1000));
    assert.equal(wall.sample(0, 0.125).height, -4);
    assert.ok(wall.sample(0, 0.375).height > -4);
  }
});

test("neutral grout is independent of glaze colour", () => {
  const joint = name => rasterize(recipeFor("tile-handmade-" + name), 256).base.slice(0, 3);
  const dark = joint("dark");
  const light = joint("light");
  assert.equal(new Set(dark).size, 1);
  assert.equal(new Set(light).size, 1);
  assert.ok(light[0] > dark[0]);
});

test("form ties repeat every 600 mm", () => {
  const board = recipeFor("concrete-board-formed");
  for (const u of [0.25, 0.75]) {
    for (const v of [0.25, 0.75]) {
      assert.ok(board.sample(u, v).height < -9);
      assert.ok(board.sample(u + 0.02, v).height > -4);
    }
  }
});

test("overview and family sheets fit the image budget", () => {
  const groups = new Set(catalogue.map(p => p.key.split("-")[0]));
  assert.equal(groups.size, 20);
  for (const name of ["contact", ...groups]) {
    const image = readFileSync("examples/" + name + ".png");
    assert.ok(image.length < 1_000_000, name);
    assert.equal(image.toString("ascii", 1, 4), "PNG");
  }
});

test("dark glazes and weathered roof finishes", () => {
  for (const recipe of catalogue.filter(item => item.key.endsWith("-dark"))) {
    const light = recipeFor(recipe.key.replace("-dark", "-light"));
    const green = item => measure(rasterize(item, 128))[1];
    assert.ok(green(recipe) < green(light) * 0.5, recipe.key);
  }
  for (const profile of ["standing", "corrugated", "trapezoidal"]) {
    const [r, , b, rough, metal] = measure(rasterize(recipeFor("roof-" + profile + "-zinc"), 128));
    assert.ok(r < b && b < 0.4 && rough > 0.5 && metal === 0);
  }
});

test("roof lap casts a shadow on the following course", () => {
  for (const name of ["pantile", "slate", "interlocking", "plain"]) {
    const roof = recipeFor("roof-" + name);
    assert.ok(roof.sample(0.1, 0.001).gain < roof.sample(0.1, 0.1).gain * 0.75, name);
  }
});

test("expanded metal has raised diagonal strands around recessed openings", () => {
  const mesh = recipeFor("metal-expanded");
  const strand = mesh.sample(0.125, 0.0625);
  const opening = mesh.sample(0, 0);
  assert.ok(strand.height > opening.height + 2);
  assert.ok(strand.gain > opening.gain * 5);
});

test("marble inclusions retain colour and contrast through cuts", () => {
  for (const suffix of ["", "-cut"]) {
    const gold = rasterize(recipeFor("stone-gold-vein" + suffix), 256).base;
    const black = rasterize(recipeFor("stone-white-on-black" + suffix), 256).base;
    let ochre = 0;
    let white = 0;
    for (let i = 0; i < gold.length; i += 4) {
      if (gold[i] > gold[i + 2] + 65) ochre++;
      if (black[i + 1] > 185) white++;
    }
    assert.ok(ochre > 300 && white > 300);
    assert.ok(white < 0.05 * 256 * 256);
  }
});

function pixelRuns(size, sample) {
  const mask = Array.from({ length: size }, (_, i) => sample((i + 0.5) / size).height === -1);
  const starts = mask.flatMap((joint, i) => joint && !mask[(i + size - 1) % size] ? [i] : []);
  assert.ok(starts.length > 0);
  const runs = starts.map((start, i) => {
    const end = starts[i + 1] ?? starts[0] + size;
    let face = start;
    while (face < end && mask[face % size]) face++;
    return [end - face, face - start];
  });
  return { runs, offset: starts[0] };
}

for (const [pattern, length, width, gap, size] of [
  ["random-length", 1198, 178, 2, 7200],
  ["stretcher", 215, 65, 10, 1350],
]) {
  test("square " + pattern + " closes whole units at one pixel per mm", () => {
    const finish = recipeFor("wood-ash");
    const tile = layout(finish, {
      pattern, unitMm: [length, width], jointMm: gap, depthMm: 1, chipMm: 0, square: true,
    });
    assert.deepEqual(tile.metres, [size / 1000, size / 1000]);
    for (let i = 0; i < 128; i++) {
      const t = i / 128;
      assert.deepEqual(tile.sample(-1 / 256, t), tile.sample(255 / 256, t));
      assert.deepEqual(tile.sample(t, -1 / 256), tile.sample(t, 255 / 256));
    }
    const offsets = [];
    const pitch = width + gap;
    for (let y = pitch / 2; y < size; y += pitch) {
      const row = pixelRuns(size, u => tile.sample(u, y / size));
      offsets.push(row.offset % (length + gap));
      assert.deepEqual(row.runs, Array(size / (length + gap)).fill([length, gap]));
    }
    assert.equal(new Set(offsets).size, offsets.length);
    for (let i = 0; i < offsets.length; i++) {
      const next = offsets[(i + 1) % offsets.length];
      const last = offsets[(i + 2) % offsets.length];
      assert.ok((offsets[i] - 2 * next + last) % (length + gap) !== 0);
    }
    // This column clears every end joint for both formats.
    const column = pixelRuns(size, v => tile.sample(6.5 / size, v));
    assert.deepEqual(column.runs, Array(size / pitch).fill([width, gap]));
  });
}
