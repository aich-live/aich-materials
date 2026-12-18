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

## Architectural finishes

The additional records use the same CC0 anchors. Fair-faced concrete and the grey mixes use
Concrete RGB with finish-specific roughness. The red clay face approximates Brick before mortar.
White glaze starts from Porcelain, silver-veined stone from Marble, bright metal-zinc from Zinc,
openwork from Stainless Steel and studded rubber from Tire. Oxide layers are dielectric.
The three zinc roof profiles represent a matt blue-grey patina with estimated linear RGB
(0.22, 0.29, 0.35) and roughness 0.63. Bright zinc retains the dataset conductor reflectance.
Dark and light tile suffixes describe the glaze and grout together.
The reference field identifies the parent record even when the composite differs.

Whole-surface estimates for joints, openwork and tinted finishes use rounded means from a
seed-zero render of the chosen palette and relief. These estimates track the resulting mix
and serve as regression targets. They are not independent measurements of physical samples.
DMS covers timber and textiles. PBR covers other class estimates including coloured glazes,
weathered surfaces, printed floors, rock types and outdoor ground cover.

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
| stone-marble | 0.83,0.791,0.753 | 0.808,0.770,0.734 | 0.26 | 0.263 | 0 / 0.000 |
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
| concrete-fair-faced | 0.51,0.51,0.51 | 0.506,0.506,0.506 | 0.49 | 0.495 | 0 / 0.000 |
| concrete-board-formed | 0.51,0.51,0.51 | 0.504,0.504,0.504 | 0.49 | 0.495 | 0 / 0.000 |
| concrete-exposed | 0.51,0.51,0.51 | 0.507,0.507,0.507 | 0.74 | 0.736 | 0 / 0.000 |
| concrete-polished | 0.51,0.51,0.51 | 0.507,0.507,0.507 | 0.2 | 0.196 | 0 / 0.000 |
| concrete-precast | 0.51,0.51,0.51 | 0.506,0.506,0.506 | 0.49 | 0.486 | 0 / 0.000 |
| brick-uk-natural | 0.26,0.12,0.09 | 0.257,0.122,0.094 | 0.87 | 0.873 | 0 / 0.000 |
| brick-uk-wire | 0.22,0.09,0.06 | 0.216,0.087,0.061 | 0.88 | 0.882 | 0 / 0.000 |
| brick-uk-glazed | 0.14,0.26,0.25 | 0.144,0.257,0.254 | 0.29 | 0.289 | 0 / 0.000 |
| brick-nf-natural | 0.26,0.12,0.09 | 0.258,0.119,0.091 | 0.87 | 0.873 | 0 / 0.000 |
| brick-nf-wire | 0.22,0.09,0.06 | 0.220,0.088,0.061 | 0.88 | 0.883 | 0 / 0.000 |
| brick-nf-glazed | 0.14,0.25,0.25 | 0.138,0.252,0.250 | 0.28 | 0.280 | 0 / 0.000 |
| brick-us-natural | 0.26,0.12,0.1 | 0.256,0.124,0.098 | 0.87 | 0.872 | 0 / 0.000 |
| brick-us-wire | 0.21,0.09,0.06 | 0.211,0.086,0.061 | 0.88 | 0.881 | 0 / 0.000 |
| brick-us-glazed | 0.16,0.27,0.26 | 0.156,0.265,0.263 | 0.31 | 0.306 | 0 / 0.000 |
| brick-thai-natural | 0.25,0.13,0.11 | 0.252,0.133,0.108 | 0.87 | 0.870 | 0 / 0.000 |
| brick-thai-wire | 0.2,0.08,0.06 | 0.197,0.084,0.061 | 0.88 | 0.878 | 0 / 0.000 |
| brick-thai-glazed | 0.2,0.29,0.29 | 0.196,0.294,0.292 | 0.36 | 0.362 | 0 / 0.000 |
| brick-block-natural | 0.47,0.47,0.47 | 0.470,0.470,0.470 | 0.75 | 0.749 | 0 / 0.000 |
| brick-block-wire | 0.46,0.46,0.46 | 0.457,0.457,0.457 | 0.75 | 0.749 | 0 / 0.000 |
| brick-block-glazed | 0.5,0.5,0.5 | 0.499,0.499,0.499 | 0.19 | 0.192 | 0 / 0.000 |
| stone-silver-vein | 0.83,0.791,0.753 | 0.820,0.782,0.744 | 0.23 | 0.234 | 0 / 0.000 |
| stone-silver-vein-cut | 0.83,0.791,0.753 | 0.829,0.791,0.753 | 0.22 | 0.221 | 0 / 0.000 |
| stone-gold-vein | 0.78,0.72,0.61 | 0.781,0.717,0.599 | 0.24 | 0.235 | 0 / 0.000 |
| stone-gold-vein-cut | 0.8,0.74,0.63 | 0.796,0.737,0.621 | 0.22 | 0.221 | 0 / 0.000 |
| stone-white-on-black | 0.04,0.04,0.04 | 0.049,0.047,0.051 | 0.23 | 0.236 | 0 / 0.000 |
| stone-white-on-black-cut | 0.04,0.04,0.04 | 0.055,0.052,0.057 | 0.22 | 0.222 | 0 / 0.000 |
| stone-granite-mixed | 0.32,0.31,0.3 | 0.319,0.314,0.301 | 0.29 | 0.290 | 0 / 0.000 |
| stone-granite-mixed-cut | 0.33,0.32,0.31 | 0.326,0.322,0.308 | 0.28 | 0.276 | 0 / 0.000 |
| stone-granite-black | 0.04,0.04,0.04 | 0.038,0.040,0.042 | 0.29 | 0.290 | 0 / 0.000 |
| stone-granite-black-cut | 0.04,0.04,0.04 | 0.041,0.042,0.045 | 0.28 | 0.276 | 0 / 0.000 |
| stone-travertine-filled | 0.62,0.47,0.31 | 0.618,0.475,0.306 | 0.36 | 0.361 | 0 / 0.000 |
| stone-travertine-filled-cut | 0.63,0.48,0.31 | 0.630,0.484,0.313 | 0.34 | 0.345 | 0 / 0.000 |
| stone-travertine-open | 0.6,0.46,0.3 | 0.598,0.460,0.297 | 0.64 | 0.639 | 0 / 0.000 |
| stone-travertine-open-cut | 0.61,0.47,0.3 | 0.607,0.466,0.302 | 0.62 | 0.622 | 0 / 0.000 |
| stone-riven | 0.08,0.09,0.11 | 0.076,0.088,0.106 | 0.62 | 0.620 | 0 / 0.000 |
| stone-riven-cut | 0.08,0.09,0.11 | 0.079,0.091,0.109 | 0.6 | 0.602 | 0 / 0.000 |
| stone-sandstone | 0.61,0.37,0.19 | 0.611,0.372,0.188 | 0.75 | 0.749 | 0 / 0.000 |
| stone-sandstone-cut | 0.62,0.38,0.19 | 0.621,0.379,0.193 | 0.73 | 0.731 | 0 / 0.000 |
| stone-limestone | 0.61,0.56,0.46 | 0.611,0.565,0.463 | 0.56 | 0.561 | 0 / 0.000 |
| stone-limestone-cut | 0.62,0.58,0.47 | 0.624,0.577,0.473 | 0.54 | 0.543 | 0 / 0.000 |
| timber-oak-plain-plank | 0.5,0.29,0.12 | 0.499,0.286,0.115 | 0.54 | 0.543 | 0 / 0.000 |
| timber-oak-plain-herringbone | 0.48,0.28,0.11 | 0.480,0.276,0.111 | 0.56 | 0.559 | 0 / 0.000 |
| timber-oak-plain-chevron | 0.49,0.28,0.11 | 0.493,0.283,0.114 | 0.55 | 0.545 | 0 / 0.000 |
| timber-oak-plain-mosaic | 0.44,0.26,0.11 | 0.441,0.260,0.114 | 0.59 | 0.591 | 0 / 0.000 |
| timber-walnut-plank | 0.16,0.07,0.03 | 0.160,0.065,0.029 | 0.54 | 0.544 | 0 / 0.000 |
| timber-walnut-herringbone | 0.15,0.06,0.03 | 0.155,0.064,0.028 | 0.56 | 0.559 | 0 / 0.000 |
| timber-walnut-chevron | 0.16,0.07,0.03 | 0.159,0.065,0.029 | 0.55 | 0.545 | 0 / 0.000 |
| timber-walnut-mosaic | 0.15,0.07,0.04 | 0.153,0.072,0.041 | 0.59 | 0.591 | 0 / 0.000 |
| timber-ash-plank | 0.68,0.52,0.3 | 0.680,0.517,0.303 | 0.54 | 0.542 | 0 / 0.000 |
| timber-ash-herringbone | 0.66,0.5,0.29 | 0.657,0.499,0.293 | 0.56 | 0.557 | 0 / 0.000 |
| timber-ash-chevron | 0.67,0.51,0.3 | 0.673,0.511,0.300 | 0.54 | 0.544 | 0 / 0.000 |
| timber-ash-mosaic | 0.59,0.46,0.27 | 0.594,0.455,0.274 | 0.59 | 0.591 | 0 / 0.000 |
| timber-shiplap | 0.72,0.5,0.24 | 0.721,0.503,0.241 | 0.59 | 0.588 | 0 / 0.000 |
| timber-board-batten | 0.32,0.11,0.04 | 0.317,0.113,0.036 | 0.59 | 0.588 | 0 / 0.000 |
| timber-decking | 0.3,0.11,0.04 | 0.301,0.108,0.035 | 0.55 | 0.552 | 0 / 0.000 |
| timber-plywood | 0.69,0.47,0.22 | 0.688,0.465,0.220 | 0.55 | 0.549 | 0 / 0.000 |
| timber-osb | 0.62,0.39,0.18 | 0.619,0.391,0.184 | 0.64 | 0.639 | 0 / 0.000 |
| roof-pantile | 0.41,0.09,0.04 | 0.414,0.094,0.042 | 0.67 | 0.670 | 0 / 0.000 |
| roof-plain | 0.29,0.07,0.04 | 0.281,0.068,0.035 | 0.67 | 0.670 | 0 / 0.000 |
| roof-interlocking | 0.25,0.23,0.22 | 0.248,0.229,0.218 | 0.67 | 0.670 | 0 / 0.000 |
| roof-slate | 0.08,0.09,0.12 | 0.080,0.093,0.117 | 0.67 | 0.670 | 0 / 0.000 |
| roof-standing-coated | 0.08,0.1,0.13 | 0.080,0.105,0.130 | 0.49 | 0.490 | 0 / 0.000 |
| roof-corrugated-coated | 0.08,0.1,0.13 | 0.080,0.105,0.130 | 0.49 | 0.490 | 0 / 0.000 |
| roof-trapezoidal-coated | 0.08,0.1,0.13 | 0.080,0.105,0.130 | 0.49 | 0.490 | 0 / 0.000 |
| roof-standing-zinc | 0.22,0.29,0.35 | 0.223,0.287,0.346 | 0.63 | 0.631 | 0 / 0.000 |
| roof-corrugated-zinc | 0.22,0.29,0.35 | 0.223,0.287,0.346 | 0.63 | 0.631 | 0 / 0.000 |
| roof-trapezoidal-zinc | 0.22,0.29,0.35 | 0.223,0.287,0.346 | 0.63 | 0.631 | 0 / 0.000 |
| tile-subway-dark | 0.05,0.06,0.08 | 0.038,0.057,0.080 | 0.18 | 0.182 | 0 / 0.000 |
| tile-stack-dark | 0.05,0.06,0.08 | 0.038,0.057,0.081 | 0.18 | 0.183 | 0 / 0.000 |
| tile-square-dark | 0.05,0.06,0.08 | 0.039,0.058,0.082 | 0.17 | 0.165 | 0 / 0.000 |
| tile-hexagon-dark | 0.05,0.06,0.08 | 0.038,0.057,0.080 | 0.19 | 0.186 | 0 / 0.000 |
| tile-penny-dark | 0.03,0.04,0.06 | 0.031,0.044,0.060 | 0.39 | 0.386 | 0 / 0.000 |
| tile-handmade-dark | 0.02,0.09,0.07 | 0.015,0.082,0.067 | 0.18 | 0.185 | 0 / 0.000 |
| tile-subway-light | 0.75,0.75,0.73 | 0.752,0.752,0.731 | 0.18 | 0.182 | 0 / 0.000 |
| tile-stack-light | 0.75,0.75,0.73 | 0.752,0.752,0.731 | 0.18 | 0.183 | 0 / 0.000 |
| tile-square-light | 0.76,0.76,0.73 | 0.756,0.756,0.734 | 0.17 | 0.165 | 0 / 0.000 |
| tile-hexagon-light | 0.75,0.75,0.73 | 0.752,0.752,0.731 | 0.19 | 0.186 | 0 / 0.000 |
| tile-penny-light | 0.71,0.71,0.69 | 0.706,0.706,0.691 | 0.39 | 0.386 | 0 / 0.000 |
| tile-handmade-light | 0.22,0.51,0.42 | 0.222,0.523,0.439 | 0.18 | 0.185 | 0 / 0.000 |
| tile-terrazzo-fine | 0.66,0.62,0.54 | 0.659,0.620,0.542 | 0.31 | 0.307 | 0 / 0.000 |
| tile-terrazzo-coarse | 0.5,0.45,0.39 | 0.498,0.451,0.386 | 0.3 | 0.305 | 0 / 0.000 |
| textile-linen | 0.38,0.32,0.25 | 0.384,0.321,0.252 | 0.95 | 0.949 | 0 / 0.000 |
| textile-boucle | 0.55,0.43,0.33 | 0.546,0.435,0.329 | 0.94 | 0.935 | 0 / 0.000 |
| textile-velvet | 0.04,0.08,0.13 | 0.040,0.078,0.130 | 0.95 | 0.950 | 0 / 0.000 |
| textile-loop | 0.29,0.23,0.17 | 0.295,0.225,0.175 | 0.95 | 0.949 | 0 / 0.000 |
| textile-cut | 0.22,0.17,0.14 | 0.219,0.168,0.144 | 0.95 | 0.949 | 0 / 0.000 |
| textile-sisal | 0.5,0.31,0.13 | 0.497,0.314,0.133 | 0.95 | 0.949 | 0 / 0.000 |
| metal-perforated | 0.46,0.45,0.42 | 0.464,0.445,0.416 | 0.42 | 0.420 | 1 / 1.000 |
| metal-expanded | 0.16,0.15,0.14 | 0.155,0.148,0.139 | 0.42 | 0.420 | 1 / 1.000 |
| metal-verdigris | 0.08,0.35,0.28 | 0.084,0.347,0.283 | 0.74 | 0.744 | 0 / 0.000 |
| metal-weathering | 0.31,0.09,0.04 | 0.311,0.088,0.036 | 0.74 | 0.745 | 0 / 0.000 |
| metal-zinc | 0.808,0.844,0.865 | 0.805,0.837,0.862 | 0.42 | 0.419 | 1 / 1.000 |
| outdoor-gravel | 0.31,0.27,0.2 | 0.309,0.266,0.205 | 0.82 | 0.820 | 0 / 0.000 |
| outdoor-asphalt | 0.06,0.06,0.06 | 0.058,0.058,0.058 | 0.85 | 0.851 | 0 / 0.000 |
| outdoor-grass | 0.12,0.22,0.06 | 0.124,0.218,0.059 | 0.92 | 0.922 | 0 / 0.000 |
| outdoor-soil | 0.17,0.08,0.04 | 0.174,0.082,0.044 | 0.9 | 0.902 | 0 / 0.000 |
| outdoor-stack | 0.34,0.34,0.31 | 0.339,0.335,0.308 | 0.75 | 0.748 | 0 / 0.000 |
| outdoor-stretcher | 0.34,0.34,0.31 | 0.339,0.335,0.309 | 0.75 | 0.748 | 0 / 0.000 |
| outdoor-herringbone-45 | 0.34,0.33,0.3 | 0.335,0.331,0.305 | 0.74 | 0.740 | 0 / 0.000 |
| outdoor-herringbone-90 | 0.34,0.33,0.3 | 0.335,0.331,0.305 | 0.74 | 0.740 | 0 / 0.000 |
| outdoor-basket-weave | 0.34,0.33,0.31 | 0.338,0.333,0.307 | 0.75 | 0.751 | 0 / 0.000 |
| outdoor-permeable | 0.3,0.3,0.28 | 0.302,0.298,0.275 | 0.76 | 0.760 | 0 / 0.000 |
| plaster-lime | 0.79,0.74,0.61 | 0.794,0.741,0.606 | 0.84 | 0.839 | 0 / 0.000 |
| plaster-tadelakt | 0.56,0.32,0.18 | 0.561,0.320,0.179 | 0.34 | 0.337 | 0 / 0.000 |
| plaster-roughcast | 0.61,0.53,0.41 | 0.606,0.528,0.406 | 0.88 | 0.878 | 0 / 0.000 |
| plaster-sand-float | 0.71,0.56,0.39 | 0.708,0.565,0.392 | 0.81 | 0.812 | 0 / 0.000 |
| plaster-venetian | 0.81,0.69,0.56 | 0.814,0.686,0.557 | 0.21 | 0.211 | 0 / 0.000 |
| resilient-vinyl-oak-plain | 0.5,0.29,0.12 | 0.502,0.287,0.115 | 0.45 | 0.446 | 0 / 0.000 |
| resilient-laminate-oak-plain | 0.5,0.29,0.12 | 0.502,0.287,0.115 | 0.32 | 0.317 | 0 / 0.000 |
| resilient-vinyl-walnut | 0.16,0.07,0.03 | 0.161,0.065,0.028 | 0.45 | 0.446 | 0 / 0.000 |
| resilient-laminate-walnut | 0.16,0.07,0.03 | 0.161,0.065,0.028 | 0.32 | 0.317 | 0 / 0.000 |
| resilient-linoleum | 0.33,0.43,0.32 | 0.328,0.430,0.319 | 0.47 | 0.471 | 0 / 0.000 |
| resilient-rubber | 0.023,0.023,0.023 | 0.023,0.023,0.023 | 0.7 | 0.702 | 0 / 0.000 |
