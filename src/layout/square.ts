// Whole pitches close both axes. Stretcher keeps its half-unit bond over an even
// row count. Random-length chooses joint centres on a circle so the last two courses
// obey the same spacing rules as the interior courses.
import { noise } from "../surface.js";
import type { Layout } from "./index.js";

const minRows = 16;
const maxSide = 8000;

function rowCount(length: number, pitch: number, step: number) {
  // Test multiples in ascending order, allowing roundoff in fractional mm.
  for (let rows = minRows; rows * pitch <= maxSide; rows += step) {
    const units = rows * pitch / length;
    if (Math.round(units) >= 1 && Math.abs(units - Math.round(units)) <= 8 * Number.EPSILON * units) {
      return rows;
    }
  }
  throw new RangeError("No whole-pitch square with at least 16 rows within 8000 mm");
}

function phases(rows: number, length: number, seed: number) {
  // Even at the wrap, spacing excludes at most 2×16 + 2×8 slots
  // and the three diagonal checks exclude at most another eight.
  const slots = 64;
  const step = length / slots;
  const centres = Array.from({ length: slots }, (_, i) =>
    step >= 1 ? Math.floor(i * step) : i * step);
  const uses = centres.map(() => 0);
  const offsets: number[] = [];
  function distance(a: number, b: number) {
    const d = Math.abs(a - b) % length;
    return Math.min(d, length - d);
  }
  function allowed(j: number, x: number) {
    const at = (delta: number) => offsets[(j + rows + delta) % rows];
    const a = at(-2);
    const b = at(-1);
    const c = at(1);
    const d = at(2);
    if (a !== undefined && distance(a, x) < 4 * step) return false;
    if (b !== undefined && distance(b, x) < 8 * step) return false;
    if (c !== undefined && distance(c, x) < 8 * step) return false;
    if (d !== undefined && distance(d, x) < 4 * step) return false;
    // Break equal steps in each newly completed triple, including the wrap.
    if (a !== undefined && b !== undefined && distance(a + x, 2 * b) < step) return false;
    if (b !== undefined && c !== undefined && distance(b + c, 2 * x) < step) return false;
    if (c !== undefined && d !== undefined && distance(x + d, 2 * c) < step) return false;
    return true;
  }
  for (let j = 0; j < rows; j++) {
    let best = Infinity;
    let choice = 0;
    for (const [i, x] of centres.entries()) {
      if (!allowed(j, x)) continue;
      const score = 2 * uses[i]! + noise(0, 0, 1, 1, seed ^ Math.imul(j + 1, 65537) ^ i);
      if (score < best) {
        best = score;
        choice = i;
      }
    }
    uses[choice]!++;
    offsets.push(centres[choice]!);
  }
  return offsets;
}

export function squareGeometry({ pattern, unitMm: [l, w], jointMm, seed = 0 }: Layout) {
  if (pattern !== "random-length" && pattern !== "stretcher") {
    throw new RangeError("Unsupported square layout pattern");
  }
  const length = l + jointMm;
  const width = w + jointMm;
  const bond = pattern === "stretcher";
  const rows = rowCount(length, width, bond ? 2 : 1);
  const side = rows * width;
  const offsets = bond
    ? Array.from({ length: rows }, (_, j) => j % 2 * Math.floor(length / 2))
    : phases(rows, length, seed);
  function locate(x: number, y: number) {
    const j = Math.floor(y / width);
    // Keep integer-mm joint edges on pixel boundaries for odd gaps too.
    const phase = offsets[j]! + (jointMm % 2) / 2;
    const along = (x + side - phase) % side;
    const dx = along % length;
    const dy = y % width;
    const distance = Math.min(dx, length - dx, dy, width - dy);
    return { i: Math.floor(along / length), j, distance };
  }
  return { width: side, height: side, locate };
}
