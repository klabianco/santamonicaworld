# San Diego Zoo walkthrough views

[22 December path review](public-paths.md) · [Matched game views](path-views/) · [Height and GPS comparisons](path-views/survey.html)

19 December 2026 · [Walk the zoo](https://earthskip.com/sd-zoo/) · [Earlier route evidence](accuracy.md)

These are sight lines to check against the HG Virtual Tour. The footage is an edited walk. The model uses approximate eye positions, dimensions, planting and materials. It does not establish current venue operations, accessibility or animal locations.

| Film cue | What to look for in the game | Remaining uncertainty |
| --- | --- | --- |
| [02:04–02:33](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=124s) | Lion and compass, entrance slats, elephants at the left ticket windows, membership counters on the right, steel rails, fronds and turnstiles | Sculpture proportions and lettering are interpreted |
| [03:50–04:12](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=230s) | Pond-side branches over Front Street, clipped hedge, timber columns, cable climber, silver upper panels and tandem axles | Bus parking and passengers vary. The art is original |
| [06:36–06:43](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=396s) | Red 8, Sydney’s Grill gables, hanging lights and the umbrellas beside the planter | Table spacing and planter heights are estimated |
| [34:28–34:38](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2068s) | Twin lower curtains, broken water, foam, fern bank and the public passage behind Rady Falls | The amount of sun reaching the basin, rock profiles and flow remain approximate |
| [42:12–42:37](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2532s) | Look past the low rail toward the feeding basket and rock shelter. Try the three-species panel | The eastern basket location is inferred. The western panel has separate photographic evidence |
| [46:30–46:52](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2790s) | Basecamp sign, lanterns, globe, animal sculptures, butterfly façade and glazed doors | The film turns before entering Spineless Marvels. It does not validate the gallery interior |
| [1:00:30–1:01:22](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3630s) | Panda Ridge gate, bamboo layers, glass and the unobstructed panda label | Viewing depth and plant density remain estimates |
| [1:06:15–1:06:31](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3975s) | Polar Bear Plunge rock shelves, teal beams, paved viewing shelter and pool-facing benches | This cue covers the upper gallery. See the [underwater entrance](path-views/#beararch) for the separate lower route |

## Rechecking the walk

Use the embedded zoo, first person, a 16:9 viewport and in-game noon for daylight comparisons. Moving visitors, the time of year and the game's sun position can change the light and occlusion. A camera replay is independent of player movement. Run `node tests/zoo-route.cjs` separately for actual walking geometry, including the grotto, patio, gate, habitat barriers and seats.

Five local game camera tracks were paired with the video at 29.97 frames per second. The frame numbers below are zero-based and inclusive for the local 854 × 480 copy. Only the following stretches have continuous comparisons in this review.

| Stretch | First frame | Last frame | Pairs |
| --- | ---: | ---: | ---: |
| Gate | 4350 | 4523 | 174 |
| Front Street | 6894 | 7552 | 659 |
| Rady Falls | 61978 | 62277 | 300 |
| Basecamp | 83624 | 84260 | 637 |
| Panda Ridge | 108799 | 108985 | 187 |

The review used 41 still comparisons and 1,957 moving pairs. Checking average grayscale brightness helped tune daylight. It cannot measure geometric accuracy. The footage and comparison videos are kept out of the published game.

## Animal views from the trail

Quick travel now aims from public walking surfaces at 15 habitats. The camera uses the normal 1.65 m eye height and field of view. No animal gets scaled for a screenshot. The walking tour still leads to the giraffe sign. Quick travel to stop 4 now looks toward the herd from the rail.

### Walkthrough observations

These are sampled moments in HG Virtual Tour's San Diego Zoo walk. They document the viewing conditions. They do not measure animal size, identify every resident or establish the precise coordinates of a perch.

| Area | Evidence | Game decision |
| --- | --- | --- |
| Elephant Odyssey | [20:38](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=1238s) | Frame the rise past the forked log, with room to see the family beside the shade structure. |
| Sun Bear Forest | [36:53](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2213s), [37:06](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2226s), [37:41](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2261s) | Keep the shaded glass frontage and a view of the planted bank. |
| Giraffe | [42:18](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2538s), [42:27](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2547s) | Look across the rail toward the yard, with the feeder in view. |
| Asian Leopards | [1:02:04](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3724s), [1:02:15](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3735s) | Face through the mesh between supports. Keep climbing structures and rocks around the clearing. |
| Eagle Trail | [1:03:46](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3826s), [1:04:10](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3850s) | Keep the wire enclosure visible and angle up toward perches. |
| Polar Bear Plunge | [1:06:23](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3983s) | Frame the pool and far bank from behind the glass. |

### What remains approximate

The placement of animals at first load, vegetation gaps, the penguin pool profile, hand-built landforms, camera angles and distances are estimates. Animals continue to move while the habitat is loaded. A return visit can show a different pose or an empty branch. The CPU renderer uses opaque water. See [birds](animal-birds.md), [mammals](animal-mammals.md) and [hoofed animals and primates](animal-hoof-primates.md) for references and model checks.

### Repeatable checks

Run `node tests/zoo-route.cjs` to check the trail coordinates, collision clearance, repeated wall registration and original guided endpoint. Run `node tests/zoo-birds.cjs` for the beach, dive clearance and branch return. Inspect first-person arrivals in Chrome at stops 4–10, 12–13 and 18–23, then walk a few steps. Travel far away and back to check the glazing after the surrounding tiles rebuild.
