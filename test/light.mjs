// A subpixel alternating weave should shade like its mean.
// Sample across the sphere including oblique footprints.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pyramid } from "../scripts/mips.mjs";
import { light } from "../scripts/light.mjs";

test("unresolved weave averages across sphere", () => {
  const normal = new Uint8Array(512 * 512 * 4).fill(128);
  const orm = new Uint8Array(normal.length).fill(255);
  const base = new Uint8Array(normal.length);
  for (let k = 0; k < normal.length; k += 4) {
    normal[k + 2] = 255;
    base[k] = (k & 4) ? 200 : 40;
    base[k + 1] = 120;
  }
  const maps = pyramid({ normal, orm, base });
  for (let i = -9; i <= 9; i++) {
    const [r, g] = light(maps, [0.1, 0.1], i / 10, 0.2, true);
    assert.ok(Math.abs(r - g) < 1);
  }
});

test("smooth conductor reflects a distinct horizon", () => {
  const normal = new Uint8Array(512 * 512 * 4).fill(128);
  const base = new Uint8Array(normal.length).fill(190);
  const orm = new Uint8Array(normal.length).fill(255);
  for (let i = 0; i < normal.length; i += 4) {
    normal[i + 2] = 255;
    orm[i + 1] = 24;
  }
  const maps = pyramid({ normal, base, orm });
  const value = y => light(maps, [1, 1], 0, y, true)[0];
  assert.ok(value(-0.09) > value(0.09) + 60);
});
