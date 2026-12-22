# Two levels beside Terrace Lagoon

Reviewed 22 December 2026. From Front Street, take the ramp immediately beside the [wooden garden gate](path-gates.md) to the Rondavel approach. The gate itself leads to the lower garden walk and red bridge. The restrooms have a separate approach about ten metres south along Front Street.

## What the sources show

- [Sunshower Kimono, published 20 February 2024, 00:33–00:44](https://www.youtube.com/watch?v=bistTo8FgjQ&t=33s) shows the raised span on the right of the garden lane. The side view at 00:41 shows the gap underneath, upright supports and planted strip.
- [Butterfly Kisses San Diego, published 21 June 2025, 00:04–00:10](https://www.youtube.com/watch?v=tOddQtmqBzs&t=4s) shows horizontal metal rails and a light-coloured walking surface. The short flight visible near 00:10 faces the garden bend. Its position relative to the upper landing and the lower restrooms remains uncertain.
- OpenStreetMap contributors map [footway 1481425056](https://www.openstreetmap.org/way/1481425056) and [footway 1481425054](https://www.openstreetmap.org/way/1481425054) to different edges of [pedestrian area 1481425055](https://www.openstreetmap.org/way/1481425055). Both footways are version 1 dated 21 February 2026. The [customer restrooms](https://www.openstreetmap.org/node/2656954570) are on the southern approach. A shared area in plan leaves the vertical connection unresolved.

## Survey fit

The [November 2024 USGS survey](public-paths.md#survey-details) includes these approaches in tiles 11SMS485621 and 11SMS486621. Coordinates below are local metres east and south. Elevations are metres NAVD88. The same returns guided the fit, and the horizontal registration can differ by roughly two metres.

**Rondavel, path 153.** The former terrain comparison used 18 pairs and had a 90th-percentile absolute difference of 0.53 m. The [current survey](path-views/survey.html#153) leaves the deck level unassigned. Fourteen terrain hits may include the ground under the ramp. The automatic comparison has zero matched deck pairs.

A narrower cross section helps interpret the footage. From (133.59, 206.69) toward (145.81, 204.29), sample one-metre intervals in the first 0.50 m to the right of the line. Of the returns between 87.1 and 90 m, these are the median heights in selected intervals.

| Distance from ramp foot | Returns | Height |
| --- | ---: | ---: |
| 2–3 m | 3 | 88.23 m |
| 6–7 m | 4 | 88.62 m |
| 8–9 m | 2 | 88.89 m |
| 11–12 m | 1 | 89.19 m |
| 12–13 m | 2 | 89.28 m |
| 14–15 m | 5 | 89.38 m |

Sparse points, planting and gaps in the canopy leave uncertainty about the grade. The [model](../../wild-walk/path-rondavel.js) keeps both endpoints, straightens two intermediate bends and rises from 87.82 m on Front Street through 87.96, 88.68 and 89.20 m to a turning bay at 89.33 m. The 2.46 m width, exact profile, supports, rail details and extent of the bay are estimates.

**Restrooms, path 152.** In the strip from z = 215.9 to 217.4 m, between x = 136 and 137 m, ten returns in the lower band (86.5–88 m) have median elevation 86.72 m. Seven in the upper band (89.25–89.5 m) have median elevation 89.38 m. In the next metre east the medians are 86.74 and 89.37 m. A single interpolated bank previously carried visitors toward the upper surface. The approach now descends from 87.72 m to 86.87 m. Across 19 paired samples the [90th percentile](path-views/survey.html#152) fell from 0.77 m to 0.15 m. The covered threshold, retaining wall and privacy screen are estimated. The room interiors and a direct connection across the court are outside this reconstruction.

## Repeating the check

Run `node tests/zoo-path-rondavel.cjs`. It probes the centre and both shoulders of 41, 152 and 153 at 1,377 positions, tests both ramp rails and 24 directions around the upper bay, and casts three rays for hidden obstructions across the entrance. The walking controller covers 345.9 m in both directions at normal and brisk speeds, including the turn on the upper bay and the return via Front Street.

For the Chrome views at 1.65 m eye height, look east from (129.35, 206.62) toward (144.83, 204.48) for the two entrances, southeast from (135.21, 202.98) toward (140.28, 205.37) for the supports, west from the upper endpoint toward (133.59, 206.69) for the return and east from (129.76, 216.52) toward (136.02, 216.50) for the lower approach.

On 22 December 2026 a local Chrome run started at the Front Street junction. Keyboard movement and camera turns reached (147.47, 207.68) on the upper bay at 89.32 m. Walking back down to Front Street and south to path 152 reached (135.83, 216.50) at 86.90 m. The same run covered both levels without a map jump.
