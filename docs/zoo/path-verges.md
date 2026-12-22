# Front Street, the Outback turn and Center Street

Reviewed 22 December 2026 · [Public walking surfaces](paths.md) · [Sydney’s Grill](sydney.md)

From the entrance, follow Front Street past the bus bay and red 6. At the painted Outback posts, the aviary and its low rail are on the left. At red 8, the white **DO NOT ENTER** line marks the private road. The public path beside the planted island leads down Center Street. Continue beside the patio for Urban Jungle.

## Evidence and estimates

The [November 2026 visitor map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf), [dining directory](https://zoo.sandiegozoo.org/dining) and [Guided Bus Tour page](https://zoo.sandiegozoo.org/activities/guided-bus-tour) establish the visitor landmarks and boarding area. The [official bus photograph](https://zoo.sandiegozoo.org/sites/default/files/hero/bus_tour_hero_0.jpg) shows asphalt, an inset cover and low planting on a bus lane. The location of that photograph is uncertain. The timestamps below refer to HG Virtual Tour’s edited walk. Its camera height and recording date are unverified.

| Walkthrough | Visible evidence | Game treatment and limits |
| --- | --- | --- |
| [03:40](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=220s) | Circular cover on the approach to red 5, beyond the sandwich shop. | Inset lid with a diameter estimated at 74 cm. |
| [04:14–04:28](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=254s) | Pale coping over short masonry courses next to red 6. Planted slope on the right and a gap at the shelter on the left. | Three staggered courses, about 41 cm high including coping. Keep the existing shelter opening and the 5.2 m modeled path width. The bend, shrub sizes and wall ends are estimates. |
| [04:38–04:46](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=278s) and [05:40](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=340s) | Silver rail on curved dark supports beside the mesh aviary. Tall dark iron fence beyond the opposite planting. | The 91 cm top rail and roughly 24 m of fence follow the visible stretch. Fence height, exact setback, canopy and density of planting remain estimates. Some stretches are sunnier in the game. |
| [06:37–06:39](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=397s) | Street lettering and white stripe on the vehicle branch, beside the palms, hydrant and globe lamp at 8. | Compared closely spaced frames at 06:36.5, 06:37.0, 06:37.4, 06:37.7, 06:38.1, 06:38.75 and 06:39.2. Only **DO NOT ENTER** was clear enough to reproduce. The 5.2 m road width, paint dimensions and island furniture offsets are estimates. |
| [06:43–06:46](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=403s) | Grey shoulder beside the warmer seating area, pink square inset and small dark circular cover. | Shoulder changes finish within the existing patio. The 1.57 m square and 38 cm lid are approximate. The diagonal joint remains unverified. |

[OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. [Upper Center Street](https://www.openstreetmap.org/way/5945212) is a private asphalt service way tagged `foot=no`. The road uses the mapped alignment, snapped to the existing upper junction. It only changes the ground appearance. [Center Street’s sidewalk](https://www.openstreetmap.org/way/1481448804) and the [customer section of Front Street](https://www.openstreetmap.org/way/1481425059) retain their separate walking surfaces. Neither the film nor the schematic map establishes physical path widths, grades or present-day accessibility.

## Local verification

Run `node tests/zoo-path-verges.cjs` to check the actual mesh placements, ground triangles, collision clearances and the service fork. The checks inspect the geometry before it is merged into the existing scene batches. They compare the small stencils and covers with the ground at triangle corners, edge midpoints and centroids. The marks have a small rendering offset and no contact geometry.

Chrome WebGL comparisons used the same landscape camera positions before and after, 1.65 m above the modeled surface at 854 × 480, with the sun fixed at noon. A 393 × 851 mobile viewport was also inspected in desktop Chrome. Samples covered the shop approach, shelter, Outback posts, service junction and patio. These were local visual checks at selected positions. They do not establish camera calibration, a physical mobile performance result or an exact match to the site.
