// Fired clay, cast surfaces and glazed units.
// Face sizes exclude joints. Regional dimensions are listed in docs/layout.md.
import { terrazzos } from "../hard/terrazzo.js";
import type { Layout } from "../layout/index.js";
import { edge, clamp, finish, matte, units } from "./common.js";

export function concrete(seed: number) {
  const cast = (name: string) => finish("concrete-" + name, "#bdbdbd", 1200, 1200, seed, (u, v, n) => {
    const pores = Math.max(0, n(282) - 0.58);
    const grit = n(460) - 8 * pores;
    const cloud = n(12) + 0.4 * n(36);
    let h = 0.09 * grit;
    if (name === "board-formed") {
      const x = edge(2 * u + 0.5) * 600;
      const y = edge(2 * v + 0.5) * 600;
      const tie = clamp((196 - x * x - y * y) / 70);
      h += 0.45 * n(7, 340) + n(3, 80) * 0.23 - 2 * clamp(1 - edge(v * 8) * 42) - 10 * tie;
    }
    return matte(h, 0.1 * cloud + 0.07 * grit + 0.06 * h, 0.5 + grit * 0.04);
  });
  const chips = terrazzos(seed)[1]!;
  const aggregate = (cut: boolean) => finish(cut ? "concrete-polished" : "concrete-exposed",
    "#bdbdbd", 480, 480, seed, (u, v, n) => {
      const p = chips.sample(u, v);
      return matte(p.height * (cut ? 0.4 : 42), p.gain - 1 + n(14) * 0.06,
        p.roughness + (cut ? -0.13 : 0.41));
    });
  const smooth = cast("fair-faced");
  return [smooth, cast("board-formed"), aggregate(false), aggregate(true),
    units("concrete-precast", smooth, "stack", 1188, 588, 12, 12, seed, 0.07)];
}

export function bricks(seed: number) {
  const formats = { uk: [215, 65], nf: [240, 71], us: [194, 57], thai: [140, 40], block: [390, 190] };
  return Object.entries(formats).flatMap(([region, dimensions]) => {
    const block = region === "block";
    const wall = (pattern: Layout["pattern"], name: string, grey: number) => {
      const glazed = name === "glazed";
      const colour = block ? "#bababa" : glazed ? "#397776" : "#8c5746";
      const face = finish("face", colour, 300, 300, seed, (u, v, n) => {
        const grit = n(186);
        const grooves = name === "wire" ? n(120, 6) * 1.4 : 0;
        const relief = grit + grooves - Math.max(0, n(96) - 0.53) * 5;
        return matte((glazed ? 0.025 : 0.43) * relief + n(7) * 0.16,
          0.13 * n(10) + 0.11 * relief, (glazed ? 0.15 : block ? 0.76 : 0.9) + grit * 0.06);
      });
      return units("brick-" + region + "-" + name, face, pattern, dimensions[0]!, dimensions[1]!,
        10, 4, seed, grey, glazed ? 0.2 : 1.7);
    };
    return [wall("stretcher", "natural", 0.22), wall(block ? "stack" : "english", "wire", 0.06),
      wall(block ? "third-offset" : "flemish", "glazed", 0.54)];
  });
}

export function tiles(seed: number) {
  const chips = terrazzos(seed);
  const tile = (name: string, pattern: Layout["pattern"], l: number, w: number, grey: number) => {
    const handmade = name === "handmade";
    const colour = grey < 0.3 ? (handmade ? "#20534b" : "#384552") : (handmade ? "#76bcac" : "#e0e0dd");
    const face = finish("glaze", colour, 200, 200, seed, (u, v, n) => {
      const wave = n(6) + 0.3 * n(18);
      return matte((handmade ? 0.85 : 0.045) * wave, (handmade ? 0.31 : 0.025) * wave,
        0.14 + n(9) * 0.045);
    });
    return units("tile-" + name + (grey > 0.3 ? "-light" : "-dark"), face, pattern,
      l, w, 3, 1.6, seed, grey, handmade ? 2 : 0.1);
  };
  return [0.014, 0.6].flatMap(g => [
    tile("subway", "stretcher", 150, 75, g), tile("stack", "stack", 150, 75, g),
    tile("square", "stack", 150, 150, g), tile("hexagon", "hexagon", 95, 95, g),
    tile("penny", "penny-round", 25, 25, g), tile("handmade", "stack", 100, 100, g),
  ]).concat(chips.map(p => units("tile-" + p.key, p, "stack", 397, 397, 3, 2, seed, 0.22)));
}
