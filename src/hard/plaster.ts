// Plaster relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

export const plaster = (salt: number): Recipe => ({
  key: "plaster-skim", metres: [0.512, 0.512], colour: "#ded8cb",
  sample(u, v) {
    v -= Math.floor(v);
    const sweep = noise(u, v, 6, 7, 901 ^ salt);
    const stroke = noise(u, v + 0.04 * sweep, 11, 38, 902 ^ salt);
    const sand = noise(u, v, 512, 512, 903 ^ salt);
    const pits = Math.max(0, noise(u, v, 240, 240, 904 ^ salt) - 0.61);
    const grain = sand - 5 * pits;
    return { height: 0.22 * sweep + 0.13 * stroke + 0.066 * grain,
      gain: 1 + 0.025 * stroke + 0.04 * grain, roughness: 0.85 + 0.035 * grain - 0.04 * stroke,
        metalness: 0 };
  },
});
