# Technique references

- Linear material constants and conductor reflectance come from the
  [public material dataset](https://api.physicallybased.info/materials) (CC0 1.0, see NOTICE).
  The [calibration table](calibration.md) distinguishes finish choices and dataset values.
- The PBR Guide, part 2, figure 23 gives the dielectric base colour range.
  [Full Material Mapping, appendix A, table 4][mapping] lists approximate class roughness.
- IEC 61966-2-1 defines the sRGB transfer function. The encoder searches linear half-code thresholds.
- [High-Performance By-Example Noise using a Histogram-Preserving Blending Operator][hpg] (HPG 2018)
  describes lattice blending
  and variance preservation. Procedural Stochastic Textures by Tiling and Blending (GPU Zen 2,
  2019) describes channel-wise histogram transforms. Here the forward transform uses discrete midranks
  and a truncated Gaussian. The inverse uses a 256-entry quantile table per channel. All maps share
  the same triangle, offsets and explicit texture gradients. RGB is decoded after the inverse transform.
  This approximates marginal histograms. Quantization, correlated samples and mip filtering can change
  the distribution. There is no principal-axis rotation or per-mip inverse table.
- Periodic value noise, nearest-site chips, analytic unit layouts, wrapped height differences,
  cavity approximation, preview lighting and glyphs are local constructions.
  The [layout dimensions](layout.md) specify the repeating cells.
- ISO/IEC 15948 defines grayscale16 and RGBA8 scanlines. RFC 1950 and RFC 1951 specify the
  compressed stream and fixed codes.

[mapping]: https://repository.tudelft.nl/file/File_df955546-0d3c-49ef-b0cb-2d68ec12b521#page=18
[hpg]: https://doi.org/10.1145/3233304
