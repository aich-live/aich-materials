<!-- Render one catalogue entry at a time on the client.
     Keep height scaling local to the preview. -->
<script setup lang="ts">
import { onMounted, ref, watch } from "vue"
import { catalogue, rasterize, recipeFor } from "../dist/index.js"

const size = 192
const key = ref("wood-ash")
const grid = ref<HTMLDivElement>()
const labels = ["Base colour", "Normal", "ORM", "Height"]

function grayscale(bytes: Uint8Array) {
  const values = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let low = 65535
  let high = 0
  for (let i = 0; i < bytes.length; i += 2) {
    const value = values.getUint16(i)
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  const pixels = new Uint8ClampedArray(size * size * 4)
  for (let i = 0; i < bytes.length; i += 2) {
    const shade = high === low ? 128 : 255 * (values.getUint16(i) - low) / (high - low)
    pixels.fill(shade, i * 2, i * 2 + 3)
    pixels[i * 2 + 3] = 255
  }
  return pixels
}

function render() {
  const { base, normal, orm, height } = rasterize(recipeFor(key.value), size)
  const channels = [base, normal, orm, grayscale(height)]
  grid.value?.querySelectorAll("canvas").forEach((canvas, index) => {
    const context = canvas.getContext("2d")
    if (!context) return
    const image = context.createImageData(size, size)
    image.data.set(channels[index]!)
    context.putImageData(image, 0, 0)
  })
}

onMounted(render)
watch(key, render)
</script>

<template>
  <label>Material
    <select v-model="key">
      <option v-for="item in catalogue" :key="item.key" :value="item.key">{{ item.key }}</option>
    </select>
  </label>
  <p aria-live="polite">Repeat {{ recipeFor(key).metres.join(" × ") }} m</p>
  <div ref="grid" class="maps">
    <figure v-for="label in labels" :key="label">
      <canvas :width="size" :height="size" :aria-label="key + ' ' + label" />
      <figcaption>{{ label }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
select {
  appearance: auto;
  max-width: 100%;
  padding: 0.4rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: inherit;
}
.maps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 192px));
  gap: 1rem;
}
figure { margin: 0; }
canvas { width: 100%; }
</style>
