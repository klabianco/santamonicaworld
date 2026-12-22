# Ground checks on the zoo paths

Reviewed 22 December 2026. Eleven paths originally had a 90th-percentile absolute height difference over 0.35 m. We reviewed their 771 paired samples against the [November 2024 USGS survey](public-paths.md#survey-details), nearby cross sections and [December 2026 access map](https://zoo.sandiegozoo.org/sites/default/files/2026-12/Zoo_ADA_Map_12-18-26_web.pdf#page=1). Distances start at each line’s first vertex. Heights are metres NAVD88. Adjacent half-metre samples often reuse the same laser returns. Horizontal registration alone can be uncertain by roughly 2 m.

## Corrected Hippo Trail bend

On [182](path-views/survey.html#182) the lower leg ran high and the return leg ran low. At 124–139 m, the strongest 16 cm bands in five successive 3 m windows within 1.2 m of the line rise through 56.06, 56.16, 56.26, 56.33 and 56.40 m. Ground-classified points agree. By 151–153 m the return leg reaches 57.60–57.71 m. We joined both grades across the narrow bend, estimating 56.73 and 57.08 m at the two obscured corners.

Across 62 comparisons at 119–160 m, the median absolute difference fell from 0.32 to 0.04 m and the 90th percentile from 0.49 to 0.10 m. Across all 206 pairs on 182, the 90th percentile fell from 0.37 to 0.12 m. The same survey guided the correction. These are fit checks. [Walking tests](../../tests/zoo-path-levels.cjs) separately check both approaches, the inside shoulders and the Hippopotamus stop at 56.66 m.

### Upper overlook, hairpin and lower window

The [Con Quests walk published 27 September 2024, 15:28–15:42](https://www.youtube.com/watch?v=oa72F2jMCQE&t=928s) shows the angular viewing edge, dark wire infill, pale cap and striped light by the planting bed. The [descent at 15:47–16:12](https://www.youtube.com/watch?v=oa72F2jMCQE&t=947s) follows concrete between irregular stone walls under palms. The [lower shelter at 16:17–16:32](https://www.youtube.com/watch?v=oa72F2jMCQE&t=977s) has glass, steel railing along part of the frontage and a view through the water.

[The scene](../../wild-walk/path-hippo.js) follows the existing path and the west side of pool 2 under roof 81. The upper finish is an estimate from visible seams. The 1.07 m rail, rock profiles, pane spacing, plant positions and small identification sign are approximations. Tinted panes meet the existing 57.4 m waterline. The bank still obscures part of the underwater view. The habitat, water polygon and animal movement are unchanged.

[Walking checks](../../tests/zoo-path-hippo.cjs) cover the centre and both shoulders at 0.80 m offsets, contacts on each wall and viewing edge, three sightlines to the pool, tile re-entry and sitting at both existing benches. For a repeatable eye-height comparison face east from (−76.60, 416.51) toward (−69.90, 418.30) at the bend and north from (−105.70, 409.90) toward (−106.75, 402.00) under the shelter.

## Other ten paths

These [survey comparisons](path-survey.csv) do not justify switching levels or independently changing an approach.

| Path | Paired samples | 90th percentile (m) | Evidence and remaining uncertainty |
| --- | ---: | ---: | --- |
| [13, Tiger Trail](path-views/survey.html#13) | 103 | 0.42 | At 149–153 m, low returns near 75.18 m sit below the modeled rise. Sparse returns under trees leave the steep bend near Fishing Cat unresolved. |
| [35, Skyfari East](path-views/survey.html#35) | 43 | 0.47 | The exposed approach stays near 88.4 m longer than the model before reaching 89.2 m. The precise rise to the queue needs a side view. |
| [60, Skyfari West](path-views/survey.html#60) | 141 | 0.54 | Beside the 80.5–80.9 m low strip, a continuous shelf near 81.46 m joins both ramp ends. Retain the shelf. |
| [82, Bashor](path-views/survey.html#82) | 23 | 0.36 | The east corner returns 60.49 m and the opposite side about 59.7 m. Keep the shared 60.15 m sill and separate 81.21 m upper deck pending measurements at the doors. |
| [121, Basecamp](path-views/survey.html#121) | 121 | 0.14 | Initially 132 pairs and 0.41 m. Eleven now shown as hollow points at 18–23 m pick up the 88.87 m surface by bridge 119. Lower pavement reappears near 85.5 m. Both levels remain. |
| [152, restrooms](path-views/survey.html#152) | 19 | 0.15 | Initially 19 pairs and 0.77 m. The [lower approach](path-rondavel.md) now stays below the upper court. |
| [153, Rondavel side](path-views/survey.html#153) | 0 | — | Initially 18 ground pairs and 0.53 m. The [raised ramp](path-rondavel.md) has no automatic deck matches. See the separate cross section and footage. |
| [175, Scripps approach](path-views/survey.html#175) | 4 | 0.54 | All four comparisons fall in the first 1.8 m. Preserve the 176 junction and 177 deck landing. |
| [185, Hippo Trail](path-views/survey.html#185) | 26 | 0.38 | Two samples around 27 m see 52.25 m below the rising approach. Retain the [bridge profile](path-levels.md) supported at both ends. |
| [197, Kopje](path-views/survey.html#197) | 56 | 0.40 | Differences reverse sign twice over 22–34 m beside the klipspringer and hyrax habitats. Ground and banks overlap. The dip needs a clearer pavement view. |

Paths 152 and 153 meet different edges of the [same mapped pedestrian area](https://www.openstreetmap.org/way/1481425055). The [zoo’s garden description](https://zoo.sandiegozoo.org/animals/terrace-lagoon) and [April 2022 tour at 1:43–1:55](https://www.youtube.com/watch?v=g6bLPuiEfV4&t=103s) establish the nearby garden entrance and red bridge. [Later footage and laser cross sections](path-rondavel.md) distinguish the rising ramp from the [lower restroom approach](https://www.openstreetmap.org/node/2656954570). The playable route between them returns via Front Street. A direct connection through the courtyard remains unverified.
