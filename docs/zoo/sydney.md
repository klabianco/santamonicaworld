# Finding the turn at Sydney’s Grill

16 December 2026 · [Approach red 8](https://earthskip.com/?place=zoo&sign=8&hour=12) · [Start at the gate](https://earthskip.com/?place=zoo&hour=12) · [Compare the same view](https://earthskip.com/docs/zoo/#outback)

Look for **Urban Jungle** on the numbered pole. Pass the downhill branch into Center Street. Keep the red **Sydney’s hangout** sign and the tables on your left, then turn left beyond the patio. Pass the first path on your left and take the next left. Continue around the bend to the [giraffe rail](visitor-rail.md).

| Previous build | Revised build |
| --- | --- |
| ![The junction with a single broad peak and no red landmark](before/hangout.jpg) | ![Twin gables behind the red panel and a planted island between the paths](after/hangout.jpg) |

Both images are game captures with the same pose and fixed light. The earlier build was `14e5c34`. [Approach beside the pole](after/sydney-fork.jpg) · [Portrait view](after/sydney-portrait.jpg) · [Between the tables](after/sydney-patio.jpg)

## How to check the walk

1. From the approach, tap red 8. Turn toward Urban Jungle. Look for the restaurant sign and tap it or press **F**. The route hint is separate from the reconstructed sign face.
2. Take Center Street downhill on purpose. Open **Map** about 15 meters down. **Face the way back** turns you toward the next bend on the return walk. Follow the path to the junction. The button disappears once you’re back.
3. Walk between the palms. Look at the green cup or a chair and use the pickup button or **G**. Turn and put it down in a clear spot. Walk out on the other side.

## Evidence and open checks

| Reference | Supported detail | Remaining uncertainty |
| --- | --- | --- |
| [Zoo dining directory](https://zoo.sandiegozoo.org/dining) and [visitor map](https://zoo.sandiegozoo.org/zoo-map-print) | The restaurant is Sydney’s Grill in Australian Outback. | The numbered pole at 6 has a different spelling. See the [sign notes](signs.md). No menu prices inferred. |
| [HG Virtual Tour at 6:37](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=397s) and [patio at 6:42](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=402s) | The approach shows the red panel, hedge and curb, palms, drooping light strands, paired ochre gables, dark trim and umbrellas. The red landmark reads Sydney’s hangout. | The illustration is original. The height, width, exact position and angle are estimates. The smaller gable plaque is indistinct. Confirm that the sign is still installed and photograph its reverse. |
| [Restaurant footprint](https://www.openstreetmap.org/way/253238999) and [Front Street customer way](https://www.openstreetmap.org/way/1481425059) from OpenStreetMap, checked against [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) | The outdoor seating lies between the path and the restaurant. The same polygon now defines the paving and the public walking surface. | The aerial capture date is uncertain. Verify the patio outline, slope, color, transitions to asphalt, number of tables and pedestrian clearances in person. The cup and movable furniture illustrate game interactions. |
| [Route tests](../../tests/zoo-route.cjs) and [embedded sign check](https://earthskip.com/tests/zoo-benchmark.html?game&signs&sign=8) | The 541.5 m modeled route passes both ways. From the preview, the forward key and 22 more headings clear the asphalt beside the pole. Six return walks cover five mapped branches. One test turns back on Center Street and holds forward for 12 seconds with no further steering. A 33 m test walk goes through the seating area from either side. The tests lift and replace the cup and chair, reject placement inside a table and verify the chair contact moves with it. | Return guidance covers the nearby mapped branches for up to 45 m. These distances come from the model. Field-test the turns with a first-time visitor. No new physical direction signs were inferred. |

The default start remains the entrance. The preview uses `sign=8`. The existing `stop=8` link still opens Tiger. On-site signs and staff guidance take precedence when visiting.

## Desktop browser results

The local game ran in the embedded Earthskip view with WebGL 2. Each short sample covers walking at the gate and on Front Street, then rotating near a bend and at the giraffe habitat. Startup ends at the first rendered frame with the loading screen dismissed. The landscape test starts at the gate. The portrait test starts at red 8. Each full walk uses automatic steering and 3× walking speed.

| Sample | Playable | FPS | Time at 30+ FPS | 95th percentile | Worst frame | Mean draws | Mean triangles | JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous, 851 × 393 | 1.54 s | 59.9 | 100% | 17.2 ms | 33.6 ms | 195.8 | 397,466 | 108 MiB |
| Revised, 851 × 393 | 1.01 s | 60 | 100% | 17.6 ms | 17.8 ms | 195.5 | 402,439 | 230.3 MiB |
| Revised, 393 × 851 | 1.70 s | 58.2 | 96.9% | 17 ms | 383.4 ms | 119.2 | 248,751 | 110.7 MiB |
| Gate to rail, early run | Same session | 58.4 | 97.4% | 18.6 ms | 883.3 ms | 253.3 | 444,730 | 244.2 MiB |
| Gate to rail, final run | Same session | 59.9 | 99.8% | 17.5 ms | 66.2 ms | 255.3 | 445,418 | 578.6 MiB |

The final continuous run covered 541.7 m in 129.4 seconds. The only frame over 50 ms took 66.2 ms, about 77 m into the walk. The earlier run recorded 11 such frames, including 883 ms near the giraffe rail while another test was active. The final run had the junction correction and no concurrent test suite. The cause of the earlier stall remains uncertain.

The portrait test recorded one 383 ms frame while turning at the giraffes. The gate, Front Street and bend windows in that run stayed under 34 ms. Recheck that rotation on a physical Pixel 5 over a mobile connection.

Heap values refer to the end of each short test and the peak observed during each walk. The 579 MiB peak warrants another check on a low-memory device. Cache state varied. These desktop runs cannot establish mobile hardware performance.

[Raw results including spikes](sydney.json) · [Repeat the continuous walk](https://earthskip.com/tests/zoo-benchmark.html?game&signs&traverse=3)
