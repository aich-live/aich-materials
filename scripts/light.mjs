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
// Reflect the orthographic view into a sky dome with two luminous panels.
// Broaden the horizon and the panels by perceptual roughness squared.
function environment(nx, ny, nz, rough) {
  const x = 2 * nz * nx;
  const y = 2 * nz * ny;
  const z = 2 * nz * nz - 1;
  const blur = rough * rough;
  const elevation = y + 0.065;
  const sky = 0.5 - 0.5 * elevation / sqrt(elevation * elevation + (0.018 + blur) ** 2);
  const key = (dx, dy, dz, width) => {
    const d = (x - dx) ** 2 + (y - dy) ** 2 + (z - dz) ** 2;
    return width / (width + blur * 0.38) / (1 + d / (width + blur * 0.38)) ** 2;
  };
  const panels = 4 * key(-0.48, -0.64, 0.6, 0.055) + 2 * key(0.96, -0.2, -0.19, 0.025);
  return 0.055 + 0.32 * Math.max(0, y) + sky * (1.08 + 0.75 * y) + panels;
}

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
  if (metal) {
    const reflection = environment(nx, ny, nz, rough);
    const fresnel = (1 - Math.max(0, Math.min(1, nz))) ** 5;
    return [0, 1, 2].map(i => (tex[i] + (255 - tex[i]) * fresnel) * sqrt(ao * reflection));
  }
  const gain = sqrt(ao * (0.22 + diffuse * 1.12));
  return [0, 1, 2].map(i => tex[i] * gain + gloss * (1 - rough) * 130);
}
