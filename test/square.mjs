// Measure circular pixel runs so a face crossing a tile edge counts once.
// Sample at millimetre resolution with edge damage disabled.
import { test } from "node:test";
import assert from "node:assert/strict";
import { layout, recipeFor } from "aich-materials";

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
  ["random-length", 1198, 178, 2, 3600],
  ["random-length", 898, 148, 2, 2700],
  ["stretcher", 190, 90, 10, 1600],
  ["stretcher", 215, 65, 10, 1350],
]) {
  test("square " + pattern + " " + size + " closes whole units at one pixel per mm", () => {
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
      assert.notEqual(offsets[i], next);
      assert.notEqual(offsets[i], last);
      assert.ok((offsets[i] - 2 * next + last) % (length + gap) !== 0);
    }
    // Find a column clear of end joints for the generated phases.
    const span = length + gap;
    const x = Array.from({ length: span }, (_, i) => i).find(i =>
      offsets.every(start => (i + span - start) % span >= gap));
    assert.notEqual(x, undefined);
    const column = pixelRuns(size, v => tile.sample((x + 0.5) / size, v));
    assert.deepEqual(column.runs, Array(size / pitch).fill([width, gap]));
  });
}

test("square repeat accepts fractional pitches and includes the 8 m limit", () => {
  const options = { pattern: "stretcher", jointMm: 1.5, depthMm: 1, square: true };
  const tile = unitMm => layout(recipeFor("wood-ash"), { ...options, unitMm });
  assert.deepEqual(tile([199, 98.75]).metres, [1.604, 1.604]);
  assert.deepEqual(tile([998.5, 498.5]).metres, [8, 8]);
  assert.throws(() => tile([999.5, 498.5]), RangeError);
});

test("square seed deterministically varies joint positions", () => {
  function phases(seed) {
    const tile = layout(recipeFor("wood-ash"), {
      pattern: "stretcher", unitMm: [215, 65], jointMm: 10, depthMm: 1, square: true, chipMm: 0, seed,
    });
    return Array.from({ length: 18 }, (_, i) =>
      pixelRuns(1350, u => tile.sample(u, (i + 0.5) / 18)).offset % 225);
  }
  assert.deepEqual(phases(-1), phases(-1));
  assert.notDeepEqual(phases(-1), phases(0));
});
