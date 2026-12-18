// Exposed roof pitches and folded metal profiles.
// Openwork uses recessed dark voids in the opaque map set.
import { clamp, edge, finish, fract, matte } from "./common.js";

export function roofs(seed: number) {
  const tile = (name: string, colour: string, w: number, h: number) =>
    finish("roof-" + name, colour, w * 4, h * 4, seed, (u, v, n) => {
      const plain = name === "plain" || name === "slate";
      const x = fract(u * 4 + (plain ? Math.floor(v * 4) / 2 : 0));
      const y = fract(v * 4);
      const joint = clamp(2 - edge(x) * w / 2);
      const grit = n(288);
      const roll = name === "pantile" ? 19 * (1 - 8 * edge(x) ** 2) :
        plain ? 0 : 14 * clamp(2 - 24 * edge(x - 0.13)) + 5 * edge(2 * x);
      const grain = name === "slate" ? Math.floor(n(19, 42) * 3) * 0.4 : grit * 0.27;
      return matte(roll + grain + (y - 0.5) * 11 - joint * 4,
        0.13 * n(14) + grit * 0.09 - joint * 0.38, 0.67 + grit * 0.07);
    });
  const sheet = (name: string, pitch: number, coated: boolean) =>
    finish("roof-" + name + (coated ? "-coated" : "-zinc"), coated ? "#505b65" : "#e8ecef",
      pitch * 4, 1000, seed, (u, v, n) => {
        const d = edge(4 * u);
        const t = 4 * d - 1;
        const h = name === "standing" ? 25 * clamp((6 - d * pitch) / 2) :
          name === "corrugated" ? 9 * t * (1.5 - 0.5 * t * t) : 26 * clamp((0.2 - d) * 10);
        return matte(h + n(71) * 0.024, 0.04 * n(13) + 0.03 * n(135), coated ? 0.49 : 0.42, Number(!coated));
      });
  return [tile("pantile", "#ad573a", 220, 330), tile("plain", "#944c36", 165, 100),
    tile("interlocking", "#898481", 300, 330), tile("slate", "#505660", 250, 200),
    ...[true, false].flatMap(c => [sheet("standing", 450, c), sheet("corrugated", 76, c),
      sheet("trapezoidal", 200, c)])];
}

export function metalwork(seed: number) {
  const screen = (mesh: boolean) => finish(mesh ? "metal-expanded" : "metal-perforated",
    "#d5d1cb", 160, 160, seed, (u, v, n) => {
      const x = edge(8 * u);
      const y = edge((mesh ? 16 : 8) * v);
      const hole = mesh ? clamp((0.41 - Math.abs(x + y - 0.5)) * 32) :
        clamp((0.106 - x * x - y * y) * 90);
      return matte((mesh ? 2 * (x - y) : 0) - 4 * hole + 0.03 * n(180),
        0.045 * n(67) - 0.96 * hole, 0.42, 1);
    });
  const oxide = (rust: boolean) => finish(rust ? "metal-weathering" : "metal-verdigris",
    rust ? "#965335" : "#519e90", 750, 750, seed, (u, v, n) => {
      const scale = n(9) + n(34) * 0.66 + n(128) * 0.49 + n(92, 5) * (rust ? 0.7 : 0.23);
      return matte(scale * 0.22 + n(381) * 0.09, 0.39 * scale, 0.74 + 0.11 * scale);
    });
  return [screen(false), screen(true), oxide(false), oxide(true),
    finish("metal-zinc", "#e8ecef", 600, 600, seed, (u, v, n) =>
      matte(0.027 * n(281), n(67, 4) * 0.07 + n(27) * 0.05, 0.42 + 0.06 * n(17), 1))];
}
