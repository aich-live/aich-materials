# Calibration

Each catalogue entry declares linear RGB, perceptual roughness, metalness, normal-incidence
specular RGB and a source in `reference`. Values are dimensionless. The targets live separately
from the sampling functions in `src/reference.ts`. See [references](references.md) and [NOTICE](../NOTICE).

- Named dataset records supply linear RGB for stainless steel (satin, brushed, polished),
  copper (hammered), zinc (galvanised), porcelain (both white ceramics), marble, tire (rubber),
  concrete (cast) and brick. Concrete, brick and rubber also use the dataset roughness.
  The remaining records describe ideal smooth surfaces. Their finish roughness is specified
  separately to represent machining, glaze, unpolished ceramic or stone. The palette accounts
  for loss of light in veins and indentations and for brighter mortar.
- DMS denotes table 4 of Full Material Mapping. Wood uses 0.55, cloth and rugs 0.95 and grain
  leather 0.60. Suede uses a higher roughness for nap. Cane uses an intermediate finish between
  wood and unfinished wicker. These are class approximations.
- PBR denotes finish estimates using The PBR Guide, part 2. For these and DMS, colour is a
  specified tint within the dielectric brightness range (30 to 240 sRGB), linearized and rounded
  with allowance for pile, edge coverage and joint area. Roughness is assigned by finish from
  glossy lacquer through matt plaster. These tints and finish estimates are design targets,
  without individual specimen measurements.
- Bare conductors use metalness 1 and base colour as specular RGB. Dielectrics including
  powder coating use metalness 0 and F0 = ((1.5 − 1)/(1.5 + 1))² = 0.04 per channel.

Run `node scripts/calibration.mjs` after building. At seed 0 and 256², average every pixel
including joints. For base code c normalized to [0,1], use c/12.92 through 0.04045 and
((c + 0.055)/1.055)^2.4 otherwise. Average green and blue ORM bytes divided by 255 directly.
Tests allow absolute error 0.03 per linear channel and roughness, including quantization,
clipping and finite sampling. Metalness must match exactly. The table rounds to three places.

| Finish | Linear RGB target | Mean RGB | Roughness target | Mean | Metal target / mean |
|---|---|---|---|---|---|
| weave-linen | 0.56,0.47,0.34 | 0.569,0.477,0.344 | 0.95 | 0.949 | 0 / 0.000 |
| weave-twill | 0.23,0.3,0.39 | 0.223,0.300,0.385 | 0.95 | 0.952 | 0 / 0.000 |
| weave-basket | 0.42,0.29,0.17 | 0.421,0.294,0.169 | 0.95 | 0.949 | 0 / 0.000 |
| weave-boucle | 0.84,0.78,0.65 | 0.845,0.779,0.649 | 0.95 | 0.935 | 0 / 0.000 |
| weave-velvet | 0.12,0.07,0.09 | 0.122,0.067,0.093 | 0.95 | 0.950 | 0 / 0.000 |
| weave-voile | 0.85,0.82,0.77 | 0.855,0.828,0.777 | 0.95 | 0.949 | 0 / 0.000 |
| weave-rug-flat | 0.42,0.18,0.1 | 0.421,0.182,0.103 | 0.95 | 0.949 | 0 / 0.000 |
| weave-rug-cut | 0.49,0.4,0.31 | 0.491,0.402,0.314 | 0.95 | 0.950 | 0 / 0.000 |
| weave-towelling | 0.84,0.81,0.76 | 0.841,0.808,0.759 | 0.95 | 0.934 | 0 / 0.000 |
| wood-oak-plain | 0.5,0.29,0.11 | 0.495,0.283,0.113 | 0.55 | 0.555 | 0 / 0.000 |
| wood-oak-quartered | 0.61,0.41,0.21 | 0.606,0.404,0.211 | 0.55 | 0.553 | 0 / 0.000 |
| wood-walnut | 0.16,0.06,0.03 | 0.158,0.063,0.027 | 0.55 | 0.556 | 0 / 0.000 |
| wood-ash | 0.69,0.52,0.3 | 0.676,0.513,0.300 | 0.55 | 0.555 | 0 / 0.000 |
| wood-pine | 0.74,0.51,0.25 | 0.722,0.504,0.241 | 0.55 | 0.555 | 0 / 0.000 |
| wood-teak | 0.31,0.11,0.04 | 0.309,0.110,0.035 | 0.55 | 0.556 | 0 / 0.000 |
| wood-bamboo-ply | 0.67,0.46,0.19 | 0.655,0.444,0.190 | 0.55 | 0.561 | 0 / 0.000 |
| wood-painted | 0.84,0.81,0.73 | 0.836,0.804,0.728 | 0.55 | 0.556 | 0 / 0.000 |
| wood-end-grain | 0.47,0.25,0.11 | 0.458,0.241,0.112 | 0.55 | 0.556 | 0 / 0.000 |
| leather-full-grain | 0.3,0.1,0.04 | 0.300,0.098,0.036 | 0.6 | 0.601 | 0 / 0.000 |
| leather-pebbled | 0.12,0.05,0.03 | 0.115,0.053,0.033 | 0.6 | 0.601 | 0 / 0.000 |
| leather-suede | 0.46,0.26,0.14 | 0.455,0.262,0.138 | 0.87 | 0.866 | 0 / 0.000 |
| cane-rattan | 0.63,0.37,0.14 | 0.639,0.371,0.135 | 0.59 | 0.587 | 0 / 0.000 |
| cane-wicker | 0.41,0.18,0.06 | 0.407,0.177,0.059 | 0.61 | 0.612 | 0 / 0.000 |
| cane-sisal | 0.44,0.33,0.16 | 0.443,0.328,0.161 | 0.61 | 0.612 | 0 / 0.000 |
| metal-satin | 0.669,0.639,0.598 | 0.673,0.638,0.597 | 0.42 | 0.420 | 1 / 1.000 |
| metal-brushed | 0.669,0.639,0.598 | 0.672,0.637,0.597 | 0.42 | 0.420 | 1 / 1.000 |
| metal-polished | 0.669,0.639,0.598 | 0.672,0.638,0.597 | 0.1 | 0.100 | 1 / 1.000 |
| metal-hammered | 0.932,0.623,0.522 | 0.940,0.630,0.528 | 0.46 | 0.463 | 1 / 1.000 |
| metal-powder-coat | 0.04,0.05,0.07 | 0.041,0.053,0.067 | 0.42 | 0.420 | 0 / 0.000 |
| metal-galvanised | 0.808,0.844,0.865 | 0.803,0.842,0.858 | 0.42 | 0.425 | 1 / 1.000 |
| coating-matt-paint | 0.76,0.73,0.65 | 0.761,0.731,0.652 | 0.64 | 0.640 | 0 / 0.000 |
| coating-satin-lacquer | 0.19,0.26,0.32 | 0.188,0.262,0.318 | 0.32 | 0.321 | 0 / 0.000 |
| coating-high-gloss | 0.29,0.04,0.02 | 0.292,0.041,0.022 | 0.09 | 0.090 | 0 / 0.000 |
| coating-plastic-fine | 0.71,0.72,0.68 | 0.711,0.718,0.682 | 0.64 | 0.639 | 0 / 0.000 |
| coating-plastic-textured | 0.1,0.1,0.1 | 0.097,0.097,0.097 | 0.64 | 0.640 | 0 / 0.000 |
| coating-rubber | 0.023,0.023,0.023 | 0.023,0.023,0.023 | 0.7 | 0.696 | 0 / 0.000 |
| ceramic-glaze | 0.745,0.745,0.723 | 0.739,0.739,0.717 | 0.14 | 0.141 | 0 / 0.000 |
| ceramic-matt-porcelain | 0.745,0.745,0.723 | 0.743,0.743,0.721 | 0.65 | 0.653 | 0 / 0.000 |
| ceramic-terracotta | 0.45,0.12,0.06 | 0.452,0.125,0.061 | 0.65 | 0.660 | 0 / 0.000 |
| stone-quartz | 0.67,0.64,0.6 | 0.672,0.644,0.597 | 0.52 | 0.520 | 0 / 0.000 |
| stone-marble | 0.83,0.791,0.753 | 0.828,0.789,0.751 | 0.26 | 0.257 | 0 / 0.000 |
| stone-granite | 0.18,0.17,0.16 | 0.184,0.171,0.159 | 0.52 | 0.520 | 0 / 0.000 |
| stone-travertine | 0.64,0.5,0.36 | 0.632,0.493,0.354 | 0.52 | 0.523 | 0 / 0.000 |
| stone-slate | 0.09,0.1,0.1 | 0.089,0.098,0.100 | 0.52 | 0.519 | 0 / 0.000 |
| terrazzo-fine | 0.64,0.6,0.53 | 0.644,0.605,0.528 | 0.33 | 0.327 | 0 / 0.000 |
| terrazzo-coarse | 0.49,0.44,0.38 | 0.484,0.438,0.375 | 0.33 | 0.326 | 0 / 0.000 |
| plaster-skim | 0.73,0.69,0.6 | 0.728,0.685,0.596 | 0.85 | 0.850 | 0 / 0.000 |
| mineral-cast | 0.51,0.51,0.51 | 0.506,0.506,0.506 | 0.5 | 0.503 | 0 / 0.000 |
| mineral-stretcher | 0.262,0.095,0.061 | 0.260,0.094,0.061 | 0.9 | 0.897 | 0 / 0.000 |
| mineral-floor | 0.51,0.47,0.4 | 0.503,0.462,0.392 | 0.7 | 0.708 | 0 / 0.000 |
| paver-unit-grey | 0.31,0.31,0.29 | 0.304,0.304,0.287 | 0.76 | 0.753 | 0 / 0.000 |
| paver-permeable-gravel | 0.25,0.24,0.22 | 0.243,0.236,0.215 | 0.76 | 0.775 | 0 / 0.000 |
