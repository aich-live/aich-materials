// Sphere and panel lighting in metre coordinates.
// Inputs are RGBA maps at 512 pixels.
const sqrt = Math.sqrt;
// Approximate arcsine using a polynomial in the absolute coordinate.
function asin(x) {
  const a = Math.abs(x);
  const p = ((-0.0187293 * a + 0.074261) * a - 0.2121144) * a + 1.5707288;
  return (x < 0 ? -1 : 1) * (1.57079632679 - sqrt(1 - a) * p);
}

import { filtered } from "./mips.mjs";
export function light(maps, metres, x, y, ball, size = 152) {
  if (ball && x * x + y * y >= 1) return [247, 247, 245];
  const r = sqrt(1 - y * y);
  const z = ball ? sqrt(1 - x * x - y * y) : 1;
  const u = ball ? 0.5 * asin(x / r) : 0.5 * x;
  const v = ball ? 0.5 * asin(y) : 0.5 * y;
  const du = ball ? sqrt(1 + (x * y / (r * r)) ** 2) / z : 1;
  const dv = ball ? 1 / r : 1;
  const footprint = Math.max(du / metres[0], dv / metres[1]) / (2 * size);
  const tex = filtered(maps, u / metres[0], v / metres[1], footprint);
  const a = tex[3] / 127.5 - 1;
  const b = 1 - tex[4] / 127.5;
  const c = tex[5] / 127.5 - 1;
  const nx = ball ? x * c + (z * a - x * y * b) / r : a;
  const ny = ball ? y * c + r * b : b;
  const nz = ball ? z * c - (x * a + y * z * b) / r : c;
  const diffuse = Math.max(0, -0.48 * nx - 0.64 * ny + 0.6 * nz);
  const h = Math.max(0, -0.268 * nx - 0.358 * ny + 0.894 * nz);
  const rough = tex[6 + 1] / 255;
  const metal = tex[6 + 2] / 255;
  const gloss = 1 / (1 + (1 - h) * 60 / (0.02 + rough * rough));
  const ao = tex[6] / 255;
  const gain = sqrt(ao * (0.22 + diffuse * 1.12 + metal * gloss));
  return [0, 1, 2].map(i => tex[i] * gain + gloss * (1 - rough) * 130);
}
