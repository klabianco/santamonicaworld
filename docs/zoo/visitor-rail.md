# Finding the giraffe viewing rail

16 December 2026 · [Start at the gate](https://earthskip.com/?place=zoo&hour=12) · [Start at the giraffes](https://earthskip.com/?place=zoo&stop=4&hour=12) · [Slide between the two views](https://earthskip.com/docs/zoo/#habitat)

After red 8, pass Center Street and turn left by Sydney’s Grill. Keep the covered walk on your right. Go past the first path on your left and take the next left. Stay on the main path when a side path joins from the left. Follow the right bend and look for a low rail, hedge and green panels on your left. These are directions for the modeled walk. Check the [official map](https://zoo.sandiegozoo.org/zoo-map-print) and posted directions on site.

Tap one of the five panels or face them and press **F**. The reader opens without moving your feet or changing your view. Try finding two giraffes and comparing the shapes of their patches. You can try the same thing at the zoo.

| Previous view | Revised view |
| --- | --- |
| ![A high mesh screen runs along the entire path](before/profiles.jpg) | ![The path reaches green panels at a low rail with the feeding station farther along](after/profiles.jpg) |

Both are Earthskip renders from the same camera position and fixed sun. Visitors and animals move independently. The earlier frame uses `54f37c7`. [Read the panels close up](after/giraffe-panels.jpg) or [see the feeding station](after/giraffe-feeding.jpg).

## What the evidence supports

| Evidence | What changed | Still uncertain |
| --- | --- | --- |
| [San Diego Zoo](https://zoo.sandiegozoo.org/animals/giraffe) and the [official map](https://zoo.sandiegozoo.org/zoo-map-print) | The destination remains in Urban Jungle. Two successive forks now have distinct directions in the map and the reader for red 8. | The turn instructions describe the path graph. No new directional blade is claimed at either fork. |
| [Roller Coaster Philosophy, 25 December 2024, CC BY](https://www.flickr.com/photos/32916425@N04/54237121688/) | Five slanted green “Hello” panels on two posts. Left to right, Mawe, Harriet, Saba, Nicky and Chifu. The last three birth months and years are legible. The two unclear dates are omitted. | Current roster, current layout and exact lettering. The game uses original illustrations. The portraits and simulated animals cannot identify individual giraffes. |
| [HG Virtual Tour, 42:12–42:20](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2532s) and the [older visitor view](https://commons.wikimedia.org/wiki/File:Giraffe_watching_-_panoramio.jpg) | A low dark rail and a narrow cable run beside planting. The newer walk shows the green display by a hedge. Removed the tall mesh here, the unsupported brown species sign, a duplicate barn wall and a bench across the approach. | The newer film does not resolve every name. The rail height, cable spacing, extent of the hedge and four excluded lidar points need a field check. |
| [Feeding area, 41:20–41:44](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2480s) | The high mesh, curved top and green shade are localized at the feeding section. | Bay orientation, length, roof dimensions and how it meets the main overlook. No feeding availability is implied. |
| [Habitat notes, S11, S14–S16](../../wild-walk/habitats/giraffe.md) and the Wild Walk v6 OSM export | One polygon supplies both the visible pavement and the walkable area out to rail 18. Giraffe movement avoids the planting strip and the footprint of barn 14. | The inner line in Esri World Imagery might be a shadow or a footing. Its capture date is unknown. The modeled low edge and the clearance around the barn are estimates. |

Local coordinates use metres east and south. The panels are centered at roughly (37.4, 78.4), with about 3 m uncertainty along the rail. Their modeled size is 3.12 by 0.55 m, at a center height of 1.02 m. The inferred inner edge follows four points about 5–7 m inside the mapped north edge. None of those dimensions came from a field survey. Only game renders are included here.

## Repeatable checks

- `node tests/zoo-route.cjs` loads the habitat fixtures and walks the 541.5 m centerline in both directions at ordinary pace. It tests the first and second forks separately, runs into the sign and rail at seven locations, walks back, and checks the barn, planting strip, spawn positions and feeders against the roaming polygon.
- The [landscape](https://earthskip.com/tests/zoo-benchmark.html?game&signs) and [portrait](https://earthskip.com/tests/zoo-benchmark.html?game&signs&portrait) runs test 18 map pins, eight turns and five profiles. The tap test projects a point on the actual tilted mesh into the viewport. The wide view picks Nicky and the narrow view picks Saba. Each test checks the selected name, overflow and return to the map.
- For a new exhibit, use a dated close view to establish readable content and a separate approach to check placement. The reader accepts a custom height, range and callback with the point on the sign texture that the visitor tapped. A single texture can carry multiple selectable panels. Directional signs keep their existing bearings and controls.
- For the next field check, walk the two left turns from Sydney’s, record the exact wording and sight distance of any signs there, and film the rail from both directions. Check current names and whether the feeding mesh turns inward before the canopy.

## Desktop browser results

The local embedded game ran on a desktop using WebGL 2. Each short sample covers the gate, Front Street, a turn and a rotation at the giraffe habitat. Startup measures time to the first rendered frame with the loading screen dismissed. The subsequent full traversal uses 3× speed and automatic steering along the route. All times include normal browser scheduling within each sample.

| Sample | Playable | FPS | Time at 30+ FPS | 95th percentile | Worst frame | Mean draws | Mean triangles | JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous, 851 × 393 | 1.60 s | 59.2 | 98.4% | 17.6 ms | 150 ms | 191.6 | 383,821 | 118.7 MiB |
| Revised, 851 × 393 | 0.91 s | 60 | 100% | 17.1 ms | 17.7 ms | 196.8 | 406,344 | 239.1 MiB |
| Revised, 393 × 851 | 4.09 s | 59.8 | 100% | 17.6 ms | 33.3 ms | 113 | 249,947 | 125.4 MiB |
| Gate to rail, 851 × 393 | Same session | 59.9 | 99.8% | 17 ms | 83.3 ms | 251.6 | 443,061 | 214 MiB |

The continuous run covered 541.7 m in 129.4 seconds with one frame above 50 ms. The 83.3 ms frame occurred 5.1 m into the walk. Heap values refer to the end of each short test and the peak of the full run. The browser can retain memory between tests. These are single observations under different cache conditions. They do not establish a speedup, a per-scene memory cost or performance on a physical Pixel 5.

[Raw results, including spikes](visitor-rail.json) · [Repeat the continuous walk](https://earthskip.com/tests/zoo-benchmark.html?game&signs&traverse=3)
