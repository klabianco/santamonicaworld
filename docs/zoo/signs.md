# Finding your way at San Diego Zoo

Reviewed 14 December 2026 · [Walk from the entrance](https://earthskip.com/?place=zoo&hour=12) · [Official visitor map](https://zoo.sandiegozoo.org/zoo-map-print) · [Route accuracy ledger](accuracy.md)

Go through the entrance and turn right on Front Street. To reach the giraffes, follow **Urban Jungle at 5**, **Outback at 6** and **Urban Jungle at 8**. Go past Center Street, turn left by Sydney’s Grill, then take the left branch by the koalas. Look left along the fence. These directions describe the simulation. Check posted signs and staff guidance for today's route in the park.

Tap a sign or use **F** while looking at it. The close-up shows directions relative to your view. Tap an arrow to face that direction without walking. The yellow tip underneath is Earthskip guidance. The red numbers are junction identifiers, so the sequence skips numbers.

Open **M** or **Phone → Map**. The orange triangle shows your position and orientation. Reading a red number leaves both alone. This view uses north-up bearings. For larger touch targets choose **Read a sign by number**. Green destinations and a tap directly on a trail still provide quick travel.

| At the gate | The first junction |
|---|---|
| ![Simulated gate map and panda information panels](signs/directory.jpg) | ![Reconstructed number 4 with the bus kiosk beyond](signs/plaza.jpg) |
| **5 · Near bus loading** | **6 · Front Street** |
| ![Number 5 showing exit, restrooms and destinations](signs/five-close.jpg) | ![Number 6 showing Outback and the exit](signs/six.jpg) |
| **8 · Sydney’s fork** | **Beyond the fork** |
| ![Number 8 on a planted corner](signs/eight.jpg) | ![Timber sign with a left arrow for Africa Rocks and Elephant Odyssey](signs/timber.jpg) |

[Full simulation map](signs/numbered-map.jpg) · [Treetops Way](signs/treetops.jpg). All captures are rendered in Earthskip. Reference frames are linked below.

## What the evidence supports

The [1 November 2026 illustration](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) gives the red location numbers and the surrounding landmarks. It omits 7 and 12. The in-game aerial map faces geographic north, so the printed schematic looks rotated. The red discs are offset on the aerial for legibility. Thin leaders end at the modeled post. Each position, arm bearing, blade size, finish and planting offset is an estimate in the projected geometry. The real zoo may change its signs.

| Location | Source and observation | Open check |
|---|---|---|
| Gate | [Walking video at 0:44](https://www.youtube.com/watch?v=koH7Bg2Ulg8&t=44s) shows a green map board alongside Panda Ridge. | Check current panels. Digital map artwork and visitor guidance are adapted for the game. No copied QR code or dated access rule. |
| Treetops Way | [0:46](https://www.youtube.com/watch?v=koH7Bg2Ulg8&t=46s) shows the yellow header and five destinations including Panda Ridge, Tiger Trail and Lost Forest. | Check exact relation to 4 and the reverse face. No number assigned to this blade. |
| 5 | [3:47](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=227s) shows the red disc after Sandwich Company, Zoo Exit, a crossing dark Restrooms arm, Urban Jungle, Africa Rocks and Rondavel Room. | The dark arm obscures another strip. Outback is inferred from color and 6. Verify pictograms and angles. |
| 6 | [4:20](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=260s) shows both Front St. headers. Outback, Sydney’s Grille and Africa Rocks point one way. Lost Forest, Zoo Exit and Restrooms point the other. | The extra e is visible on the pole. The venue map calls the restaurant Sydney’s Grill. Check mounting heights. |
| 8 | [6:38](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=398s) shows a single stack with Africa Rocks, Urban Jungle, Restrooms and Elephant Odyssey, a lower disc, palms, a streetlamp and a yellow hydrant. | Verify the planted island outline and exact fork. |
| Beyond 8 toward 9 | [6:50](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=410s) shows a wooden board and a large left arrow for Africa Rocks and Elephant Odyssey. | This is a separate unnumbered board. It could be temporary. Lettering and the road edge are simplified. |
| 10 | [Older Front St. photograph](https://themeparks.demonbird.com/reports/052309_elephant_odyssey/IMG_0769.jpg) shows the red cap, exit, Outback, Urban Jungle and Elephant Odyssey arms. | Verify the current sign. A separate Restrooms blade is visible in the archive, but its current branch is uncertain and omitted. |
| 11, 17 | [2021 visitor guide](https://techlifeweb.com/blog/2021/2021-01-29-post-518/) shows Center St. and Park Way near the polar bears. | Check surviving labels, including the historical Panda Canyon wording, against the current Panda Ridge entrance. |
| 1, 2, 3, 4, 9, 13, 14, 15, 16, 18, 19, 20 | The official illustration supports the numbers and surrounding features. Directions and wording are inferred from the map and path connections. | Collect a current approach, reverse view and wider junction shot at every location. Verify the last two turns toward the giraffe fence before adding new blades. |

## Reproduce the checks

- Run `node tests/zoo-route.cjs`. It checks the number set, bearings, clearances at nine junction samples, gate entry, turn positions and the full walk in both directions with production contacts.
- Serve the project over HTTP. Open the [landscape test](https://earthskip.com/tests/zoo-benchmark.html?game&signs) and [portrait test](https://earthskip.com/tests/zoo-benchmark.html?game&signs&portrait). They use the Earthskip renderer, read every numbered pin, check for horizontal card overflow, test the F prompt and pointer taps, turn without walking and capture the sign approaches. The small viewports exercise layout on the host GPU.
- For a full controller run, use the [three-times-speed walk](https://earthskip.com/tests/zoo-benchmark.html?game&signs&traverse=3). This uses the projected centerline for steering. A first-time visitor still needs to validate route recognition in the field.
- To revise a sign, record the evidence, update the local metre point and clockwise-from-north bearings in [wayfinding.js](../../wild-walk/wayfinding.js), then capture both approaches again. Check that the pole is outside the through lane, labels remain legible and the arrow points down the intended path. Keep yellow route advice in [urban.js](../../wild-walk/urban.js) separate from the observed lettering.

### 14 December run

The [browser sample](signs/benchmark.json) used a local Chromium desktop session with an 851 × 393 CSS viewport, a 1276 × 589 drawing buffer and warmed resources. It became playable in 1.20 s. At 3× walking speed the controller traveled 541.7 m in 129.4 s, averaging 60 FPS. The 95th percentile frame took 17.6 ms and the slowest took 50 ms. The same run exercised 18 map pins and six in-place turns. The 393 × 851 layout check also passed for all pins and five turns before the entrance turn check was added. Performance on a physical Pixel 5 is unmeasured.
