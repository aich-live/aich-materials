<!-- A 4.8 m café bay with a 950 mm counter and a wall shelf.
     Keep one frame in flight while the light moves. -->
<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue"
import { width, height, surfaces, finishes, size } from "./counter.mjs"

const canvas = ref(null)
const ready = ref(false)
const swatches = ["#8c5746", "#e8e2d6", "#bb936d", "#724b35", "#20534b", "#343431", "#c9bfb1", "#384552"]
const keys = ref(surfaces.map(surface => surface.key))
const light = ref(1.4)
const times = ref({})
const error = ref(false)
let worker
let busy = false

function request() {
  if (!worker || busy || error.value) return
  busy = true
  worker.postMessage({ keys: [...keys.value], light: light.value })
}

function receive({ data }) {
  if (data.key) {
    times.value[data.key] = data.ms.toFixed(1)
    return
  }
  busy = false
  const context = canvas.value.getContext("2d")
  context.putImageData(new ImageData(data.pixels, width, height), 0, 0)
  ready.value = true
  if (data.light !== light.value || data.keys.some((key, i) => key !== keys.value[i])) request()
}

watch([keys, light], request, { deep: true })
onMounted(() => {
  try {
    worker = new Worker(new URL("./counter.worker.mjs", import.meta.url), { type: "module" })
    worker.onmessage = receive
    worker.onerror = () => { error.value = true }
    request()
  } catch {
    error.value = true
  }
})
onBeforeUnmount(() => worker?.terminate())
</script>

<template>
  <section aria-label="Café finishes" class="counter">
    <header><strong>Café counter</strong> Front elevation · 4.8 × 2.7 m</header>
    <div class="view">
      <canvas ref="canvas" :width="width" :height="height" role="img"
        aria-label="Counter between a left pier and right panel, with a shelf above the backsplash" />
      <svg viewBox="0 0 960 540" aria-hidden="true" fill="#272b28">
        <g v-if="!ready">
          <rect v-for="({ box, name }, i) in surfaces" :key="name" :fill="swatches[i]"
            :x="box[0]" :y="box[1]" :width="box[2]" :height="box[3]" />
        </g>
        <defs>
          <linearGradient id="ledge-shadow" x2="0" y2="1">
            <stop stop-opacity=".48" />
            <stop offset="1" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="clay-glaze">
            <stop stop-color="#aa7954" />
            <stop offset=".35" stop-color="#e3ae76" />
            <stop offset="1" stop-color="#895438" />
          </linearGradient>
        </defs>
        <g fill="url(#ledge-shadow)">
          <path d="M160 218h640v28H160z" />
          <path d="M160 360h640v19H160z" />
          <path d="M160 516h640v24H160z" />
        </g>
        <path d="M160 0v540M800 0v540" stroke="#191610" stroke-opacity=".5" stroke-width="4" />
        <g v-for="x in [320, 640]" :key="x" :transform="'translate(' + x + ' 0)'">
          <path d="M-2 0h4v90h-4z" />
          <circle cy="109" r="15" fill="#fff2cf" />
          <path d="M-48 111Q-44 77 -10 75V61H10V75Q44 77 48 111Z" />
          <path d="M-48 111h96" stroke="#c49454" stroke-width="3" />
        </g>
        <g v-for="x in [205, 244, 283, 322]" :key="x" :transform="'translate(' + x + ' 206)'">
          <rect y="-41" width="31" height="41" rx="5" fill="url(#clay-glaze)" />
          <rect y="-45" width="31" height="6" rx="2" />
        </g>
        <g fill="#f9f1dc" stroke="#b5a88f">
          <path v-for="y in [206, 196, 186, 176]" :key="y" :transform="'translate(675 ' + y + ')'"
            d="M0 0l-14 -11h88L60 0Z" />
        </g>
        <path d="M385 350v-45a20 20 0 0 1 40 0v8M373 347h24" fill="none"
          stroke="#212625" stroke-width="7" />
        <path d="M599 350q-16 -28 1 -43l7 -8v-14h20v14l7 8q17 15 1 43Z" fill="url(#clay-glaze)" />
        <g stroke="#41553c" stroke-width="3" fill="#385542">
          <path d="M617 287l-25 -42q-24 -1 -29 -19q27 3 29 19" />
          <path d="M618 288l16 -33q5 -21 30 -25q-7 22 -30 25" />
          <path d="M615 286v-22q-15 -12 -7 -31q15 15 7 31" />
        </g>
      </svg>
    </div>
    <label class="light">Light from left
      <input v-model.number="light" type="range" min="0" max="4.8" step="0.1"
        :aria-valuetext="light.toFixed(1) + ' metres from left'" />
      <span>{{ light.toFixed(1) }} m</span>
    </label>
    <div class="choices">
      <label v-for="(surface, i) in surfaces" :key="surface.name">
        {{ surface.name }}
        <select v-model="keys[i]">
          <option v-for="(name, key) in finishes" :key="key" :value="key">{{ name }}</option>
        </select>
        <span>{{ times[keys[i]] ? times[keys[i]] + ' ms' : '—' }}</span>
      </label>
    </div>
    <footer role="status">
      <template v-if="error">The texture worker could not render this view.</template>
      <template v-else-if="!ready || keys.some(key => !times[key])">Generating textures…</template>
      <template v-else>Each time covers all four {{ size }} × {{ size }} maps for one finish.
        Moving the light or reusing a finish keeps the original time.</template>
    </footer>
  </section>
</template>

<style scoped>
.counter {
  background: var(--vp-c-bg-soft);
  border-radius: 12px;
  font-size: 14px;
  overflow: hidden;
  color: var(--vp-c-text-2);
}
header, .light {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 12px 16px;
}
strong, label { color: var(--vp-c-text-1); }
.view { position: relative; background: #b9ac98; }
canvas { display: block; width: 100%; }
svg { position: absolute; inset: 0; width: 100%; }
input {
  min-width: 0;
  width: 5rem;
  flex: 1;
  height: 36px;
  accent-color: var(--vp-c-brand-1);
}
.choices {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(135px, 100%), 1fr));
  gap: 10px;
  padding: 0 12px;
}
.choices label { display: grid; gap: 2px; min-width: 0; }
span { color: var(--vp-c-brand-1); font-size: 13px; }
select {
  width: 100%;
  min-width: 0;
  appearance: auto;
  background: var(--vp-c-bg);
  color: inherit;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 8px 4px;
}
:is(input, select):focus-visible { outline: 2px solid var(--vp-c-brand-1); }
footer { padding: 12px 16px; line-height: 1.5; }
</style>
