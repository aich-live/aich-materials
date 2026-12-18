# Periodic unit layouts

Pass a finish and dimensions to `layout`. The result is a recipe. Dimensions are in mm.
Let L and W be the face length and width plus one joint each. The table gives the full
repeat including per-unit variation. Divide both dimensions by 1000 to obtain `metres`.

| Pattern | Width | Height | Construction |
|---|---|---|---|
| stack | 4L | 4W | aligned courses |
| stretcher, offset | 4L | 4W | half pitch on alternate rows |
| third-offset | 4L | 6W | advance by L/3 |
| english | 4L | 4W | alternate stretcher and half-length header rows |
| flemish | 6L | 4W | four stretcher/header pairs, alternate shift 3L/4 |
| herringbone-90 | 2L | 2L | horizontal and vertical runs in diagonal bands |
| herringbone-45 | 2√2 L | 2√2 L | rotated bands with integer diagonal translations |
| basket-weave | 2L | 2L | alternate orientation of square bundles |
| chevron | 4L/√2 | 4√2 W | mirrored 45 degree runs, vertical end cuts |
| hexagon, penny-round | 4L | 2√3 L | four staggered rows, equal diameters |
| random-length | 4L | 4W | row phase and periodic cut jitter of up to 0.24L |

Herringbone and basket weave require L/W to be an integer of at least two.
A header occupies L/2 including its joint. For mosaics specify equal dimensions across flats
or the circle diameter. Chevron length follows the sloping side and width is perpendicular to it.
Random-length uses the nominal mean length. The cuts on opposite boundaries share an index.

The distance to the nearest joint centre controls a 1.5 mm bevel beyond the half joint.
Periodic noise recesses selected edges by up to `chipMm` (default 1). Joint height is
`-depthMm`. Unit IDs determine independent tint, roughness and texture phase. Parquet,
basket weave and chevrons rotate the finish into unit coordinates. Other courses fit the nearest
positive integer count of finish repeats per axis. Choose a resolution that resolves the narrowest joint.

## Catalogue dimensions

Brick dimensions are length × depth × height in millimetres. The visible stretcher uses
length and height. A 10 mm mortar joint gives a header width of (length − 10)/2.
The Thai format is one fired red clay size. The block uses only full faces.

| Region | Unit (mm) | Dimension source |
|---|---|---|
| UK | 215 × 102.5 × 65 | Designing to Brickwork Dimensions (2023), p. 6 |
| EU NF | 240 × 115 × 71 | [Normal format table][nf] |
| US modular | 194 × 92 × 57 | [Technical note 10, p. 4][us] |
| Thai | 140 × 65 × 40 | [Red clay dimensions in cm][thai] |
| Concrete block | 390 × 190 face | [Face dimensions][block] |

[nf]: https://urbanelements.ge/storage/images/products/documentations/MauerwerkNovemvber2021.pdf#page=113
[us]: https://www.gobrick.com/media/file/10-dimensioning-and-estimating-brick-masonry.pdf#page=4
[thai]: https://www.itsubboonsong.com/tis-brick
[block]: https://viblock.co.nz/products/brick/220-standard-3

The following are design dimensions. Pitches include joints, exposures exclude hidden overlaps.

| Surface | Size in mm |
|---|---|
| Formwork | 150 board pitch, 28 diameter tie recesses at 600 centres |
| Precast | 1200 × 600 pitch, 12 joint |
| Stone | 1200 square slab repeat, 600 × 300 cuts, 3 joints |
| Timber | 1200 × 180 mean plank pitch, 400 × 100 herringbone, 600 × 100 chevron, 160 × 20 mosaic |
| Cladding and deck | 140 shiplap pitch, 40 batten at 240 centres, 134 deck with 6 gaps |
| Sheet wood | 1220 × 2440 plywood, 540 strand repeat |
| Roof exposure | 220 × 330 pantile, 165 × 100 plain, 300 × 330 interlocking, 250 × 200 slate |
| Profile pitch | 450 standing seam, 76 corrugated, 200 trapezoidal |
| Tile faces | 150 × 75 subway, 150 square, 95 hexagon, 25 penny, 100 handmade, 397 terrazzo |
| Textile pitch | 5 loop, 4 cut, 7 sisal |
| Openwork | 20 perforation pitch, 20 × 10 diamond repeat |
| Pavers | 200 × 100 pitch, 4 joints or 12 drainage gaps |
| Resilient | 1220 × 180 plank pitch, 600 linoleum repeat, 25 rubber stud pitch |

The optional layout field `jointRGB` specifies linear joint colour. It contributes to
`Sample.joint` by bevel coverage. Without it the joint retains the original face tint gain.
Openwork is an opaque height and shade approximation. It cannot transmit light.
