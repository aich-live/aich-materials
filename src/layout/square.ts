// Joint centres in mm, one distinct phase per row. The cyclic order separates
// nearby rows and breaks equal steps across triples, including at the wrap.
import type { Layout } from "./index.js";

const boards = [
  450, 30, 600, 330, 1110, 840, 120, 420, 1020, 270, 570, 60, 960, 210, 810, 510, 0, 900, 150, 750,
  360, 990, 660, 1140, 240, 720, 1080, 390, 90, 780, 480, 930, 630, 1170, 300, 870, 540, 1050, 690, 180,
];
const bricks = [100, 200, 37, 137, 75, 162, 50, 212, 125, 12, 87, 187, 112, 0, 62, 175, 25, 150];

export function squareGeometry({ pattern, unitMm: [l, w], jointMm, seed = 0 }: Layout) {
  const plank = pattern === "random-length" && l === 1198 && w === 178 && jointMm === 2;
  const brick = pattern === "stretcher" && l === 215 && w === 65 && jointMm === 10;
  if (!plank && !brick) throw new RangeError("Unsupported square layout dimensions or pattern");
  const phases = plank ? boards : bricks;
  const length = l + jointMm;
  const width = w + jointMm;
  const side = phases.length * width;
  function locate(x: number, y: number) {
    const j = Math.floor(y / width);
    const phase = phases[(j + (seed >>> 0)) % phases.length]!;
    const along = (x + side - phase) % side;
    const dx = along % length;
    const dy = y % width;
    const distance = Math.min(dx, length - dx, dy, width - dy);
    return { i: Math.floor(along / length), j, distance };
  }
  return { width: side, height: side, locate };
}
