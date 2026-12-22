# Elephant Odyssey and Sabertooth Grill

Reviewed 22 December 2026. From the Elephant Odyssey path, turn toward Sabertooth Mexican Grill opposite Tusker’s Trunk. Walk past the restaurant entrance and between the rows of shaded tables to the planted edge. In a hosted visit, approach a chair from the side facing the table and use the seat action to sit or stand.

## Which route is public?

The [January 2026 accessibility map, page 1](https://zoo.sandiegozoo.org/sites/default/files/2026-01/Zoo_ADA_Map_01-05-26_web.pdf#page=1) and [November 2026 visitor map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) show the corridor through Elephant Odyssey, including the camel and condor stretch. The [zoo’s April 2019 Sabertooth directions, step 4](https://events.sandiegozoo.org/sites/default/files/2019-04/6018_Zoo_EventMap_sabertooth.pdf) trace the route across Bashor Bridge, through Mammoth Plaza and Elephant Odyssey, under a bridge, then right to the grill.

| Game path | OpenStreetMap way | Visitor route |
| --- | --- | --- |
| 69 | [1074916554](https://www.openstreetmap.org/way/1074916554) | Mammoth Plaza to the lion and jaguar approaches via 70 and 193 |
| 17 | [253227286](https://www.openstreetmap.org/way/253227286) | Bridge 194 past Elephant Care Center to the passage at 55 |
| 54 | [1074916511](https://www.openstreetmap.org/way/1074916511) | Passage 55 to the grill turn, Tusker’s Trunk, camel and condor |
| 72 | [1074916565](https://www.openstreetmap.org/way/1074916565) | From path 54 to the restaurant and outdoor seating |

All four paved footways stay open. Gaps in the undated GPS overlay provided no evidence for closing them. The maps are schematic and cannot establish daily opening status, individual path widths or every turn. The [private service branch](https://www.openstreetmap.org/way/1074916564) at the third vertex of path 72 remains separate.

## Terrace and furniture

The restaurant already had a walkable doorway. Outdoors, the old walking boundary covered only 237 of 3,244 half-metre samples inside the [seating polygon, way 1074916566, version 1](https://www.openstreetmap.org/way/1074916566/history/1). The new court covers all 3,244 before furniture, tree and barrier contacts. Its mapped area is approximately 810 m². The existing ground spans 86.49–87.18 m NAVD88 at those samples. The court leaves the terrain, path IDs, counter, kitchen and gate unchanged. Path and seating outlines © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright).

The [November 2024 USGS point cloud, tile 11SMS485622](https://www.sciencebase.gov/catalog/item/6aa359551ba49ba2943a98ed) shows 15 large canopies with peaks roughly 3.6 m above the terrace and a smaller western canopy near 3.2 m. We estimated centres from the radial fall of high returns above the local terrain. The model uses radii of 2.5 m and 1.95 m, with rims around 2.6 m. The coordinates carry the survey-to-map alignment uncertainty described in the [plaza notes](path-courts.md). Three low tree proxies coincided with fabric or clear paving. The taller plantings remain.

[RJB Wildlife, uploaded 18 May 2024, 6:16–6:34](https://www.youtube.com/watch?v=znZMPcbmnwU&t=376s) shows the glass frontage, open approach, brown shades, square tables, slatted chairs and statues. The [zoo’s daytime photo](https://events.sandiegozoo.org/sites/default/files/venue_images/Sabertooth%20-%20daytime%20without%20linen.jpg) shows separate shade poles and tables. The [2026 venues guide, page 10](https://events.sandiegozoo.org/sites/default/files/Zoo%20-%20Admissions%20%26%20Venues%20-%202026.pdf#page=10) lists 36-inch and 72-inch square event tables and slatted aluminum chairs. The daytime layout uses 28 estimated 36-inch tables with 112 fixed chairs. Four poles have a single table to keep the crossing aisle and eastern edge clear. Furniture positions and dimensions are estimates. The animal statues, exact planting details and [advertised elephant sightline](https://events.sandiegozoo.org/venues/sabertooth-grill-elephant-odyssey) remain unverified or unmodeled.

## Reproduce the checks

Run `node tests/zoo-path-sabertooth.cjs` for 24 walks at two speeds in both directions, the restaurant and private boundaries, a 20 cm connectivity grid and all 112 sit/stand actions. Run `node tests/zoo-path-courts.cjs` for neighboring court and shared patio checks.

For matched views on the original path centreline, use the last leg of 72 with the camera 1.65 m above the pavement. At 34% use XZ (−109.2142, −54.73) facing (−115, −43.4). At 74% use (−103.0662, −48.73) facing (−111, −42).
