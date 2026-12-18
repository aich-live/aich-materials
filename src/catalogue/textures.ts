// Architectural finishes at fibre, grain and trowel scales.
// Paver dimensions include a drainage allowance around each unit.
import { weaves } from "../organic/weave.js";
import { terrazzos } from "../hard/terrazzo.js";
import { clamp, edge, finish, matte, units } from "./common.js";

export function soft(seed: number) {
  const cloth = weaves(seed);
  const dyed = [cloth[0]!, cloth[3]!, cloth[4]!].map((p, i) => ({
    ...p, key: "textile-" + p.key.slice(6), colour: ["#a69989", "#baa894", "#384f65"][i]!,
  }));
  const pile = (name: string, pitch: number, colour: string) =>
    finish("textile-" + name, colour, pitch * 32, pitch * 32, seed, (u, v, n) => {
      const x = edge(u * 32);
      const y = edge(v * 32);
      const fibre = n(243);
      const loop = 1 - 4 * (x * x + y * y);
      const ridge = name === "loop" ? loop : name === "cut" ? n(62) : 3 * x + edge(64 * v + x) - 1;
      return matte(1.4 * ridge + fibre * 0.54, 0.17 * ridge + 0.21 * fibre, 0.95);
    });
  return dyed.concat([pile("loop", 5, "#907f71"), pile("cut", 4, "#81726a"), pile("sisal", 7, "#bb9866")]);
}

export function renders(seed: number) {
  const colours = { lime: "#e6dfcc", tadelakt: "#c59975", roughcast: "#c9bda8",
    "sand-float": "#dbc6a8", venetian: "#e9d8c5" };
  return Object.entries(colours).map(([name, colour]) =>
    finish("plaster-" + name, colour, 800, 800, seed, (u, v, n) => {
      const dust = n(406);
      const stroke = n(9, 16) + 0.53 * n(35) + n(5) * 0.5;
      if (name === "roughcast") {
        const grit = clamp(2 * n(131) + dust * 0.4);
        return matte(grit * 4 + dust * 0.54, grit * 0.12 + dust * 0.18, 0.88);
      }
      if (name === "sand-float") return matte(dust * 0.62 + stroke * 0.18, dust * 0.16, 0.81);
      if (name === "lime") return matte(dust * 0.16 + stroke * 0.3, stroke * 0.14, 0.84);
      const burnish = name === "venetian" ? Math.abs(stroke) - 0.47 : stroke;
      return matte(0.08 * burnish + 0.03 * dust, burnish * 0.21,
        (name === "venetian" ? 0.21 : 0.34) - burnish * 0.12);
    }));
}

export function outdoor(seed: number) {
  const gravel = terrazzos(seed)[1]!;
  const base = finish("cement", "#a09f99", 400, 400, seed, (u, v, n) =>
    matte(n(214) * 0.43, 0.18 * n(214) + n(21) * 0.13, 0.76));
  return [
    finish("outdoor-gravel", "#978d7d", 720, 720, seed, (u, v, n) => {
      const p = gravel.sample(u, v);
      return matte(130 * p.height + n(49), p.gain - 1 + n(49) * 0.24, 0.82);
    }),
    finish("outdoor-asphalt", "#444444", 600, 600, seed, (u, v, n) =>
      matte(n(114) + n(321) * 0.48, n(321) * 0.41 + n(114) * 0.31, 0.85)),
    finish("outdoor-grass", "#638145", 480, 480, seed, (u, v, n) => {
      const blades = n(192, 29) + n(44, 169) * 0.55;
      return matte(4 * blades + n(13) * 2, 0.53 * blades + 0.25 * n(11), 0.92);
    }),
    finish("outdoor-soil", "#74513b", 600, 600, seed, (u, v, n) =>
      matte(4 * n(21) + n(98) * 2 + n(261), 0.34 * n(21) + 0.3 * n(253), 0.9)),
    ...(["stack", "stretcher", "herringbone-45", "herringbone-90", "basket-weave"] as const)
      .map(p => units("outdoor-" + p, base, p, 196, 96, 4, 4, seed, 0.12, 2)),
    units("outdoor-permeable", base, "stretcher", 188, 88, 12, 8, seed, 0.06, 3),
  ];
}
