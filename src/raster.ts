// Sample at pixel centres. The row direction is opposite to tangent +Y.
// Height uses unsigned big-endian samples with a signed millimetre offset.
import pow from "@stdlib/math-base-special-pow";
import sqrt from "@stdlib/math-base-special-sqrt";
import type { Recipe } from "./surface.js";

export interface Maps {
  height: Uint8Array;
  base: Uint8Array;
  normal: Uint8Array;
  orm: Uint8Array;
}

const byte = (x: number) => Math.round(255 * Math.min(1, Math.max(0, x)));

function palette(hex: string) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error("Expected #rrggbb");
  return [1, 3, 5].map(start => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4);
  });
}

// Precompute the sRGB half-byte boundaries in linear light.
const thresholds = Array.from({ length: 255 }, (_, i) => {
  const c = (i + 0.5) / 255;
  return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4);
});

function encode(light: number) {
  let low = 0;
  let high = 255;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (light < thresholds[mid]!) high = mid;
    else low = mid + 1;
  }
  return low;
}

function shade(maps: Maps, h: Float64Array, n: number, [width, depth]: Recipe["metres"]) {
  const sx = n / (2000 * width);
  const sy = n / (2000 * depth);
  for (let i = 0; i < h.length; i++) {
    const west = h[i % n ? i - 1 : i + n - 1]!;
    const east = h[(i + 1) % n ? i + 1 : i - n + 1]!;
    const north = h[(i + h.length - n) % h.length]!;
    const south = h[(i + n) % h.length]!;
    const x = (west - east) * sx;
    const y = (south - north) * sy;
    const scale = 0.5 / sqrt(1 + x * x + y * y);
    const k = i * 4;
    maps.normal[k] = byte(0.5 + x * scale);
    maps.normal[k + 1] = byte(0.5 + y * scale);
    maps.normal[k + 2] = byte(0.5 + scale);
    maps.normal[k + 3] = 255;
    const cavity = (west + east - 2 * h[i]!) * sx + (north + south - 2 * h[i]!) * sy;
    maps.orm[k] = byte(1 - cavity * 0.5);
  }
}

export function rasterize(recipe: Recipe, sizePx: number): Maps {
  const n = sizePx;
  if (!Number.isInteger(n) || n < 1 || n > 8192) throw new RangeError("Size must be 1 to 8192");
  if (!recipe.metres.every(m => m > 0 && Number.isFinite(m))) throw new RangeError("Invalid repeat");
  const tint = palette(recipe.colour);
  const height = new Uint8Array(2 * n * n);
  const heights = new Float64Array(n * n);
  const base = new Uint8Array(4 * n * n);
  const orm = new Uint8Array(base.length);
  for (let i = 0; i < heights.length; i++) {
    const point = recipe.sample((i % n + 0.5) / n, (Math.floor(i / n) + 0.5) / n);
    heights[i] = point.height;
    const code = Math.max(0, Math.min(65535, Math.round(point.height * 1000) + 32768));
    height[i * 2] = code >>> 8;
    height[i * 2 + 1] = code & 255;
    const k = 4 * i;
    for (let c = 0; c < 3; c++) {
      const joint = point.joint;
      const extra = joint ? joint.colour[c]! * joint.weight : 0;
      base[k + c] = encode(tint[c]! * point.gain * (point.pigment?.[c] ?? 1) + extra);
    }
    base[k + 3] = 255;
    orm[k + 1] = byte(point.roughness);
    orm[k + 2] = byte(point.metalness);
    orm[k + 3] = 255;
  }
  const maps = { height, base, orm, normal: new Uint8Array(base.length) };
  shade(maps, heights, n, recipe.metres);
  return maps;
}
