// Three neighbouring lattice vertices share offsets across all material maps.
// Explicit gradients keep mip selection independent of triangle boundaries.
import { DataTexture, LinearFilter, ShaderChunk, type MeshStandardMaterial } from "three";

const shader = `
uniform sampler2D inverseRanks;
vec2 jitter(vec2 p) {
  vec3 a = fract(p.xyx * vec3(.1031, .1030, .0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.xx + a.yz) * a.zy);
}
vec4 stochasticMap(sampler2D tex, vec2 uv, float row) {
  vec2 grid = vec2(uv.x - uv.y * .577350269, uv.y * 1.154700538) * 2.;
  vec2 origin = floor(grid);
  vec2 f = fract(grid);
  float flipCell = step(1., f.x + f.y);
  vec2 corner = origin + flipCell;
  vec2 delta = vec2(1. - 2. * flipCell, 0.);
  vec2 b = abs(f - flipCell);
  vec3 w = normalize(vec3(1. - b.x - b.y, b));
  vec2 dx = dFdx(uv);
  vec2 dy = dFdy(uv);
  vec3 a0 = textureGrad(tex, uv + jitter(corner), dx, dy).rgb;
  vec3 a1 = textureGrad(tex, uv + jitter(corner + delta), dx, dy).rgb;
  vec3 a2 = textureGrad(tex, uv + jitter(corner + delta.yx), dx, dy).rgb;
  vec3 g = .5 + mat3(a0 - .5, a1 - .5, a2 - .5) * w;
  vec3 x = (g * 255. + .5) / 256.;
  float y = (row + .5) / 3.;
  vec3 value = vec3(texture2D(inverseRanks, vec2(x.r, y)).r,
                    texture2D(inverseRanks, vec2(x.g, y)).g,
                    texture2D(inverseRanks, vec2(x.b, y)).b);
  if (row == 0.) return sRGBTransferEOTF(vec4(value, 1.));
  return vec4(value, 1.);
}
`;

const slots = {
  map_fragment: ["map", 0],
  normal_fragment_maps: ["normalMap", 1],
  roughnessmap_fragment: ["roughnessMap", 2],
  metalnessmap_fragment: ["metalnessMap", 2],
  aomap_fragment: ["aoMap", 2],
} as const;

export function stochastic(material: MeshStandardMaterial, inverse: Uint8Array) {
  const lut = new DataTexture(inverse, 256, 3);
  lut.magFilter = LinearFilter;
  lut.minFilter = LinearFilter;
  lut.needsUpdate = true;
  material.addEventListener("dispose", () => lut.dispose());
  material.customProgramCacheKey = () => "stochastic-v1";
  material.onBeforeCompile = program => {
    program.uniforms.inverseRanks = { value: lut };
    let source = shader + program.fragmentShader;
    for (const name of Object.keys(slots) as (keyof typeof slots)[]) {
      const [sampler, row] = slots[name];
      const lookup = new RegExp(`texture2D\\s*\\(\\s*${sampler}\\s*,\\s*(\\w+)\\s*\\)`, "g");
      const chunk = ShaderChunk[name].replace(lookup, `stochasticMap(${sampler}, $1, ${row}.0)`);
      source = source.replace(`#include <${name}>`, chunk);
    }
    program.fragmentShader = source;
  };
}
