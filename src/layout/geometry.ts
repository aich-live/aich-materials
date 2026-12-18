// Distances are in millimetres to the centre line of a joint.
// Integer anchors identify units that cross the repeat boundary.
import sqrt from "@stdlib/math-base-special-sqrt";
import { noise } from "../surface.js";

export const root2 = sqrt(2);
export const root3 = sqrt(3);
const mod = (x: number, n: number) => x - n * Math.floor(x / n);
const edge = (x: number, w: number) => Math.min(x, w - x);

export function parquet(x: number, y: number, w: number, n: number, rotate: boolean) {
  const a = (rotate ? (x + y) / root2 : x) / w;
  const b = (rotate ? (y - x) / root2 : y) / w;
  const i = Math.floor(a);
  const j = Math.floor(b);
  const band = mod(i + j, 2 * n);
  const horizontal = band < n;
  const left = horizontal ? i - band : i;
  const top = horizontal ? j : j - band + n;
  const dx = edge(a - left, horizontal ? n : 1);
  const dy = edge(b - top, horizontal ? 1 : n);
  const along = (horizontal ? a - left : b - top) * w;
  const across = (horizontal ? b - top : a - left) * w;
  return { i: mod(left, 2 * n), j: mod(top, 2 * n), distance: w * Math.min(dx, dy), along, across };
}

export function mosaic(x: number, y: number, pitch: number, round: boolean) {
  const row = pitch * root3 / 2;
  let best = { i: 0, j: 0, distance: -Infinity };
  for (let j = Math.floor(y / row); j <= Math.floor(y / row) + 1; j++) {
    const a = x / pitch - (j % 2) / 2;
    const i = Math.round(a);
    const dx = Math.abs(a - i) * pitch;
    const dy = Math.abs(y - row * j);
    const r = round ? sqrt(dx * dx + dy * dy) : Math.max(dx, (dx + root3 * dy) / 2);
    const distance = pitch / 2 - r;
    if (distance > best.distance) best = { i: mod(i, 4), j: mod(j, 4), distance };
  }
  return best;
}

export function planks(x: number, y: number, length: number, width: number, seed: number) {
  const j = Math.floor(y / width);
  const shift = noise(0, j / 4, 1, 4, seed);
  const a = mod(x / length + shift, 4);
  const cut = (i: number) => i + 0.24 * noise(i / 4, j / 4, 4, 4, seed + 1);
  let i = Math.floor(a);
  if (a < cut(i)) i--;
  else if (a >= cut(i + 1)) i++;
  const dx = length * Math.min(a - cut(i), cut(i + 1) - a);
  return { i: mod(i, 4), j, distance: Math.min(dx, edge(mod(y, width), width)) };
}

export function course(pattern: string, x: number, y: number, l: number, w: number) {
  const j = Math.floor(y / w);
  const dy = edge(mod(y, w), w);
  if (pattern === "basket-weave") {
    const a = Math.floor(x / l);
    const b = Math.floor(y / l);
    const across = (a + b) % 2 === 0;
    const along = mod(across ? x : y, l);
    const dx = edge(along, l);
    const dz = edge(mod(across ? y : x, w), w);
    return { i: across ? a : Math.floor(x / w), j: across ? j : b, distance: Math.min(dx, dz),
      orientation: Number(across), along, across: mod(across ? y : x, w) };
  }
  if (pattern === "chevron") {
    const i = Math.floor(x / l);
    const t = (y - (i % 2 ? l - mod(x, l) : mod(x, l))) / w;
    const d = edge(mod(t, 1), 1) * w / root2;
    const across = mod(t, 1) * w / root2;
    const along = mod(x, l) * root2 + (i % 2 ? -across : across);
    return { i, j: mod(Math.floor(t), 4), distance: Math.min(edge(mod(x, l), l), d), along, across };
  }
  if (pattern === "flemish") {
    const a = mod(x / l + (j % 2) * 0.75, 6);
    const t = mod(a, 1.5);
    const dx = t < 1 ? edge(t, 1) : edge(t - 1, 0.5);
    return { i: 2 * Math.floor(a / 1.5) + Number(t >= 1), j, distance: Math.min(dx * l, dy) };
  }
  const header = pattern === "english" && j % 2 === 1;
  const pitch = header ? l / 2 : l;
  const shift = pattern === "stack" ? 0 : pattern === "third-offset" ? j / 3 : j / 2;
  const a = mod(x / pitch + (header ? 0.5 : shift), header ? 8 : 4);
  return { i: Math.floor(a), j, distance: Math.min(edge(mod(a, 1), 1) * pitch, dy) };
}
