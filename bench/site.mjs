// Run node bench/site.mjs after npm run build. Time complete uncached passes.
// Use the same recipes and resolution as the browser worker.
import assert from "node:assert/strict"
import { arch, cpus, platform } from "node:os"
import { layout, rasterize, recipeFor, variant } from "aich-materials"
import { size, surfaces } from "../site/counter.mjs"

const recipes = surfaces.map(({ key }) => recipeFor(key))

function checkExamples() {
  const floor = layout(variant("wood-ash", 42), {
    pattern: "random-length", square: true,
    unitMm: [1198, 178], jointMm: 2, depthMm: 1,
  })
  const { height } = rasterize({
    key: "recess", colour: "#808080", metres: [1, 1],
    sample: () => ({ height: -1.25, gain: 1, roughness: 0.8, metalness: 0 }),
  }, 1)
  const code = new DataView(height.buffer, height.byteOffset, height.byteLength).getUint16(0)
  const checks = [
    { name: "Square repeat (m)", actual: floor.metres.join(" × "), expected: "3.6 × 3.6" },
    { name: "Recess (code, mm)", actual: [code, (code - 32768) / 1000].join(", "), expected: "31518, -1.25" },
  ]
  console.log("| Worked example | Expected | Actual |")
  console.log("| --- | --- | --- |")
  for (const { name, actual, expected } of checks) {
    console.log(`| ${name} | ${expected} | ${actual} |`)
  }
  const matches = checks.filter(check => check.actual === check.expected).length
  console.log(`\nMATCHES = ${matches} of ${checks.length}\n`)
  assert.equal(matches, checks.length)
}

function pass() {
  const start = performance.now()
  for (const recipe of recipes) rasterize(recipe, size)
  return performance.now() - start
}

function median(values) {
  values.sort((a, b) => a - b)
  const middle = Math.floor(values.length / 2)
  if (values.length % 2) return values[middle]
  return (values[middle - 1] + values[middle]) / 2
}

console.log(`MACHINE = ${cpus()[0].model.trim()} (${platform()} ${arch()})\n`)
console.log(`NODE = ${process.versions.node}\n`)
checkExamples()
pass()
const samples = []
const end = performance.now() + 55_000
do {
  samples.push(pass())
} while (performance.now() < end)
const ms = median(samples)
const rate = median(samples.map(time => recipes.length * 1000 / time))
console.log(`One warm-up pass, ${samples.length} timed passes, ${recipes.length} finishes at ${size} px.\n`)
console.log("| Workload | Median per pass (PASS_MS) | Median finishes/s (FINISHES_S) |")
console.log("| --- | ---: | ---: |")
console.log(`| Café counter | ${ms.toFixed(2)} ms | ${rate.toFixed(2)} |`)
