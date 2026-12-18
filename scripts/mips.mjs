// Periodic trilinear filtering for the preview's three RGBA maps.
// Preserve fractional values across successive box reductions.
function reduce(data, n) {
  const out = new Float32Array(n * n);
  for (let y = 0; y < n; y += 2) {
    for (let x = 0; x < n; x += 2) {
      for (let c = 0; c < 4; c++) {
        const k = 4 * (y * n + x) + c;
        const j = k + 4 * n;
        out[y * n + x * 2 + c] = (data[k] + data[k + 4] + data[j] + data[j + 4]) / 4;
      }
    }
  }
  return out;
}

export function pyramid(maps) {
  const levels = [maps];
  for (let n = 512; n > 1; n /= 2) {
    const { base, normal, orm } = levels.at(-1);
    levels.push({ base: reduce(base, n), normal: reduce(normal, n), orm: reduce(orm, n) });
  }
  return levels;
}

function gather(out, level, n, u, v, weight) {
  const x = u * n - 0.5;
  const y = v * n - 0.5;
  const i = Math.floor(x);
  const j = Math.floor(y);
  for (let b = 0; b < 2; b++) {
    for (let a = 0; a < 2; a++) {
      const w = weight * (a ? x - i : 1 - (x - i)) * (b ? y - j : 1 - (y - j));
      const k = 4 * (((i + a) & (n - 1)) + n * ((j + b) & (n - 1)));
      for (let c = 0; c < 3; c++) {
        out[c] += w * level.base[k + c];
        out[c + 3] += w * level.normal[k + c];
        out[c + 6] += w * level.orm[k + c];
      }
    }
  }
}

export function filtered(levels, u, v, footprint) {
  const lod = Math.min(9, Math.max(0, Math.log2(footprint * 512)));
  const i = Math.floor(lod);
  const out = new Float64Array(9);
  gather(out, levels[i], 512 >> i, u, v, 1 - (lod - i));
  if (lod > i) gather(out, levels[i + 1], 256 >> i, u, v, lod - i);
  return out;
}
