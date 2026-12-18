// Tabulate a truncated standard normal over 256 codes.
// Equal source values share their rank midpoint to avoid artificial grain.
import pow from "@stdlib/math-base-special-pow";

const cumulative = new Float64Array(256);
let total = 0;
for (let i = 0; i < 256; i++) {
  const z = (i - 127.5) / 32;
  total += pow(2.718281828459045, -0.5 * z * z);
  cumulative[i] = total;
}

function channel(data: Uint8Array, c: number, inverse: Uint8Array) {
  const histogram = new Float64Array(256);
  for (let k = c; k < data.length; k += 4) histogram[data[k]!]!++;
  const forward = new Uint8Array(256);
  let count = 0;
  let rank = 0;
  let q = 0;
  for (let i = 0; i < 256; i++) {
    const weight = histogram[i]!;
    if (!weight) continue;
    const scale = 4 * total / data.length;
    while (rank < 255 && cumulative[rank]! < (count + weight / 2) * scale) rank++;
    forward[i] = rank;
    count += weight;
    while (q < 256 && (q === 0 || cumulative[q - 1]! < count * scale)) {
      inverse[4 * q + c] = i;
      q++;
    }
  }
  for (let k = c; k < data.length; k += 4) data[k] = forward[data[k]!]!;
}

export function gaussianize(maps: Uint8Array[]) {
  const inverse = new Uint8Array(1024 * maps.length).fill(255);
  maps.forEach((map, row) => {
    for (let c = 0; c < 3; c++) channel(map, c, inverse.subarray(row * 1024));
  });
  return inverse;
}
