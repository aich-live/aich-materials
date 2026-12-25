// Inputs for the shared performance check of aich-live/.github. The size is the number of texels.
export default [
  {
    // Callers wait for this once a finish. Planed oak planks are the dearest finish of the counter demo.
    name: 'maps of a finish',
    size: 256 * 256,
    prepare: ({ rasterize, recipeFor }, size) =>
      ({ rasterize, recipe: recipeFor('timber-oak-plain-plank'), side: Math.sqrt(size) }),
    run: ({ rasterize, recipe, side }) => rasterize(recipe, side)
  },
  {
    // A floor needs a seeded finish and a layout first, and samples every texel through the joints.
    name: 'maps of a laid floor',
    size: 256 * 256,
    prepare: ({ layout, rasterize, variant }, size) => ({ layout, rasterize, variant, side: Math.sqrt(size) }),
    run({ layout, rasterize, variant, side }) {
      const floor = layout(variant('wood-ash', 42), { pattern: 'random-length', square: true, unitMm: [1198, 178],
        jointMm: 2, depthMm: 1 })
      return rasterize(floor, side)
    }
  }
]
