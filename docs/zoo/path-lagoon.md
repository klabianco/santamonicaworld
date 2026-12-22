# Terrace Lagoon footbridge

Reviewed 22 December 2026 · [Walk across](https://earthskip.com/?place=zoo&viewpoint=lagbridge&hour=12) · [Before and after](path-views/#lagbridge) · [Floor profile](path-views/survey.html#40)

From Front Street the [wooden gate](path-gates.md) leads into the garden. Keep the water on your left, pass the bench, then reach the red bridge. Look left for the stone lantern and right for the cascade. Across the bridge the path bends left and reaches a second gate. The [Rondavel ramp](path-rondavel.md) alongside the first gate goes to a higher landing. This garden is separate from the Lagoon Terrace dining counter and from Flamingo Lagoon.

## What the camera shows

- The Zoo describes [Terrace Lagoon](https://zoo.sandiegozoo.org/animals/terrace-lagoon) and records its [early history](https://timeline.sdzwa.org/terrace-lagoon/). Neither page provides construction dimensions.
- [Sunshower Kimono](https://www.youtube.com/watch?v=bistTo8FgjQ&t=28s), uploaded 20 February 2024. The plaque and gate are visible at 00:27–00:36, black ribbed lights and the separate ramp at 00:38–00:44, the bench at about 01:05 and a lantern on a low island at [01:07–01:17](https://www.youtube.com/watch?v=bistTo8FgjQ&t=67s). The camera crosses the arched bridge at 01:19–01:26, turns to the paired metal birds and two drops of water at [01:26–01:40](https://www.youtube.com/watch?v=bistTo8FgjQ&t=86s) and shows the plaque and opposite gate at 01:48–01:59.
- [Butterfly Kisses San Diego](https://www.youtube.com/watch?v=tOddQtmqBzs&t=5s), uploaded 21 June 2025. The first 12 seconds show the separate levels. The island is visible at 00:17, a spray on the pond at [00:25](https://www.youtube.com/watch?v=tOddQtmqBzs&t=25s), and the red top rail, pale vertical pickets and waterfowl at 00:29–00:37. Neither film is a continuous timed survey.

## From the rail returns to the walking surface

Start with the two endpoints of [OpenStreetMap way 666404427](https://www.openstreetmap.org/way/666404427), in game metres before correction. North A is (143.24, 179.38) and south B is (144.50, 188.97). Use the [November 2024 USGS cloud and coordinate system](public-paths.md#survey-details). Measure distance s along AB, with lateral distance q positive towards the east bank. The lateral unit vector is (dz, −dx) divided by the span length.

The selection 0.5 < s < 9.6 m, −0.64 < q < 2.60 m and 89 < height < 89.55 m gives 15 candidate rail returns. Split at q = 0.85 m. The least-squares fit to parallel lines gives q = 1.27244 − 0.07123 × s ± 1.09430 m with a mean absolute lateral residual of 0.046 m. This suggests a centreline about 0.6–1.3 m east of the original and about 2.19 m between rails. Only a few points support the fit. The interpretation relies on the films showing a pair of rails.

The [game model](../../wild-walk/path-lagoon.js) runs from (144.50, 179.21) to (145.08, 188.89). The deck is 2.32 m wide and the two paved approaches are 2.45 m wide. The old 3 m span missed the crest. For the floor, take returns within 0.98 m of the fitted axis and 87.92–88.45 m high. Group them by one-metre sections along the original axis.

| Distance from A, m | 0–1 | 1–2 | 2–3 | 3–4 | 4–5 | 5–6 | 6–7 | 7–8 | 8–9 | 9–10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Returns | 7 | 5 | 13 | 16 | 17 | 22 | 21 | 21 | 20 | 26 |
| Median elevation, m | 88.03 | 88.03 | 88.14 | 88.27 | 88.31 | 88.33 | 88.29 | 88.20 | 88.07 | 88.06 |

The game uses 20 shorter sections for the walking surface, boards, rails and collisions. It reaches 88.34 m and rejoins the two abutments at 88.03 and 88.07 m. The independent band selection in the [comparison code](../../tests/zoo-survey.py) accepts 13 of 20 samples here. It uses the same underlying cloud. The alignment change rules out an earlier-versus-revised comparison at identical distances along both centrelines.

## Remaining estimates

- The lowest return within the pond footprint was 87.53 m and the lowest ground-classified return about 87.6 m. There is no reliable continuous return from the water. The model uses 87.53 m for the surface, an artificial submerged bed and an estimated 26 cm deck thickness. The graphics cannot establish water depth.
- On the hall edge from (150.93, 201.50) to (147.66, 192.24), a strip of 216 returns puts the lower 10th–20th percentiles around 92.26–92.36 m. Within 1.7 m of (157, 194), 129 returns have a median of 94.26 m. The model uses 92.22 m at the walls and 94.41 m at the peak in place of the former uniform 96.31 m wall. The window divisions and roof design are approximations. Players remain outside.
- The positions of the lantern near (139.4, 191.9), spray near (134.5, 190.7), birds and cascade near (151.2, 181.5) are inferred from viewpoints. Allow roughly 1–2 m of uncertainty. The stone shapes, foliage, lights, bench, railing details and water effects are interpretations. The metal birds are scenery. The three moving mallards represent visitors to the pond. Their count is a game choice.
- [Controller tests](../../tests/zoo-path-lagoon.cjs) cover the centre, both shoulders, rail contact, views over the rail at 1.65 m, the garden lights, sitting and standing, a second load, and five simulated minutes of swimming. [Gate tests](../../tests/zoo-path-gates.cjs) cover both garden entrances. The [full walking test](../../tests/zoo-path-continuity.cjs) also traverses the approaches and the span in both directions.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Laser data by USGS. The comparison pictures show EarthSkip.
