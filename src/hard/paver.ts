// Paver relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.ts";

function gravel(u: number, v: number): number {
  const x = u * 160;
  const y = v * 160;
  let nearest = Infinity;
  let second = Infinity;
  let tone = 0;
  for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 1; j++) {
    for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
      const dx = x - i - 0.5 + 0.38 * noise(i / 160, j / 160, 160, 160, 1041);
      const dy = y - j - 0.5 + 0.38 * noise(i / 160, j / 160, 160, 160, 1042);
      const distance = dx * dx + dy * dy;
      if (distance < nearest) {
        second = nearest;
        nearest = distance;
        tone = noise(i / 160, j / 160, 160, 160, 1043);
      } else {
        second = Math.min(second, distance);
      }
    }
  }
  return tone - Math.max(0, 1 - 6 * (second - nearest));
}

function paver(name: string, colour: string, permeable: boolean): Recipe {
  const gap = permeable ? 14 : 3;
  return {
    key: `paver-${name}`, metres: [0.8, 0.8], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const y = v * 8;
      const x = u * 4 + (Math.floor(y) % 2) * 0.5;
      const edge = Math.min(200 * Math.abs(x - Math.round(x)), 100 * Math.abs(y - Math.round(y)));
      const bevel = Math.min(1, Math.max(0, (edge - gap / 2) / 3));
      const face = bevel * bevel * (3 - 2 * bevel);
      const block = noise(Math.floor(x) / 4, Math.floor(y) / 8, 4, 8, 1031);
      const grit = noise(u, v, 512, 512, 1032);
      const body = grit + 0.6 * noise(u, v, 96, 96, 1033);
      const chips = permeable && face < 1 ? gravel(u, v) : 0;
      const joint = 1 - face;
      return {
        height: face * 0.22 * body + joint * (0.15 * grit + chips - (permeable ? 4 : 2)),
        gain: face * (1 + 0.1 * block + 0.09 * body) + joint * (0.53 + 0.21 * chips + 0.08 * grit),
        roughness: 0.74 + 0.14 * joint + 0.06 * grit, metalness: 0,
      };
    },
  };
}

export const pavers = [
  paver("unit-grey", "#999995", false),
  paver("permeable-gravel", "#908e88", true),
];
