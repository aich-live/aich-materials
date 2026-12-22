// Cache a full repeat per finish. Relighting only samples existing maps.
// Shade the elevation in the worker and transfer the completed pixel buffer.
import { rasterize, recipeFor } from "../dist/index.js"
import { width, height, size, surfaces } from "./counter.mjs"

const cache = new Map()
const linear = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
})
const srgb = Uint8ClampedArray.from({ length: 4097 }, (_, i) => {
  const c = i / 4096
  return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
})

function generate(key) {
  const recipe = recipeFor(key)
  const start = performance.now()
  const maps = rasterize(recipe, size)
  const ms = performance.now() - start
  cache.set(key, { ...maps, metres: recipe.metres })
  self.postMessage({ key, ms })
}

function draw(pixels, [left, top, w, h], { base, normal, orm, metres }, light) {
  const scaleX = size / (200 * metres[0])
  const scaleY = size / (200 * metres[1])
  for (let y = 0; y < h; y++) {
    const row = Math.floor((y + 0.5) * scaleY) % size
    const dy = top + y - 130
    for (let x = 0; x < w; x++) {
      const column = Math.floor((x + 0.5) * scaleX) % size
      const i = 4 * (row * size + column)
      const out = 4 * ((top + y) * width + left + x)
      const dx = light * 200 - left - x
      const distance = Math.sqrt(dx * dx + dy * dy + 240 * 240)
      const nx = normal[i] / 127.5 - 1
      const ny = normal[i + 1] / 127.5 - 1
      const nz = normal[i + 2] / 127.5 - 1
      const dot = (nx * dx + ny * dy + nz * 240) / distance
      const half = (dot + nz) / Math.sqrt(2 + 480 / distance)
      const gloss = 1 - orm[i + 1] / 255
      const highlight = 0.32 * gloss * Math.max(0, half) ** (8 + 120 * gloss)
      const diffuse = 0.41 * orm[i] / 255 + 1.15 * Math.max(0, dot) * 240 / distance
      for (let c = 0; c < 3; c++) {
        const value = linear[base[i + c]] * diffuse + highlight
        pixels[out + c] = srgb[Math.min(4096, Math.round(value * 4096))]
      }
      pixels[out + 3] = 255
    }
  }
}

self.onmessage = ({ data: { keys, light } }) => {
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (const [index, key] of keys.entries()) {
    if (!cache.has(key)) generate(key)
    draw(pixels, surfaces[index].box, cache.get(key), light)
  }
  self.postMessage({ pixels, keys, light }, [pixels.buffer])
}
