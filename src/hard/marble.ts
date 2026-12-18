// Periodic shear bands split where the displacement fields diverge.
// Distances and widths are fractions of the slab repeat.
import { clamp, edge, finish, matte } from "../catalogue/common.js";
import { noise } from "../surface.js";

function ridge(distance: number, width: number) {
  const t = distance / width;
  return 1 / (1 + t * t);
}

export function marble(name: string, colour: string, seed: number, size = 1200) {
  const dark = name === "white-on-black";
  const gold = name === "gold-vein";
  const classic = name === "marble";
  return finish("stone-" + name, colour, size, size, seed, (u, v, n) => {
    const x = u + 0.09 * n(3) + 0.022 * n(11);
    const y = v + 0.08 * n(4) + 0.014 * n(16);
    const cloud = noise(x, y, 6, 9, seed + 20) + 0.48 * n(29) + 0.21 * n(117);
    const shear = noise(x, y, 5, 3, seed + 21);
    const phase = (gold ? x - y : x + y) + 0.18 * shear + 0.019 * cloud + 0.004 * n(95);
    const strength = clamp(0.66 + n(7) * 0.59 + cloud * 0.31);
    const width = (gold ? 0.021 : 0.013) * (0.16 + strength * strength);
    const d = edge(phase);
    const core = ridge(d, width) * strength;
    const halo = ridge(d, width * 5) * (0.55 + 0.4 * cloud);
    const fork = phase + 0.23 * n(3, 6, 32) + 0.023 * n(19);
    const branch = ridge(edge(fork), 0.009) * clamp(1 - d * 2 + n(14));
    const thread = ridge(edge(fork * 3 + 0.32 * n(10) + 0.04 * n(47)), 0.008);
    const vein = clamp(core + 0.32 * halo + 0.73 * branch + 0.38 * thread * strength);
    const tone = (dark ? 43 * vein : -0.86) * vein + cloud * (dark ? 0.39 : 0.13);
    const surface = matte(0.016 * (n(310) - vein), tone, (classic ? 0.26 : 0.23) + vein * 0.06);
    if (!gold) return surface;
    return { ...surface, pigment: [1 + vein * 0.88, 1, 1 - vein * 0.86] as const };
  });
}
