// Longitudinal grain runs along the first coordinate of each plank.
// Sheet products and extruded cladding sections have independent repeats.
import { woods } from "../organic/wood.js";
import { noise, type Recipe } from "../surface.js";
import { clamp, edge, finish, fract, matte, units } from "./common.js";

function cladding(board: Recipe, seed: number, batten: boolean) {
  const pitch = batten ? 240 : 140;
  const name = batten ? "board-batten" : "shiplap";
  return finish("timber-" + name, board.colour, 1280, pitch * 4, seed, (u, v, n) => {
    const d = edge(4 * v) * pitch;
    const p = board.sample(u, v * 2);
    const step = batten ? 17 * clamp(21 - d) : -5 * clamp(1 - d / 5);
    return matte(step + p.height + 0.06 * n(9, 200), p.gain - 1 + step * 0.009, 0.59);
  });
}

function strands(u: number, v: number, seed: number) {
  for (let layer = 0; layer < 8; layer++) {
    const x = u * 9 + layer * 0.31;
    const y = v * 9 + layer * 0.47;
    const id = (layer * 81 + Math.floor(x) % 9 + Math.floor(y) % 9 * 9) ^ seed;
    const slope = noise(0, 0, 1, 1, id);
    const a = fract(x) - 0.5;
    const b = fract(y) - 0.5;
    const across = layer % 2 ? b + slope * a : a - slope * b;
    if (Math.abs(across) < 0.13) {
      return 0.42 * slope + 0.12 * edge(across * 37) - layer * 0.04;
    }
  }
  return -0.38;
}

export function boards(seed: number) {
  const stock = woods(seed);
  const floors = [stock[0]!, stock[2]!, stock[3]!].flatMap(p => {
    const key = "timber-" + p.key.slice(5);
    return [
      units(key + "-plank", p, "random-length", 1198, 178, 2, 1, seed, 0.07),
      units(key + "-herringbone", p, "herringbone-45", 398, 98, 2, 1, seed, 0.07),
      units(key + "-chevron", p, "chevron", 598, 98, 2, 1, seed, 0.07),
      units(key + "-mosaic", p, "basket-weave", 159, 19, 1, 0.6, seed, 0.13),
    ];
  });
  return floors.concat([
    cladding(stock[4]!, seed, false), cladding(stock[5]!, seed, true),
    units("timber-decking", stock[5]!, "stretcher", 1794, 134, 6, 10, seed, 0.025),
    finish("timber-plywood", "#dbb883", 1220, 2440, seed, (u, v, n) => {
      const grain = stock[4]!.sample(2 * v, edge(4 * u) * 2);
      return matte(grain.height * 0.5, grain.gain - 1 + n(72, 4) * 0.08, 0.55);
    }),
    finish("timber-osb", "#d7af7c", 540, 540, seed, (u, v, n) => {
      const chip = strands(u, v, seed);
      return matte(chip + n(248) * 0.14, chip + n(248) * 0.14, 0.64);
    }),
  ]);
}

export function resilient(seed: number) {
  const stock = woods(seed);
  const printed = [stock[0]!, stock[2]!].flatMap(p => [true, false].map(vinyl => {
    const name = (vinyl ? "vinyl-" : "laminate-") + p.key.slice(5);
    const face = finish(name, p.colour, 1280, 320, seed, (u, v, n) => {
      const grain = p.sample(u, v);
      return matte(grain.height * 0.25 + 0.018 * n(232), grain.gain - 1, vinyl ? 0.46 : 0.33);
    });
    return units("resilient-" + name, face, "third-offset", 1219, 179, 1, 0.4, seed, 0.09);
  }));
  return printed.concat([
    finish("resilient-linoleum", "#9baf99", 600, 600, seed, (u, v, n) => {
      const swirl = noise(u + n(8) * 0.045, v, 78, 18, seed);
      return matte(0.035 * n(281), 0.22 * swirl + 0.11 * n(158), 0.47);
    }),
    finish("resilient-rubber", "#2a2a2a", 200, 200, seed, (u, v, n) => {
      const stud = clamp(17 - 100 * (edge(u * 8) ** 2 + edge(v * 8) ** 2));
      return matte(stud * 0.8 + n(240) * 0.04, 0.16 * n(99), 0.7);
    }),
  ]);
}
