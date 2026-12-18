# aich-materials

52 seamless procedural surfaces for architectural rendering. Each recipe specifies the physical width
and height of one repeat. The core uses ESM and requires Node 22 or later for the command line.

![Lit previews in catalogue order, four per row](examples/contact.png)

Each pair shows a lit 1 m panel and sphere. Labels give the repeat in millimetres.

| Family | Names in order |
| --- | --- |
| weave | linen, twill, basket, boucle, velvet, voile, rug-flat, rug-cut, towelling |
| wood | oak-plain, oak-quartered, walnut, ash, pine, teak, bamboo-ply, painted, end-grain |
| leather | full-grain, pebbled, suede |
| cane | rattan, wicker, sisal |
| metal | satin, brushed, polished, hammered, powder-coat, galvanised |
| coating | matt-paint, satin-lacquer, high-gloss, plastic-fine, plastic-textured, rubber |
| ceramic | glaze, matt-porcelain, terracotta |
| stone | quartz, marble, granite, travertine, slate |
| terrazzo | fine, coarse |
| plaster | skim |
| mineral | cast, stretcher, floor |
| paver | unit-grey, permeable-gravel |

Join the family and name with a hyphen to form the key.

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

After building, run `npm run gallery` for the interactive examples or `npm run sheet` to refresh the image.
Run `npm run pack` to generate 1024 and 2048 px PNGs, LICENSE and index.json under `out/pack/`.
The index lists paths relative to the pack, dimensions in metres and SHA-256 of each encoded file.
The PNG encoder fixes match selection and bit codes for reproducible compressed bytes.

Code is available under [MIT](LICENSE-MIT) OR [Apache-2.0](LICENSE-APACHE).
The generated texture pack is CC0-1.0.
