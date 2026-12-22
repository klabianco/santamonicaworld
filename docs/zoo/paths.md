# Walking surfaces and path edges

[22 December path review](public-paths.md) · [Matched game views](path-views/) · [Height and GPS comparisons](path-views/survey.html)

16 December 2026 · [Accuracy checklist](accuracy.md) · [Compare the bus station](https://earthskip.com/docs/zoo/#front)

The visitor paths use the centerlines and widths used for movement. The controller leaves 32 cm from a body center to a narrow path edge. Plaza pedestrians can cross open paving between paths. Fences, booths, trunks and furniture still have physical contacts. The tour lane stays separate from the visitor surface. Raised decks do not paint a second path on the ground below.

## Sources and uncertainty

- [Zoo visitor map](https://zoo.sandiegozoo.org/zoo-map-print) and [accessibility map](https://zoo.sandiegozoo.org/sites/default/files/2026-01/Zoo_ADA_Map_01-05-26_web.pdf) for route context. Both simplify geometry. No inference of step-free access.
- [HG Virtual Tour](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=214s) around 3m34s–4m19s for the shopfront, station, reddish walk and low edging. Around 4m28s–4m46s for the lighter path, stones and rails. Around 6m34s–6m43s for the sidewalk and asphalt at Sydney’s. Hedge limits, curb heights, rail spacing, colors, concrete joints, timber spacing and transition points remain estimates.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Compared the original [Wild Walk map](../../wild-walk/map.json) with the [OSM extract](https://api.openstreetmap.org/api/0.6/map?bbox=-117.1564,32.7319,-117.1453,32.7406). For each highway with the same point count, compare corresponding vertices after projection to east and south meters from 32.7375, −117.151 using 93,720 and 110,900 meters per degree. Accept the closest sequence only if every vertex differs by less than 1.5 m. All 205 original ways matched. This tests agreement with the source geometry. It does not measure accuracy on the ground.
- 59 original ways are tagged concrete, 11 asphalt, 3 wood, 14 paved without a specific material, and 118 lack a surface tag. The last two groups use neutral finishes. Two Bashor Bridge ways list a 3.8 m width. The remaining widths are estimates. The added customer link uses [1481425059](https://www.openstreetmap.org/way/1481425059). See [surface groups](../../wild-walk/paths.js) and [route adjustments](../../wild-walk/urban.js).
- Examples include [Front Street](https://www.openstreetmap.org/way/253239208), [Urban Jungle](https://www.openstreetmap.org/way/5946736) and [Eagle Trail](https://www.openstreetmap.org/way/148910144). The open fan near red 5 is inferred from the shop approach. Seven coarse tree positions moved by one grid cell toward the nearest verge.
- At Wildlife Explorers Basecamp the [retaining wall](https://www.openstreetmap.org/way/1300984780) shares nodes with [two](https://www.openstreetmap.org/way/1268823832) [covered passages](https://www.openstreetmap.org/way/1300984782). The openings are estimated at 1.9 m. Tests sample both sides of these junctions using the actual collision controller.

## Next checks

- Measure sidewalk width at both bus stops, the Outback curve and red 5. Verify where each curb drops and where the station admits visitors.
- Confirm the passage widths. Verify the [estimated stairs](path-levels.md) against on-site counts, step heights and landing widths.
- Compare generic finishes with photographs from the canyons. Repeat the [walk benchmark](https://earthskip.com/tests/zoo-benchmark.html?game&native&traverse=1) on a physical Pixel 5.
