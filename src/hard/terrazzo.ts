// Terrazzo relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function terrazzo(name: string, colour: string, seed: number, cells: number): Recipe {
  const centres = Array.from({ length: cells * cells }, (_, i) => {
    const sample = (offset: number) => noise(i % cells / cells, Math.floor(i / cells) / cells,
      cells, cells, seed + offset);
    return { x: 0.5 + sample(0) * 0.42, y: 0.5 + sample(1) * 0.42,
      inset: 0.2 + sample(2) * 0.16, tone: sample(3) * 0.65 };
  });
  return {
    key: `terrazzo-${name}`, metres: [0.768, 0.768], colour,
    sample(u, v) {
      const x = (u - Math.floor(u)) * cells;
      const y = (v - Math.floor(v)) * cells;
      let first = Infinity;
      let second = Infinity;
      let chip = centres[0]!;
      for (let j = Math.floor(y) - 2; j <= Math.floor(y) + 2; j++) {
        for (let i = Math.floor(x) - 2; i <= Math.floor(x) + 2; i++) {
          const point = centres[((j + cells) % cells) * cells + (i + cells) % cells]!;
          const dx = x - i - point.x;
          const dy = y - j - point.y;
          const distance = dx * dx + dy * dy;
          if (distance < first) {
            second = first;
            first = distance;
            chip = point;
          } else second = Math.min(second, distance);
        }
      }
      const grit = noise(u, v, 512, 512, seed + 4);
      const edge = second - first - chip.inset + grit * 0.035;
      const exposed = Math.max(0, Math.min(1, edge * 12));
      return { height: exposed * 0.045 + grit * 0.018, gain: 1 + chip.tone * exposed + grit * 0.07,
        roughness: 0.37 + 0.04 * grit - exposed * 0.08, metalness: 0 };
    },
  };
}

export const terrazzos = (salt: number) => [
  terrazzo("fine", "#d2ccc0", 601 ^ salt, 128),
  terrazzo("coarse", "#b9b1a5", 611 ^ salt, 40),
];
