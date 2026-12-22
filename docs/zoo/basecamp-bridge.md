# Basecamp · Spineless Marvels to Cool Critters

Reviewed 22 December 2026 · [Front Street](path-verges.md) · [Public walking surfaces](paths.md)

## Walking directions in the game

Start at Wildlife Explorers Basecamp, stop 24. Pass the stone globe and enter Spineless Marvels through the glass doors. In the projected meadow, turn left at the break in the flower wall near the rear cases. Follow the corridor to the right, then turn left beside the tree. The paired doors open onto the upper bridge. Walk across to Cool Critters, pass the counter on the left and follow the bend right to the outdoor path. The same route works in reverse.

As you leave Spineless Marvels, turn left on the upper landing for the elevator and the two flights of stairs. Both lead down to the walkway under the bridge. From the bottom of the stairs, continue around the building to rejoin path 122 or follow the cable railing back to the elevator.

The lower Cool Critters entry is on a separate approach. Follow the path between the glass walls of the Marsh Meadows pool, pass under the brown slatted canopy and walk through the glass doors into the blue gallery. Return through the same doorway. The game keeps the two Cool Critters levels separate.

## Evidence and interpretation

The [Alliance’s 2022 fact sheet](https://sandiegozoowildlifealliance.org/pressroom/wildlife-explorers-basecamp-fact-sheet-2022) distinguishes the two-level tropical bridge from the suspension bridge in Wild Woods. It describes the two-story Cool Critters building and underwater-themed experience. A [firsthand visit report](https://sandiegoing.com/san-diego-kids-zoo-basecamp/) places the artificial ficus near the upper Spineless Marvels exit. Outside, stairs and an elevator serve the lower floor, and the bridge leads to Cool Critters. This account helps establish the sequence of spaces. The exact geometry is uncertain.

| Footage | What it establishes |
| --- | --- |
| [San Diego Zoo, 13 June 2022](https://www.youtube.com/watch?v=tOR4Tbl1NCY) | Glass entrance and the curved projection room. The film cuts between displays. |
| [HG Virtual Tour, 46:46–46:52](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2806s) and [48:48–49:32](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2928s) | The camera turns away from the front entrance. A later sequence shows columns under a curved deck, stairs, cable railings, a bench and the Forest Floor sign. Recording date unverified. |
| [Zoo Tours, 16 January 2023, 10:25–11:01](https://www.youtube.com/watch?v=FCShq8NNCNg&t=625s) | Artificial trunk, hanging roots and light-colored ceiling near the doors. The next exterior shot shows curving handrails and the patterned concrete deck. |
| [Zoo Tours, 12:28–12:49](https://www.youtube.com/watch?v=FCShq8NNCNg&t=748s) | Upper Cool Critters entrance, name above two glazed doors, incubators behind a glass counter, slatted ceiling and interior finishes. The [arched rope bridge at 13:25](https://www.youtube.com/watch?v=FCShq8NNCNg&t=805s) is a different crossing. |
| [Zoo Tours, 15:02–15:40](https://www.youtube.com/watch?v=FCShq8NNCNg&t=902s) | The lower approach is below the waterline, with a teal sill, tall clear panels, handrails and silver mullions. At 15:24 a brown slatted canopy shades a pair of doors. At 15:28–15:40 the camera shows a blue floor, curving ceiling lights and recessed windows. |
| [NorCal Elevators, 16 March 2026](https://www.youtube.com/watch?v=0yy8xXIKJcA&t=21s) | The Spineless Marvels buttons identify public levels 1 and 2. B is for employees. The [lower stop at 00:34–00:36](https://www.youtube.com/watch?v=0yy8xXIKJcA&t=34s) opens by the cable rails. The [upper landing at 00:51–00:53](https://www.youtube.com/watch?v=0yy8xXIKJcA&t=51s) has leaf inlays and stairs on the left when leaving the car. |

The edited films show selected stretches. They do not prove a continuous camera trajectory across the entire route. Publication dates are distinct from recording dates.

## Geometry

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Game paths and block IDs refer to `wild-walk/map.json`.

* Path 123 follows [way 1268823824](https://www.openstreetmap.org/way/1268823824), about 34.7 m along the centerline. It is a footbridge on layer 1. Its [west](https://www.openstreetmap.org/node/11784574946) and [east](https://www.openstreetmap.org/node/11784574960) ends are tagged entrances on [block 82](https://www.openstreetmap.org/way/1268823825) and [block 84](https://www.openstreetmap.org/way/1268823834). Both previously met solid walls.
* The south opening on block 84 is [another mapped entrance](https://www.openstreetmap.org/node/11784574898), shared by [path 141](https://www.openstreetmap.org/way/1300984776). The existing west projection gallery is at 87.35 m. The corridor rises to 88.02 m at the west end of the bridge. The bridge slopes to 87.81 m at the east end and the upper Cool Critters corridor meets the south path at about 87.56 m.
* [Path 132](https://www.openstreetmap.org/way/1268823838) ends at a [mapped entrance](https://www.openstreetmap.org/node/11784585942) on the pool outline, within 6 cm of the simplified wall. The lower floor is 84.12 m, 78 cm below the model water surface. Both floors use the same local coordinate system. The nearest valid floor is selected using the visitor’s current height.
* The Spineless elevator faces south at approximately (168.81, 459.65). It connects 84.38 m to 88.02 m. The stair route runs east to the intermediate landing at 86.10 m, then southeast to the lower walk. The estimated lower walk curves back to [path 122](https://www.openstreetmap.org/way/1268823823) at (192.15, 449.71), near the [mapped entrance](https://www.openstreetmap.org/node/11784574945). The junction leaves the original endpoint intact. The stairs and lower walk are appended when the map loads as `data.marvelsStairs` and `data.marvelsWalk`. Neither has a separate OSM identifier here.

## Height evidence

[USGS San Diego County D24, tile 11SMS486621](https://www.sciencebase.gov/catalog/item/6aa356ae1ba49ba2943a8a8b) was published on 10 September 2026. To reproduce the samples, read the [point cloud](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/LAZ/USGS_LPC_CA_SanDiegoCo_D24_11SMS486621.laz), exclude withheld points and reproject EPSG 6340 into a local WGS84 azimuthal equidistant grid centered at 32.7375°, −117.151°. X increases east, Z increases south and heights are metres NAVD88. Each interval includes its low end and excludes its high end. The median uses only the selected height band. Many returns lack a surface classification.

| Site | X range | Z range | Height band | Count | Median | Modeled |
| --- | --- | --- | --- | ---: | ---: | ---: |
| West upper landing | 165.5–170.5 | 460–462.5 | 87.70–88.20 | 112 | 88.03 | 88.02 |
| Intermediate stair landing | 174–175.5 | 460–462.5 | 85.95–86.23 | 26 | 86.12 | 86.10 |
| Lower east approach | 183–186 | 456–461 | 84.00–84.63 | 103 | 84.33 | 84.38 |
| Lower outside curve | 166–168 | 468.5–470 | 84.00–84.63 | 23 | 84.41 | 84.38 |
| Cool Critters upper landing | 187–190 | 470–473 | 87.50–88.15 | 66 | 87.80 | 87.81 |
| Pool walk | 207–216 | 466–470 | 83.80–84.23 | 308 | 83.99 | 84.12 |

The pool walk is especially uncertain. Nearby returns fall around 84.0–84.2 m, and it is hard to distinguish floor, glass and water at this location. The game retains the existing 84.12 m approach, 13 cm above the sample median. The deck hides much of the lower route from above. Its western bend follows the upper alignment where points are scarce. Indoor grades interpolate between exterior levels. Horizontal registration can differ by several metres.

### First bend on the way to Cool Critters

[Zoo Tours at 10:59–11:03](https://www.youtube.com/watch?v=FCShq8NNCNg&t=659s) shows a dark slatted bench in a rounded bay on the right, a silver handrail, mesh over the enclosure and the path continuing left. The camera cuts at about 11:04. At the first bend near the Spineless exit, four unclassified points at (167.19, 467.26), (167.79, 467.38), (167.93, 467.79) and (167.89, 467.81) are 88.36–88.45 m high. This places them roughly 34–43 cm above the landing and suggests a seat running northwest to southeast near (167.7, 467.6). Possible rail returns near (165.64, 466.00), (166.47, 468.45) and (168.10, 469.26) rise to 89.09–89.19 m. The mapped centerline passes close to the inferred seat. A modeled bench needs clearance from through traffic.

A second widening around (176.4, 470.1) has a weaker low cluster about 20–30 cm above deck level. The film and height data favor the first bend. Neither confirms the exact bench position or establishes a second bench.

Heights, opening widths, automatic door movement, direction of travel, indoor bends, wall finishes, window arrangements and planting are estimates. The rooms are partial interpretations of the circulation spaces. They omit many displays, animals and interactive objects. The simulation is not an accessibility survey or a guarantee that a real door is open today.

## Local checks

Run `node tests/zoo-path-basecamp.cjs` for 16 walks using the game’s movement and collision routines. It checks four routes in both directions at regular and brisk speeds, all 14 upper bridge segments, three pool segments, three stair segments, 13 lower walk segments, door motion on approach, jambs, sills, overlapping room levels and terrain clearance. It also checks both elevator landings and the barrier at the shaft. The largest vertical change in any simulation step was 3.8 cm. `node tests/zoo-route.cjs` checks the existing Spineless Marvels front entrance, exhibit access, globe and return.

A local Chrome WebGL run used keyboard input with scripted turns. Starting at stop 24, the brisk outward walk covered about 157 m at 854 × 480. The return covered 158 m at 393 × 851. The pool approach and return covered about 29–30 m each. Starting near the west bend, the route via the stairs to path 122 and back covered about 65 m each way. The route between path 122 and the lower elevator landing covered 57 m each way. The checks reached both elevator doors without riding the car. Leaving for the entrance and returning to the bridge restored all five pairs of doors. The browser averaged 59–60 animation callbacks per second on the gallery and pool runs and 30–34 on the stair and lower walk runs. This was a desktop browser with a resized viewport. It does not measure performance on a physical phone.
