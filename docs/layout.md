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
