# Reptile Walk galleries

Reviewed 22 December 2026. All coordinates below are game metres east and south from 32.7375° N, 117.151° W. Heights are metres NAVD88.

## Public route

The [November zoo map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) and [18 December accessibility map](https://zoo.sandiegozoo.org/sites/default/files/2026-12/Zoo_ADA_Map_12-18-26_web.pdf) show the visitor loop. No stair or closure is apparent at the covered galleries at map resolution. OpenStreetMap's July 2024 footways include the [bridge into the gallery](https://www.openstreetmap.org/way/1300720653), [covered corridor](https://www.openstreetmap.org/way/1300720652) and [Turtles route](https://www.openstreetmap.org/way/1300720654). The buildings match [block 90](https://www.openstreetmap.org/way/1300720651) and [block 91](https://www.openstreetmap.org/way/1300720657). The low number of undated GPS traces here cannot establish a closure. The [permit spur](https://www.openstreetmap.org/way/1300720656) ends at a [locked gate](https://www.openstreetmap.org/node/12047693270) and remains excluded. The path IDs, public widths and building outlines are unchanged.

## What a visitor sees

- [HG Virtual Tour, uploaded 1 July 2026, 51:37–52:13](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3097s) follows the approach to path 134. At 52:06.94 the entrance reads Amphibians on the left and California Native Species on the right. At 52:12.82 the camera is between rows of masonry, dark panels, recessed glass and small labels. The two rows in the game follow the existing offset in the passage.
- [HG, 54:14–54:20](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3254s) shows a stroller at the transition from concrete to decking. The threshold looks flush at 54:15.37. At 54:19.30 the windows are on the left and horizontal open slats, planting and a white bench are on the right. Two older generated seats overlapped the new wall and rail. One usable bench faces the windows near (31.71, 428.69).
- [Zoo Tours, uploaded 10 October 2026, 7:46–7:53](https://www.youtube.com/watch?v=OyfONlKrz54&t=466s) shows the ramp, Turtles lettering on the wall at 7:47.78, short boards below it, handrails at two heights, a nearly flat deck and dark roof supports. [8:19–8:25](https://www.youtube.com/watch?v=OyfONlKrz54&t=499s) shows a concrete slope approaching a glazed outdoor display. Both films cut away from walking for close-ups, so the full route cannot be timed from a continuous take. [A 2021 walk, 6:06–6:15](https://www.youtube.com/watch?v=O8xmD2e-SIA&t=366s) also cuts from boards reflected in a window to concrete in front of an adjoining display.
- A [November 2013 visitor report](https://www.zoochat.com/community/media/discovery-outpost-reptile-walk-turtle-exhibit.245090/) supplies the historical counts of ten amphibian, seven California and six turtle displays. Current window spacing, trim, handrail lengths, lettering, plant offsets and seat position are estimates. The game uses shallow window scenery. No new animal was assigned to a display, and the labels make no current occupancy claims.

## Floor and roof evidence

The [USGS November 2024 point cloud, tile 11SMS485621](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/LAZ/USGS_LPC_CA_SanDiegoCo_D24_11SMS485621.laz) and the [aerial image](../../wild-walk/aerial.jpg) locate the roofs. Within 1.5 m of the straight lines joining the gallery contacts, 400 returns in the 86.95–87.35 m band had a median of 87.16 m by path 134. For path 136, 216 returns in the 83.81–84.21 m band had a median of 83.99 m. The beam tops are 87.15 and 84.01 m. The deck under the latter roof is largely hidden from overhead measurement. Alignment between map vertices and returns can differ by metres.

The bare-earth grid under path 136 followed the adjacent bank. Every 4 cm along the line from (38.10, 427.53) to (27.02, 432.28), samples at offsets of ±1.15 m showed up to 68.5 cm of height difference before correction. At the west corner the old route climbed back uphill at up to 27%.

| Exposed ground | Last-return evidence | Interpretation |
| --- | --- | --- |
| East approach from (42.21, 433.64) | 65 points over the first 3.87 m, 61 retained in the tighter fit | The fitted height starts at 81.22 m and decreases by about 7 cm per metre. It meets the deck near 80.96 m. |
| West ramp from (25.20, 435.79) | 111 upper-band points on the east half over 8.57 m, 109 retained in the tighter fit | The fitted height starts near 80.95 m and decreases by about 8.6 cm per metre. The lower bank appears alongside the ramp. |

The exposed returns progress smoothly in roughly 32 cm bins, with no repeating pattern of treads or risers. The films also show ramps and the maps give no indication of stairs here. Under the roof, interpolate between the measured approaches around 80.93 m and assume a gentle 1% fall toward the railing. Both the covered height and direction of drainage are estimates. The adjustment blends into the existing ground within 3.38 m of path 136 vertices 3 through 8. It makes no change to path 134. These estimates do not establish a real-world accessibility rating.

## Checks

Run `node tests/zoo-path-reptile.cjs` from the site directory. Four walking-controller runs cover the loop in both directions at two speeds, about 1,225 m combined. The largest change in one simulation step was 2 cm. The maximum measured difference across the 2.3 m deck is now 3 cm and the steepest longitudinal sample on either ramp is 9%. The test checks 198 roof locations with at least 2.73 m observed clearance, 14 handrail contacts, both ramp shoulders, title sightlines, sitting and standing, and reopening the two area tiles without adding duplicate contacts.

Local Chrome comparisons use 1.65 m eye height at 1240 × 765 and 390 × 844. Reference positions include the bridge near (80.25, 407.99), the entrance on the east ramp at (42.21, 433.64), looking at the sign at (41.35, 432.36), the deck at (37.95, 427.60) and the lower ramp at (25.41, 441.66). Phone views adjust the heading or distance where needed to fit the narrower screen. A view is matched at the same path location before and after each change, with the camera following the current ground.
