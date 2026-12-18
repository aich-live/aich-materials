// Linear targets by finish. Source keys and adaptations are defined in docs/calibration.md.
// Metallic base RGB is normal-incidence reflectance.
import type { Recipe } from "./surface.js";

type Target = [number, number, number, number, string];
const targets: Record<string, Target> = {
  "weave-linen": [0.56, 0.47, 0.34, 0.95, "DMS"],
  "weave-twill": [0.23, 0.3, 0.39, 0.95, "DMS"],
  "weave-basket": [0.42, 0.29, 0.17, 0.95, "DMS"],
  "weave-boucle": [0.84, 0.78, 0.65, 0.95, "DMS"],
  "weave-velvet": [0.12, 0.07, 0.09, 0.95, "DMS"],
  "weave-voile": [0.85, 0.82, 0.77, 0.95, "DMS"],
  "weave-rug-flat": [0.42, 0.18, 0.1, 0.95, "DMS"],
  "weave-rug-cut": [0.49, 0.4, 0.31, 0.95, "DMS"],
  "weave-towelling": [0.84, 0.81, 0.76, 0.95, "DMS"],
  "wood-oak-plain": [0.5, 0.29, 0.11, 0.55, "DMS"],
  "wood-oak-quartered": [0.61, 0.41, 0.21, 0.55, "DMS"],
  "wood-walnut": [0.16, 0.06, 0.03, 0.55, "DMS"],
  "wood-ash": [0.69, 0.52, 0.3, 0.55, "DMS"],
  "wood-pine": [0.74, 0.51, 0.25, 0.55, "DMS"],
  "wood-teak": [0.31, 0.11, 0.04, 0.55, "DMS"],
  "wood-bamboo-ply": [0.67, 0.46, 0.19, 0.55, "DMS"],
  "wood-painted": [0.84, 0.81, 0.73, 0.55, "DMS"],
  "wood-end-grain": [0.47, 0.25, 0.11, 0.55, "DMS"],
  "leather-full-grain": [0.3, 0.1, 0.04, 0.6, "DMS"],
  "leather-pebbled": [0.12, 0.05, 0.03, 0.6, "DMS"],
  "leather-suede": [0.46, 0.26, 0.14, 0.87, "DMS"],
  "cane-rattan": [0.63, 0.37, 0.14, 0.59, "DMS"],
  "cane-wicker": [0.41, 0.18, 0.06, 0.61, "DMS"],
  "cane-sisal": [0.44, 0.33, 0.16, 0.61, "DMS"],
  "metal-satin": [0.669, 0.639, 0.598, 0.42, "Stainless Steel"],
  "metal-brushed": [0.669, 0.639, 0.598, 0.42, "Stainless Steel"],
  "metal-polished": [0.669, 0.639, 0.598, 0.1, "Stainless Steel"],
  "metal-hammered": [0.932, 0.623, 0.522, 0.46, "Copper"],
  "metal-powder-coat": [0.04, 0.05, 0.07, 0.42, "PBR"],
  "metal-galvanised": [0.808, 0.844, 0.865, 0.42, "Zinc"],
  "coating-matt-paint": [0.76, 0.73, 0.65, 0.64, "PBR"],
  "coating-satin-lacquer": [0.19, 0.26, 0.32, 0.32, "PBR"],
  "coating-high-gloss": [0.29, 0.04, 0.02, 0.09, "PBR"],
  "coating-plastic-fine": [0.71, 0.72, 0.68, 0.64, "PBR"],
  "coating-plastic-textured": [0.1, 0.1, 0.1, 0.64, "PBR"],
  "coating-rubber": [0.023, 0.023, 0.023, 0.7, "Tire"],
  "ceramic-glaze": [0.745, 0.745, 0.723, 0.14, "Porcelain"],
  "ceramic-matt-porcelain": [0.745, 0.745, 0.723, 0.65, "Porcelain"],
  "ceramic-terracotta": [0.45, 0.12, 0.06, 0.65, "PBR"],
  "stone-quartz": [0.67, 0.64, 0.6, 0.52, "PBR"],
  "stone-marble": [0.83, 0.791, 0.753, 0.26, "Marble"],
  "stone-granite": [0.18, 0.17, 0.16, 0.52, "PBR"],
  "stone-travertine": [0.64, 0.5, 0.36, 0.52, "PBR"],
  "stone-slate": [0.09, 0.1, 0.1, 0.52, "PBR"],
  "terrazzo-fine": [0.64, 0.6, 0.53, 0.33, "PBR"],
  "terrazzo-coarse": [0.49, 0.44, 0.38, 0.33, "PBR"],
  "plaster-skim": [0.73, 0.69, 0.6, 0.85, "PBR"],
  "mineral-cast": [0.51, 0.51, 0.51, 0.5, "Concrete"],
  "mineral-stretcher": [0.262, 0.095, 0.061, 0.9, "Brick"],
  "mineral-floor": [0.51, 0.47, 0.4, 0.7, "PBR"],
  "paver-unit-grey": [0.31, 0.31, 0.29, 0.76, "PBR"],
  "paver-permeable-gravel": [0.25, 0.24, 0.22, 0.76, "PBR"],
};

export function calibrated(recipe: Recipe, seed: number) {
  const [r, g, b, roughness, source] = targets[recipe.key]!;
  const metalness = Number(recipe.key.startsWith("metal-") && recipe.key !== "metal-powder-coat");
  const albedo = [r, g, b] as const;
  const specular = metalness ? albedo : [0.04, 0.04, 0.04] as const;
  return { ...recipe, seed, reference: { albedo, roughness, metalness, specular, source } };
}
