# aich-materials

Generate seamless PBR textures at architectural scale from 165 finishes or a custom periodic surface.

[![CI][ci-badge]][ci] [![npm][npm-badge]][npm] [![License][license-badge]][license]

[![Café counter finished with procedural brick, plaster, tile, granite and wood](https://raw.githubusercontent.com/aich-live/aich-materials/main/docs/demo.webp)](https://materials.aich.live)

**[Live demo](https://materials.aich.live)** · [Guide](https://materials.aich.live/guide) · [Examples](https://materials.aich.live/examples) · [API](https://materials.aich.live/api) · [Validation](https://materials.aich.live/validation)

**Speed:** a set of 256 × 256 maps for one finish in about 67 ms on one thread. [Conditions and more figures](#performance)

## Why use it

<!-- #region why -->
- **Keep joints to scale.** Set face and joint widths in millimetres across 13 layouts.
  Resolution changes detail while the repeat stays the same size.
- **Tile across seams.** Normal maps use heights on both sides of each repeat boundary.
- **Reuse a finish.** A key, seed and size reproduce the same raw maps. Change the seed for variation.
- **Get four maps in one call.** Each finish yields sRGB base colour, normals,
  packed occlusion/roughness/metalness and 16-bit height with a micrometre step.

Occlusion describes local cavities. It does not predict shadows cast by other objects.
<!-- #endregion why -->

## Performance

<!-- #region performance -->
One thread on Intel Xeon Platinum 8255C at 2.50 GHz (Linux x64) with Node.js v22.23.3. Each pass rasterizes the eight default café
finishes at 256 × 256 pixels per map after warm-up. Times exclude display and file encoding.

| Workload | Median per pass | Finishes per second |
| --- | ---: | ---: |
| Café counter | 535.6 ms | 14.9 |

2 of 2 worked examples match the expected square repeat and displacement code.
<!-- #endregion performance -->

[Browse the live gallery](https://materials.aich.live/examples) or [view the family sheets][sheets].

## Install

Run `npm install aich-materials`. Use Node.js 22+ and ES modules on Linux, macOS or Windows.
Browser bundlers can use the core. For the Three.js adapter also run `npm install three` (≥0.170.0).

## Quick start

<!-- #region quick -->
Render one ash tile and check the buffer sizes before uploading to a renderer.

```js
import { recipeFor, rasterize } from "aich-materials";

const recipe = recipeFor("wood-ash");
const size = 256;
const maps = rasterize(recipe, size);

console.log(recipe.key);
console.log("Base bytes", maps.base.byteLength);
console.log("Height bytes", maps.height.byteLength);
```

```text
wood-ash
Base bytes 262144
Height bytes 131072
```
<!-- #endregion quick -->

## API

<!-- #region api -->
## Choose a finish

`catalogue` is the ordered array of seed-zero recipes. Catalogue recipes include a `seed` and a
`reference` with linear RGB albedo and specular targets, roughness, metalness and source.

### recipeFor

    recipeFor(key: string, seed?: number): (typeof catalogue)[number]

| Parameter | Unit | Meaning |
| --- | --- | --- |
| key | string | Exact catalogue key |
| seed | uint32 | Variation, default 0 |

Returns the shared catalogue entry for zero. Other seeds call `variant`.
Throws `Error` for unknown keys and `RangeError` for invalid seeds.

### variant

    variant(key: string, seed: number): (typeof catalogue)[number]

| Parameter | Unit | Meaning |
| --- | --- | --- |
| key | string | Exact catalogue key |
| seed | uint32 | Integer from 0 to 4294967295 |

Returns a freshly generated recipe. Throws `RangeError` for an invalid seed or `Error` for an unknown key.

## Sample a surface

### Recipe.sample

    sample(u: number, v: number): Sample

| Parameter | Unit | Meaning |
| --- | --- | --- |
| u | repeats | Distance right from the left edge |
| v | repeats | Distance down from the top edge |

A `Recipe` supplies a string `key`, a `#rrggbb` colour in `colour`, a width and height pair in
`metres` and this method. Catalogue recipes wrap finite coordinates. Custom samplers define their own errors.

| Sample field | Unit | Meaning |
| --- | --- | --- |
| height | mm | Signed relief |
| gain | ratio | Multiplier on linear colour |
| pigment? | RGB ratios | Per-channel multipliers |
| joint? | linear RGB and ratio | Adds joint.colour times joint.weight |
| roughness, metalness | 0–1 | Surface parameters |

### noise

    noise(u: number, v: number, nx: number, ny: number, seed: number): number

| Parameter | Unit | Meaning |
| --- | --- | --- |
| u, v | repeats | Sample coordinates |
| nx, ny | cells | Positive integer grid dimensions |
| seed | integer | Lattice variation |

Returns periodic value noise in [−1, 1) using cubic interpolation. Inputs are unchecked.

## Arrange units

### layout

    layout(finish: Recipe, options: Layout): Recipe

| Parameter | Unit | Meaning |
| --- | --- | --- |
| finish | Recipe | Surface without existing joints |
| options.pattern | string | One of the exported `patterns` |
| options.unitMm | mm | Positive face length and width, excluding joints |
| options.jointMm | mm | Joint width |
| options.depthMm | mm | Joint recess |
| options.chipMm | mm | Edge damage, default 1, zero for clean edges |
| options.seed | integer | Unit variation and staggering, default 0 |
| options.jointRGB | linear RGB | Optional joint colour |
| options.square | boolean | Require equal repeat dimensions, default false |

Returns a new recipe with a physical repeat including joints. `Layout` describes the options above.
See [pattern dimensions][layouts]. Invalid patterns, nonfinite dimensions, negative widths or depths,
negative chips and noninteger seeds raise `RangeError`. Herringbone and basket weave require an integer
pitch ratio ≥2. Hexagon and penny round require equal pitches. Square constraints also raise `RangeError`.

## Render maps

### rasterize

    rasterize(recipe: Recipe, sizePx: number): Maps

| Parameter | Unit | Meaning |
| --- | --- | --- |
| recipe | Recipe | One physical repeat |
| sizePx | px | Integer side length from 1 to 8192 |

Returns `Maps` with four row-major `Uint8Array` buffers. Invalid sizes and nonpositive or nonfinite
repeat dimensions raise `RangeError`. Invalid hex colour raises `Error`. Sampler errors propagate.

| Field | Encoding | Interpretation |
| --- | --- | --- |
| base | RGBA8 | sRGB, opaque |
| normal | RGBA8 | Linear tangent space, +Y up, decode normalized RGB as 2 × RGB − 1 |
| orm | RGBA8 | Linear red occlusion, green roughness, blue metalness |
| height | grayscale16 | Big endian, (code − 32768) × 0.001 mm |

### materialFor

    import { materialFor } from "aich-materials/three"
    materialFor(key: string, options?: {
      size?: number, antiTiling?: boolean, seed?: number
    }): MeshStandardMaterial

| Parameter | Unit | Meaning |
| --- | --- | --- |
| key | string | Catalogue key |
| options.size | px | Map side, default 256 |
| options.antiTiling | boolean | Stochastic blending, default false |
| options.seed | uint32 | Recipe variation, default 0 |

Returns a Three.js material for UVs in metres. All three ORM slots share one texture.
For normalized UVs multiply repeats on map, normalMap and aoMap once by the surface dimensions in metres.
Propagates lookup and rasterization errors.

### Command line

PNG export uses fixed Huffman codes (ISO/IEC 15948:2004 §11.2.2, RFC 1951 §3.2.6).
Run `npx aich-materials render wood-ash --size 1024 --format png --out tiles/`.
Use `all` for every key and `--seed 42` for a variant. Files use `<key>-<channel>.<format>`.
KTX2 needs `basisu` on PATH and writes UASTC with mipmaps. Height stays in PNG.
<!-- #endregion api -->

## Worked examples

<!-- #region worked -->
### Fit planks into a square repeat

With 2 mm joints, three 1200 mm pitches span the same distance as twenty 180 mm rows.
The [square layout tests][square] measure face widths and gaps across the seam.

```js
import { layout, variant } from "aich-materials";

const floor = layout(variant("wood-ash", 42), {
  pattern: "random-length", square: true,
  unitMm: [1198, 178], jointMm: 2, depthMm: 1,
});
console.log(floor.metres.join(" × "), "m");
```

```text
3.6 × 3.6 m
```

### Check a displacement decoder

A recess of 1.25 mm sits 1250 codes below the zero point of 32768.
The [encoding tests][maps] also cover positive relief and zero.

```js
import { rasterize } from "aich-materials";

const { height } = rasterize({
  key: "recess", colour: "#808080", metres: [1, 1],
  sample: () => ({ height: -1.25, gain: 1, roughness: 0.8, metalness: 0 }),
}, 1);
const code = new DataView(height.buffer).getUint16(0);
console.log(code, (code - 32768) / 1000, "mm");
```

```text
31518 -1.25 mm
```
<!-- #endregion worked -->

## Validation

<!-- #region validation -->
[Map tests][maps] compare 660 raw SHA-256 digests at 256 px, check periodic samples and verify CLI
round trips. Mean linear colour and roughness must stay within 0.03 of [target values][calibration].
Metalness must match exactly. [Lighting tests][light] check weave filtering and conductor reflections.
[Square layout tests][square] check stagger, pitch and the 8 m boundary.
<!-- #endregion validation -->

## Limits

<!-- #region limits -->
- Height saturates at −32.768 and 32.767 mm. Normals use the original height field.
- Occlusion estimates local cavities. It cannot predict scene shadows.
- Stochastic blending can blur joints. Use it on irregular finishes.
- Square repeats support random-length and stretcher only. Whole pitches must fit at least 16 rows
  within 8 m per side. Stretcher needs an even row count.
<!-- #endregion limits -->

## Determinism and platforms

Fixed keys, seeds and sizes reproduce the same raw maps. CI checks Linux x64 and ARM64, macOS and Windows.
The digest checks cover CPU maps before compression. GPU filtering can vary.

## Development

Run `npm ci`, then `npm test` for lint, build, map tests and README examples.
Use `npm run build` followed by `node --test test/examples.mjs` for examples alone.
Run `npm run site:dev` or `npm run site:build` for documentation.

After building, use `npm run gallery` for mesh previews or `npm run sheet` to refresh the sheets.
`npm run pack` generates 1024 and 2048 px PNGs, a license and an index with dimensions and hashes
under `out/pack/`. Use `npm pack` for the npm archive.

## License

[MIT][license] OR [Apache-2.0][apache]. The generated texture pack is CC0-1.0.
Selected material constants come from [Physically Based][data] under CC0 1.0.
See [NOTICE][notice] and [technique references][refs].

<!-- #region sources -->
[ci-badge]: https://github.com/aich-live/aich-materials/actions/workflows/ci.yml/badge.svg
[ci]: https://github.com/aich-live/aich-materials/actions/workflows/ci.yml
[npm-badge]: https://img.shields.io/npm/v/aich-materials
[npm]: https://www.npmjs.com/package/aich-materials
[license-badge]: https://img.shields.io/npm/l/aich-materials
[license]: https://github.com/aich-live/aich-materials/blob/main/LICENSE-MIT
[apache]: https://github.com/aich-live/aich-materials/blob/main/LICENSE-APACHE
[notice]: https://github.com/aich-live/aich-materials/blob/main/NOTICE
[data]: https://api.physicallybased.info/materials
[refs]: https://github.com/aich-live/aich-materials/blob/main/docs/references.md
[sheets]: https://github.com/aich-live/aich-materials/tree/main/examples
[layouts]: https://github.com/aich-live/aich-materials/blob/main/docs/layout.md
[calibration]: https://github.com/aich-live/aich-materials/blob/main/docs/calibration.md
[maps]: https://github.com/aich-live/aich-materials/blob/main/test/maps.mjs
[square]: https://github.com/aich-live/aich-materials/blob/main/test/square.mjs
[light]: https://github.com/aich-live/aich-materials/blob/main/test/light.mjs
<!-- #endregion sources -->
