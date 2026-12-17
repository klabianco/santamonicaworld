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

- The game keeps moved props on this device. Travel returns a carried prop to its last resting place. Nearby players can receive seated and waving poses. Each device manages its own furniture and simulated visitors. Players choose whether to return a wave. A simulated visitor can wave back automatically.
- The detailed avatar uses its wrist and finger bones. First-person hands use simplified geometry. Finger closure, the height of the mouth and the seated eye height of 1.26 m are approximate. The drink stays upright. There is no fluid simulation.
- Seven groups of one to three simulated visitors walk on the modeled ground paths. They try to pass one another, form a line on narrower paths and react to activity. Appearance, pace and pauses are illustrative. They do not plan routes across bridges. They yield to the player without becoming solid barriers.
- A repeatable two-person passing test measured a closest distance of 0.81 m between body centers on a 3 m path. This checks the game’s behavior on that stretch. Dense groups, steep slopes and small clearances still need field comparisons.

## Chair and greeting checks

The rectangular 52 × 48 cm contact area covers a modeled 51.2 × 47 cm chair. The game checks nearby objects along a turn in steps of at most 0.068 radians. The chair moves with the body while the camera is free to turn. This approximates a rigid load. Hand movement between lifting and setting down, leg clearances and detailed contact with uneven ground still need work.

The [carrying tests](../../tests/zoo-carry.cjs) include 16 approaches to a round table, turns across a thin rail, an off-center wall, a visitor, a low overhead beam and a moved chair. The [wave test](../../tests/zoo-wave.cjs) uses the normal presence sender and peer renderer with an in-memory connection. It checks a lost update, invalid gesture tags and the transition back to sitting. Two separate networked clients still need testing.

## Performance

The [embedded benchmark](https://earthskip.com/tests/zoo-benchmark.html?game&signs&people&traverse=3) measures the first playable frame, two walks and two camera turns before it captures images. It exercises both view modes, sitting with a cup, switching views during a sip, walking to stand, trying to put a chair inside a table, traveling while carrying it and exchanging waves. The full walk then uses the movement controller at three times walking speed. For a [normal speed walk](https://earthskip.com/tests/zoo-benchmark.html?game&native&traverse=1), allow about seven minutes.

These are individual desktop WebGL 2 runs served locally. The landscape viewport was 851 × 393 CSS pixels, rendering at 1276 × 589. Portrait reverses those dimensions. Caching, crowd size and background work vary across runs. The comparison cannot isolate the cost of any single change. Physical Pixel 5 performance remains unmeasured.

| Sample | Playable | Avg FPS | Time ≥30 FPS | p95 / max frame ms | Frames >50 ms | Mean draws | Mean triangles | Heap MiB |
|---|---|---|---|---|---|---|---|---|
| Before, landscape | 1.98 s | 59.8 | 99.6% | 18.1 / 51.4 | 1 | 233.1 | 431,233 | 151.5 |
| Updated, landscape | 1.03 s | 60 | 100% | 17.7 / 18.7 | 0 | 219.5 | 429,618 | 248.1 |
| Updated, portrait | 1.03 s | 60 | 100% | 17.5 / 18.7 | 0 | 141.6 | 278,115 | 246.8 |
| Walk at 3×, 541.7 m | — | 59.8 | 99.6% | 16.9 / 349.9 | 2 | 298 | 487,399 | 216.7 |

The two frames over 50 ms fell at 5.1 m and 122.8 m. The latter took 349.9 ms. Recheck that stretch on a fresh load before attributing the stall to a specific object or interaction.

The full walk starts after the short tests and reports peak JavaScript heap. Other heap figures are individual readings after the short tests. These figures exclude GPU memory. [Current measurements](carry.json) and [previous measurements](people.json) include the separate walk and turn samples and locations of long frames. The test allows 0.5 ms timing tolerance at 30 FPS.

The [route tests](../../tests/zoo-route.cjs) also walk the route in both directions at ordinary speed, check chair contacts and obstacle placement, and run a seeded crowd over a changing grade. Follow up on close hand contact across outfits, large crowds at junctions, and sustained performance on a physical phone.
