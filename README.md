# aich-materials

165 seamless procedural surfaces for architectural rendering. Each recipe specifies the physical width
and height of one repeat. The core uses ESM and requires Node 22 or later for the command line.

![One lit preview per family](examples/contact.png)

Each pair shows a lit 1 m panel and sphere. Labels give the key and repeat in millimetres.
Open a family sheet for all its finishes. The overview shows the first entry of each family.
The previews use four samples per pixel and trilinear mip filtering with a projected footprint.

| Family sheet | Materials |
| --- | ---: |
| [weave](examples/weave.png) | 9 |
| [wood](examples/wood.png) | 9 |
| [leather](examples/leather.png) | 3 |
| [cane](examples/cane.png) | 3 |
| [metal](examples/metal.png) | 11 |
| [coating](examples/coating.png) | 6 |
| [ceramic](examples/ceramic.png) | 3 |
| [stone](examples/stone.png) | 25 |
| [terrazzo](examples/terrazzo.png) | 2 |
| [plaster](examples/plaster.png) | 6 |
| [mineral](examples/mineral.png) | 3 |
| [paver](examples/paver.png) | 2 |
| [concrete](examples/concrete.png) | 5 |
| [brick](examples/brick.png) | 15 |
| [timber](examples/timber.png) | 17 |
| [roof](examples/roof.png) | 10 |
| [tile](examples/tile.png) | 14 |
| [textile](examples/textile.png) | 6 |
| [outdoor](examples/outdoor.png) | 10 |
| [resilient](examples/resilient.png) | 6 |

## Render

```sh
npm install aich-materials
npx aich-materials render wood-ash --size 1024 --format png --out tiles/
npx aich-materials render all --size 1024 --format ktx2 --out compressed/
```

PNG uses fixed-Huffman compression. KTX2 needs `basisu` on PATH and writes UASTC with mipmaps.
Each file is named `<key>-<channel>.<format>`. The channels are base, normal, orm and height.
Pass `--seed 42` to render a variant. Height always uses PNG, including alongside KTX2,
to preserve its 16 bits.

```ts
import { catalogue, rasterize, recipeFor, noise, type Recipe } from "aich-materials";

const oak = recipeFor("wood-oak-plain");
const { base, normal, orm } = rasterize(oak, 256);
console.table(catalogue.map(({ key, metres }) => ({ key, metres })));

const sand: Recipe = {
  key: "sand",
  colour: "#dbc99d",
  metres: [0.5, 0.5],
  sample(u, v) {
    const grain = noise(u, v, 96, 96, 47);
    return { height: grain * 0.2, gain: 1 + grain * 0.1, roughness: 0.85, metalness: 0 };
  },
};
const maps = rasterize(sand, 512);
```

Samples use repeat coordinates from the upper left, with v increasing down the image.
Use positive integer grid dimensions and an integer seed for periodic noise. Height is in millimetres.
Gain multiplies the linear RGB decoded from the sRGB hex colour. Roughness and metalness range from 0 to 1.

Base, normal and ORM each use an opaque RGBA8 Uint8Array with square dimensions of 1 to 8192 pixels per side.
Base colour is sRGB. Normal and ORM are linear. Decode normal RGB as 2 × RGB − 1 after normalizing
bytes to [0, 1]. Tangent space follows OpenGL (+Y up). Flip the image vertically for bottom-left
UV origins. ORM stores occlusion in red, roughness in green and metalness in blue. Wrapped central
differences and neighbour curvature use the same height samples, scaled separately on each axis.

Height is grayscale16, two big-endian bytes per pixel. Decode millimetres as
`(code - 32768) * 0.001`. Values saturate at −32.768 and 32.767 mm. For a normalized
displacement sampler in metres use scale 0.065535 and bias −0.032768.
Normals use the same field before quantization.

## Variants and layouts

```ts
import { variant, layout, rasterize } from "aich-materials";

const ash = variant("wood-ash", 42);
const floor = layout(ash, {
  pattern: "herringbone-45", unitMm: [398, 98], jointMm: 2, depthMm: 1, chipMm: 0.5, seed: 13,
});
const maps = rasterize(floor, 1024);
```

`recipeFor(key, seed)` and `variant(key, seed)` use unsigned 32-bit seeds. Seed zero reproduces the pins.
Layout has its own seed for joints and unit appearance. See [periods and dimensions](docs/layout.md),
[calibration results](docs/calibration.md) and [technique references](docs/references.md).

### Square repeats

For a renderer with one repeat distance, pass `square: true` to `layout` and use
`tile.metres[0]` on both axes. Supply a finish without existing joints.

```ts
const tile = layout(ash, {
  pattern: "random-length", square: true, unitMm: [1198, 178], jointMm: 2, depthMm: 1,
});
```

| Supported pattern | Face (mm) | Joint (mm) | Units per row × rows | Repeat (m) |
|---|---|---|---|---|
| random-length | 1198 × 178 | 2 | 3 × 20 | 3.6 × 3.6 |
| stretcher | 215 × 65 | 10 | 6 × 18 | 1.35 × 1.35 |

These examples use the smallest square with at least 16 rows and a whole number of units per row.
Stretcher also needs an even row count. Each pitch includes one joint. Both patterns accept other
dimensions under the same rule and throw a `RangeError` if no such square fits within 8 m per side.

Square layouts keep unit lengths fixed and the seed varies unit appearance. Stretcher keeps its
half-unit bond. For random-length the seed also selects staggered end joints: rows one or two
courses apart always have different joint positions, even across the repeat boundary.
Omit `square` for the original layouts. Set `chipMm: 0` for clean edges.

## Mesh integration

Install the optional peer with `npm install three`.

```js
import { materialFor } from "aich-materials/three";

const material = materialFor("wood-ash", { size: 512 });
```

The helper creates a MeshStandardMaterial. Set `antiTiling: true` for stochastic sampling
or toggle it in the gallery. Use this for irregular surfaces where blending across joints is acceptable.
The optional `seed` selects a variant. For UVs in metres the default repeat is already
`[1 / width, 1 / height]` using the recipe dimensions. For normalized UVs spanning a 3 m × 2 m wall
use the following adjustment once. All three ORM slots share the same texture.

```js
for (const texture of [material.map, material.normalMap, material.aoMap]) {
  texture.repeat.x *= 3;
  texture.repeat.y *= 2;
}
```

## Development

Run `npm ci && npm test && npm run build`. The test compiles the lint entry of the pinned
numeric checker and checks raw map SHA-256 values at 256 px before image compression.
Use `node scripts/pins.mjs` to regenerate fixtures after reviewing intentional rendering changes.

After building, run `npm run gallery` for the interactive examples or `npm run sheet` to refresh the sheets.
Run `npm run pack` to generate 1024 and 2048 px PNGs, LICENSE and index.json under `out/pack/`.
The index lists paths relative to the pack, dimensions in metres and SHA-256 of each encoded file.
The PNG encoder fixes match selection and bit codes for reproducible compressed bytes.

Code is available under [MIT](LICENSE-MIT) OR [Apache-2.0](LICENSE-APACHE).
The generated texture pack is CC0-1.0.
