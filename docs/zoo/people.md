# Hands and visitors at the zoo

16 December 2026 · [Walk from sign 8](https://earthskip.com/?place=zoo&sign=8&hour=12) · [Compare the path by the pond](https://earthskip.com/docs/zoo/#front) · [Accuracy checklist](accuracy.md)

Follow the red Sydney’s hangout sign to the shaded patio. The green cup starts on the second table from the west. Stand in an aisle and face the item you want. The controls appear when you get close enough.

| Action | Touch or click | Keyboard |
|---|---|---|
| Sit down | Tap an empty chair or **Sit** | E |
| Stand up | Tap **Stand up** or start walking | E or move |
| Lift or put down a cup or chair | Tap the labeled action. You can also tap the cup directly. | G |
| Take a sip, seated or standing | Hold the cup and tap **Sip** | U |
| Greet a passing visitor | Tap a nearby visitor or face them and tap **Wave** with empty hands | U |
| Switch the view | Use the view control | V |

Try carrying a chair toward a table. The leading edge stops at the table and can slide along it. Back up a step if you need room to turn. While carrying, the default pace is an estimated 1.18 m/s. If someone takes the space you used to sit down, the game checks nearby exits before you stand.

- Compare the [previous grip](before/lift-side.jpg) with the new grip in [first person](after/lift-first.jpg), [portrait](after/lift-phone.jpg) and from [the right](after/lift-side.jpg) and [the left](after/lift-other.jpg). The two side views use an inspection camera.
- See the [cup grip](after/drink-first.jpg), [standing sip](after/sip.jpg), [seated sip](after/seated-sip.jpg) and the returned wave in [landscape](after/greeting.jpg) and [portrait](after/wave-portrait.jpg).

## What the simulation estimates

The [patio references](sydney.md) support a shaded seating area. Table and chair dimensions, layout, cup, gestures and the ability to move the chairs are modeling choices. The simulation makes no claim about permission to rearrange furniture at the real zoo.

- A nearby player can see you lift, turn, sit, sip and wave. Someone who saw the pickup can also see the placement on the patio if the spot is clear in their game. They can pick up that same object once you release it. A real player chooses whether to return a wave.
- Each device saves its own placements. Another player’s changes last for this visit only. Traveling with an item leaves it at the last supported location. The game restores unplaced items if a player disappears. Simulated visitors are local and can respond automatically.
- The detailed avatar uses its wrist and finger bones. First-person hands use simplified geometry. Finger closure, the height of the mouth and the seated eye height of 1.26 m are approximate. The drink stays upright. There is no fluid simulation.
- Seven groups of one to three simulated visitors walk on the modeled ground paths. They try to pass one another, form a line on narrower paths and react to activity. Appearance, pace and pauses are illustrative. They do not plan routes across bridges. They yield to the player without becoming solid barriers.
- A repeatable two-person passing test measured a closest distance of 0.81 m between body centers on a 3 m path. This checks the game’s behavior on that stretch. Dense groups, steep slopes and small clearances still need field comparisons.

## Chair and greeting checks

The rectangular 52 × 48 cm contact area covers a modeled 51.2 × 47 cm chair. The game checks nearby objects along a turn in steps of at most 0.068 radians. The chair moves with the body while the camera is free to turn. This approximates a rigid load. Hand movement between lifting and setting down, leg clearances and detailed contact with uneven ground still need work.

The [carrying tests](../../tests/zoo-carry.cjs) include 16 approaches to a round table, turns across a thin rail, an off-center wall, a visitor, a low overhead beam and a moved chair. The [wave test](../../tests/zoo-wave.cjs) uses the normal presence sender and peer renderer with an in-memory connection. It checks a lost update, invalid gesture tags and the transition back to sitting. Two running instances of Earthskip also exchanged updates through a local HTTP server using the game’s normal sender, event stream and renderer. [See a player lift a chair](after/peer-lift.jpg), [set it down](after/peer-set.jpg) or [drink while seated](after/peer-sip.jpg). This checks two browser clients on one computer. Public network conditions and separate devices remain untested.

Compare the cup [before](before/cup-grip.jpg) and [after](after/cup-grip.jpg) and see the [straw at the lips](after/cup-sip.jpg). The [side view](after/drink-side.jpg) shows the resting grip. The automated check measures the horizontal distance from the cup’s centerline to the last joint of the thumb and each finger. These skeleton measurements approximate contact and cannot rule out every skin intersection.

The pose check also compares the straw tip with the avatar’s head joint. One early screenshot caught the arm after it had already come down. The test now waits a frame after the previous image capture and checks that the straw reaches the face both standing and seated. The head joint is an approximate reference for the lips.

## Performance

Run the [full game benchmark](https://earthskip.com/tests/zoo-benchmark.html?game&signs&people&traverse=3) or the [normal speed walk](https://earthskip.com/tests/zoo-benchmark.html?game&native&traverse=1). Keep the tab active. The benchmark measures time to a playable frame, two short walks and two turns. A full run then follows the gate-to-giraffes route through the movement controller. The updated benchmark takes screenshots after the timed walk, keeps test movements out of public multiplayer and leaves saved patio layouts alone.

These are single desktop WebGL 2 runs served locally. The landscape viewport is 851 × 393 CSS pixels and portrait reverses these dimensions. The table gives the initial render resolution. Automatic quality, cache state, crowd size, the order of the captures and competing memory use varied. These results cannot isolate the effect of the changes or predict performance on a physical Pixel 5.

| Sample | Playable | Avg FPS | Time ≥30 FPS | p95 / max frame ms | Frames >50 ms | Mean draws | Mean triangles | Heap MiB |
|---|---|---|---|---|---|---|---|---|
| Before, 1276 × 589 | 1.87 s | 60 | 100% | 17.4 / 17.8 | 0 | 221.9 | 420,902 | 118.2 |
| ↳ 541.7 m walk | — | 58.6 | 97.5% | 17.6 / 1367.6 | 13 | 303.4 | 490,265 | 239 |
| Diagnostic under load, 510 × 235 | 2.91 s | 40.3 | 65.9% | 17.7 / 1300.6 | 11 | 222.7 | 410,661 | 329.7 |
| ↳ 543.5 m walk | — | 39.4 | 64.2% | 33.2 / 6950.3 | 195 | 301 | 473,110 | 213.2 |
| Before path index, 510 × 235 | 8.07 s | 55.2 | 92% | 17.7 / 434.3 | 5 | 211.1 | 423,237 | 142.8 |
| ↳ 541.8 m walk | — | 59.2 | 98.5% | 17.6 / 216.6 | 16 | 196.3 | 393,601 | 169.8 |
| Updated, 510 × 235 | 2.33 s | 60 | 100% | 17.6 / 17.8 | 0 | 217 | 418,227 | 151.7 |
| ↳ 541.7 m walk | — | 59.4 | 98.9% | 17.6 / 166.6 | 10 | 198 | 395,333 | 196.4 |
| Updated portrait, 235 × 510 | 2.27 s | 60 | 100% | 17.6 / 18.7 | 0 | 133.5 | 265,316 | 260.1 |

Full walks used 3× speed. Heap figures are JavaScript readings after the short samples or the peak during the full walk. GPU memory is excluded. The 30 FPS check allows 0.5 ms of timing tolerance. The diagnostic run and the 8.07 s startup show why the phone targets still need testing under sustained load.

The older runs included a long frame 5.1 m from the start as a distant habitat loaded. An index now looks up nearby paths first, preserving segment order and searching the full map whenever necessary. In an isolated Node test, 4,524 clearance lookups for two ponds gave the same coordinates. Median time across five runs dropped from 369.9 to 216.2 ms. Browser timings differ. The updated walk had no frame over 50 ms at 5.1 m. Its slowest frame took 166.6 ms at 208.8 m. Check that stretch again under sustained load.

[Measurements and joint checks](shared.json) include the individual runs, frame delays and results from both players. [Earlier carrying tests](carry.json) and [visitor tests](people.json) remain available. The [terrain test](../../tests/zoo-terrain.cjs) compares positions, normals, texture coordinates and triangle indices. The [route tests](../../tests/zoo-route.cjs) compare nearest paths, walk the route both ways at normal speed and check obstacle placement and visitor behavior. Follow up on large crowds, hand contact across outfits, two separate devices and performance on a physical phone.
