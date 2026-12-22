# Terrace Lagoon garden gates

Reviewed 22 December 2026. The zoo describes a [secluded garden with bamboo and an understated entrance](https://zoo.sandiegozoo.org/animals/terrace-lagoon). The similarly named Lagoon Terrace dining counter has its own entrance farther south. Both wooden gates here serve the garden loop from Front Street.

## Route and visual evidence

- OpenStreetMap's [north walk](https://www.openstreetmap.org/way/253240167), [bridge](https://www.openstreetmap.org/way/666404427) and [south walk](https://www.openstreetmap.org/way/666404428) are game paths 24, 40 and 41. The 27 January 2019 geometry has no surveyed gate positions. The [parallel path](https://www.openstreetmap.org/way/1481425056) to the south is separate.
- [Sunshower Kimono, uploaded 20 February 2024, 00:28–00:37](https://www.youtube.com/watch?v=bistTo8FgjQ&t=28s) shows the south gate from Front Street. At 00:30 a dark shingled roof spans two timber posts, with pale leaves held open toward the pond. A small plaque sits on a stone to the left, beside a low wall and bamboo. Only its place name is reproduced. The finer inscription is uncertain.
- [The same walk at 01:54–01:59](https://www.youtube.com/watch?v=bistTo8FgjQ&t=114s) shows the north gate from the garden. The bend in the path, two roof slopes and open passage are visible. The camera pans back toward the water at 02:00. The north doorway details use the south gate as a reference. No text is legible on the garden side.
- [Butterfly Kisses San Diego, uploaded 21 June 2025, 00:01–00:07](https://www.youtube.com/watch?v=tOddQtmqBzs&t=1s) resolves the title “Welcome to the Terrace Lagoon,” the thin red border, open grille above vertical door boards and the short concrete path. The title appears on the street face of the south gate only.

## Geometry and uncertainty

Coordinates are metres east and south from 32.7375° N, 117.151° W. Heights are metres NAVD88. The [north](https://www.sciencebase.gov/catalog/item/6aa359551ba49ba2943a98ed) and [south](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/LAZ/USGS_LPC_CA_SanDiegoCo_D24_11SMS485621.laz) USGS lidar tiles date to November 2024. Map and point cloud registration is approximate.

| Gate | Roof reference (X, Z) | Basis |
| --- | --- | --- |
| North | 134.40, 173.32 | A two-plane fit to 56 roof returns gives a ridge near 90.41 m, pitch 0.487 and eaves around 89.90 m. The axis through the gate points 21.15° north of east. Canopy hides part of the southern roof edge. |
| South | 134.20, 203.30 | About 4.9 m along the garden path from Front Street. A gap in ground returns extends from about 3.4 to 6.0 m along the path. Foliage obscures most of the roof. The location is an estimate with roughly 0.8 m uncertainty. The structure borrows the northern roof profile. |

The models use a 3.6 m roof width and 1.04 m run on each side of the ridge. The cap reaches about 2.72 m above the path, at 90.50 m in the north and 90.62 m in the south. The northern cap therefore sits about 9 cm above the fitted ridge. Post spacing, stone dimensions and opening angles are estimates. The northern posts sit 0.37 m toward the street under the roof. The door on the pond side opens an additional 22.6° to follow the turn. Both gates stay open, with contacts on the actual posts and folded leaves. The model adds no entry through planting or the parallel path.

## Verification

Run `node tests/zoo-path-gates.cjs` and `node tests/zoo-path-continuity.cjs`. The first checks the actual controller across the loop in each direction at two speeds, shoulders 0.8 m from center on both garden approaches, nearby streets, contacts, return visits and both sign faces. It includes 129 overhead checks covering the eaves and the underside of the south title. Observed minimum clearance was 2.02 m. The four runs totalled 232.5 m, with a maximum change in height of 9 mm in one simulation step. The full network test caught a blocked shoulder at the north gate on segment 24/1 in an early version. Moving the posts and aligning the opened leaf with the turn cleared that shoulder on repeat walks.

Matched local Chrome views use an eye height of 1.65 m at 1240 × 765 and 390 × 844. From Front Street, compare the south approach at (129.55, 204.80) and the north approach at (128.08, 176.76). From inside, look back at the north gate from (140.16, 173.26). The mobile view is narrow enough to leave the separate stone plaque off the left edge when facing straight through the southern gate. The title remains in view.
