// Compose an existing finish with periodic joints and local edge damage.
// Unit dimensions exclude the joint. The repeat includes full pitches.
import { noise, type Recipe } from "../surface.js";
import { course, mosaic, parquet, planks, root2, root3 } from "./geometry.js";
import { squareGeometry } from "./square.js";

export const patterns = [
  "stack", "stretcher", "english", "flemish", "herringbone-45", "herringbone-90",
  "chevron", "basket-weave", "hexagon", "penny-round", "offset", "third-offset", "random-length",
] as const;

export interface Layout {
  pattern: typeof patterns[number];
  unitMm: readonly [number, number];
  jointMm: number;
  depthMm: number;
  square?: boolean;
  chipMm?: number;
  seed?: number;
  jointRGB?: readonly [number, number, number];
}

interface Cell {
  i: number;
  j: number;
  distance: number;
  orientation?: number;
  along?: number;
  across?: number;
}

function geometry(options: Layout) {
  const { pattern, unitMm, jointMm, depthMm, chipMm = 1, seed = 0 } = options;
  const l = unitMm[0] + jointMm;
  const w = unitMm[1] + jointMm;
  const n = Math.round(l / w);
  if (!patterns.includes(pattern) || ![...unitMm, jointMm, depthMm, chipMm].every(Number.isFinite)
    || Math.min(...unitMm) <= 0 || Math.min(jointMm, depthMm, chipMm) < 0 || !Number.isInteger(seed)) {
    throw new RangeError("Invalid layout");
  }
  if (options.square) return squareGeometry(options);
  const fish = pattern.startsWith("herringbone");
  const basket = pattern === "basket-weave";
  if ((fish || basket) && (n < 2 || Math.abs(n * w - l) > 1e-8)) {
    throw new RangeError("Expected integer pitch ratio >= 2");
  }
  const diagonal = pattern === "herringbone-45";
  const round = pattern === "penny-round";
  const hex = round || pattern === "hexagon";
  if (hex && l !== w) throw new RangeError("Expected equal diameters");
  const a = pattern === "chevron" ? l / root2 : l;
  const b = pattern === "chevron" ? w * root2 : w;
  const side = diagonal ? 2 * l * root2 : 2 * l;
  const width = fish || basket ? side : pattern === "flemish" ? 6 * l : 4 * a;
  const height = fish || basket ? side : hex ? 2 * root3 * l : pattern === "third-offset" ? 6 * w : 4 * b;
  function locate(x: number, y: number): Cell {
    if (fish) return parquet(x, y, w, n, diagonal);
    if (hex) return mosaic(x, y, l, round);
    if (pattern === "random-length") return planks(x, y, l, w, seed);
    return course(pattern, x, y, a, b);
  }
  return { width, height, locate };
}

export function layout(finish: Recipe, options: Layout): Recipe {
  const { width, height, locate } = geometry(options);
  const { jointMm, depthMm, seed = 0, chipMm = 1 } = options;
  const nx = Math.max(1, Math.round(width / (1000 * finish.metres[0])));
  const ny = Math.max(1, Math.round(height / (1000 * finish.metres[1])));
  return {
    key: finish.key + "-" + options.pattern + (options.square ? "-square" : ""),
    colour: finish.colour, metres: [width / 1000, height / 1000],
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const cell: Cell = locate(u * width, v * height);
      const orientation = cell.orientation ?? 0;
      const id = seed ^ Math.imul(cell.i, 73856093) ^ Math.imul(cell.j, 19349663) ^ orientation;
      const tint = noise(0, 0, 1, 1, id);
      const gloss = noise(0, 0, 1, 1, id + 1);
      const damage = noise(u, v, 128, 128, seed + 2);
      const d = cell.distance - jointMm / 2 - chipMm * Math.max(0, 2 * damage - 1);
      const face = Math.min(1, Math.max(0, d / 1.5));
      const s = cell.along !== undefined ? cell.along / (finish.metres[0] * 1000) : u * nx;
      const t = cell.across !== undefined ? cell.across / (finish.metres[1] * 1000) : v * ny;
      const p = finish.sample(s + tint, t + gloss);
      return {
        ...(p.pigment ? { pigment: p.pigment } : {}),
        height: face * p.height - (1 - face) * depthMm,
        ...(options.jointRGB && face < 1 ? { joint: { colour: options.jointRGB, weight: 1 - face } } : {}),
        gain: face * p.gain * (1 + tint * 0.12) + (1 - face) * (options.jointRGB ? 0 : 0.55),
        roughness: face * Math.min(1, Math.max(0, p.roughness + gloss * 0.07)) + (1 - face) * 0.85,
        metalness: p.metalness * face,
      };
    },
  };
}
