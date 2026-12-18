// Veining follows warped strata. Filling pores changes relief independently of tone.
// Each slab has a corresponding 600 by 300 mm cut.
import { edge, clamp, finish, matte, units, type Field } from "./common.js";

function marble(name: string, v: number, n: Field) {
  const dark = name === "white-on-black";
  const broad = name === "gold-vein";
  const phase = v * (broad ? 3 : 6) + n(4) + n(12) * 0.32 + n(41) * 0.1 + n(133) * 0.04;
  const vein = clamp(1 - edge(phase) * (broad ? 6 : 19));
  const hair = clamp(1 - edge(phase + n(7) * 0.38) * 58);
  const tone = (vein + hair * 0.65) * (dark ? 6 : broad ? -0.53 : -0.34);
  return matte(0.013 * (n(310) - vein), tone + n(9) * 0.08, 0.23 + vein * 0.05);
}

function sediment(name: string, v: number, n: Field) {
  const grit = n(277);
  const layer = v * 14 + n(5) * 0.7 + n(17) * 0.12;
  const bed = edge(layer) * 4 - 1;
  if (name.startsWith("travertine")) {
    const voids = clamp(5 * (n(93, 181) + n(9, 55) * 0.5 - 0.62));
    const open = name.endsWith("-open");
    return matte(0.07 * grit - voids * (open ? 2.6 : 0.04),
      0.11 * n(6, 63) + 0.09 * bed - voids * (open ? 0.55 : 0.12), open ? 0.64 : 0.36);
  }
  if (name === "riven") {
    const cleft = Math.floor(4 * n(6, 13) + n(24) + grit * 0.16);
    return matte(0.44 * cleft + grit * 0.12, 0.08 * cleft + 0.12 * grit, 0.62);
  }
  if (name === "sandstone") return matte(0.31 * grit + bed * 0.16, bed * 0.17 + grit * 0.2, 0.75);
  const fossils = clamp(1 - edge(0.5 * n(42) + 0.31) * 19);
  return matte(0.13 * grit - fossils * 0.31, n(12) * 0.12 + grit * 0.09 - fossils * 0.2, 0.56);
}

export function rock(seed: number) {
  const colours = {
    "silver-vein": "#ebe5e0", "gold-vein": "#eee6d6", "white-on-black": "#302e30",
    "granite-mixed": "#999895", "granite-black": "#37383a", "travertine-filled": "#cfb897",
    "travertine-open": "#cfb897", riven: "#50565e", sandstone: "#cda478", limestone: "#cec7b6",
  };
  return Object.entries(colours).flatMap(([name, colour], i) => {
    const slab = finish("stone-" + name, colour, 1200, 1200, seed + i, (u, v, n) => {
      if (i < 3) return marble(name, v, n);
      if (name.startsWith("granite")) {
        const grain = n(214) + n(96) * 0.45;
        const crystal = grain > 0.39 ? 1 : grain < -0.39 ? -1 : 0;
        return matte(0.025 * grain, crystal * 0.79 + n(440) * 0.22, 0.29 + crystal * 0.07);
      }
      return sediment(name, v, n);
    });
    // Keep pale marble tile tints stable while the seed varies the vein field.
    const layoutSeed = i < 2 ? 0 : seed;
    return [slab, units(slab.key + "-cut", slab, "stack", 600, 300, 3, 1.5, layoutSeed, 0.17)];
  });
}
