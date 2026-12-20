# San Diego Zoo walkthrough views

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
| [1:06:15–1:06:31](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3975s) | Polar Bear Plunge rock shelves, teal beams, paved viewing shelter and pool-facing benches | Only the above-water approach is covered here |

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
