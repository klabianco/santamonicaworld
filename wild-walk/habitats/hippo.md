# Hippo Trail: the river hippos

Behaviour notes for the hippos in `wild-walk/life.js` (Hippo Trail section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| H1 | SDZWA story "Every Day's a Pool Party" (Ellie McMillan): the herd is "Funani, Amahle, and Lupe". "Funani and Amahle are a mother-daughter duo, and they live with adult hippo Guadelupe, or 'Lupe'"; Funani is "the group's matriarch"; Amahle was "born in 2020" and "is the youngest"; Lupe is "in her 20s". "Funani can often be found where she can keep an eye on both Amahle and Lupe." "Funani and Lupe often keep their distance from each other, but Amahle has the best of both worlds with them." 110 ft of underwater glass; hippos keep cool in the water by day. | 2026-07-01 | https://sandiegozoowildlifealliance.org/story-hub/2026/every-days-pool-party |
| H2 | Axios San Diego: Hippo Trail reopened after renovation, with underwater viewing. | 2024-03-13 | https://www.axios.com/local/san-diego/2024/03/13/san-diego-zoo-hippo-habitat-reopen |
| H3 | San Diego Zoo Animals & Plants "Hippo": "they can hold their breath for five minutes or longer when submerged. Hippos can even sleep underwater, using a reflex that allows them to bob up, take a breath, and sink back down without waking up." | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/hippo |
| H4 | Photos in H1. T2026_0289_068, captioned "Funani enjoys watermelon on a sunny summer day": at the surface, chest up, lower jaw lying level at the water, upper jaw tipped far back, a chunk of watermelon with red flesh and seeds between the tusks. T2026_0289_085: Amahle gaping the same way. T2026_0290_005: two hippos at the surface in front of the visitors' deck, side by side and head to tail, one with its head raised out of the water and its chin on the other's rump. The page doesn't say which two they are. | 2026-07-01 | same page |

## Changelog
### 2026-12-16: three hippos, sized and spaced as the zoo describes them
- Before: only two hippos ever appeared. The third's starting spot, (-106,406), lies outside the pool outline (OSM water), so it was never placed; and it was sized as a calf (0.62), but the herd has no calf (H1).
- Change: three adult females. Funani 1.0, Lupe 0.97, Amahle 0.9 (six years old), with Amahle starting at (-93,410) inside the pool. When choosing where to go next, Funani and Lupe pick spots at least ~7 m apart where the pool allows, and Amahle settles 2.5-6 m from one or the other at random. Resting at the surface, Funani slowly turns to face the midpoint of the other two (H1, "keep an eye on both").
- Check: positions sampled every 2 s for 2 min: three hippos present (before: two). Funani-Lupe averaged 8.4 m apart (min 2.2 m, when crossing under water). Amahle averaged 7.3 m from Funani and 6.0 m from Lupe. Eye-level shot from the Hippopotamus stop shows the backs at the surface. One more hippo actor (as the herd always had on paper). The route check passed; one run stopped on "THREE is not defined", a three.js load flake in the headless browser, not this code.
- Estimates: sizes, spacing distances, which starting spot is whose, how Amahle chooses whom to join. (This entry first said no current source confirms the pool's cleaner fish. That was wrong: H1 does. See 2026-12-29.)
### 2026-12-17: dozing under water, bobbing up to breathe
- Source: H3.
- Before: a hippo that went under always walked off somewhere else and came up there after 15-35 s.
- Change:
  - About 40% of the time, a hippo sinks where it is instead and dozes for 2-4 minutes, out of sight.
  - Every 50-100 s it rises in the same spot, head tipped up until just the head breaks the surface, gives a small snort of spray and an ear flick, then sinks back without moving off.
  - Keeper feeding wakes it.
- Check:
  - Position tracking: dozers stayed put, sank to about 1.5 m and came back up to about 0.85 m for each breath.
  - From 6 m at eye height: the head at the surface, then sinking, then nothing.
  - The first version surfaced with the whole back showing, like normal floating; lowered so only the head comes up.
  - In one run all three hippos dozed at once. That is chance, not modelled.
  - Frame rate was 60. The route check passed.
- Estimates:
  - How often they doze, and how long.
  - The breath interval. It is shortened from the real five minutes or more, as the other dives are.
  - How high they rise.

### 2026-12-29: the cichlids' cleaning crew
- Source: H1, 2026-07-01: "The brightly-colored fish you see swimming around the hippos are cichlids"; the fish "act as a cleaning crew—for both the hippos and the water"; "If they get close enough to the hippos, their mouths clean the hippos while they eat".
- Before: the pool had no fish.
- Change (`cichlids`, `cichlidShape`):
  - 78 cichlids, 19-28 cm long, in yellow, orange, blues and cream. About two in three keep with a hippo. The rest drift along the glass in a loose shoal.
  - A hippo's fish hover beside it, then dart in nose first and peck at its skin for 3-5 s before backing off. They follow when it sinks, walks or comes up, and swap hippos now and then.
  - All the fish are one instanced mesh, so one draw call.
- Check:
  - Best from under the pergola on Hippo Trail, near (-105.5, 410.9), where the glass is about 1 m away.
  - About 60 fps before and after, no page errors. The fish cost about 0.4 ms a frame.
  - `tests/zoo-hippos.cjs` follows them for three simulated minutes: always in the water, not inside the hippos, no jumps.
- Verified: cichlids live in the pool, are brightly coloured, swim round the hippos and clean them with their mouths.
- Estimates: how many, the exact colours and sizes (no species is named), how long they peck, the shoal by the glass.
- Not shown: the fish grazing on droppings. The tigerfish came in the next change.

### 2026-12-30: tigerfish behind the glass
- Source: H1, 2026-07-01: the hippos "share it with both tigerfish and cichlids". The fish's look follows photos of African tigerfish (Hydrocynus vittatus) on Wikimedia Commons, one taken at an aquarium in Gifu, Japan (2022-10-29) and one in Ndweshi (2018-06-30). They are other fish, not the Zoo's.
- Before: only cichlids.
- Change (`tigerfish`, `tigerfishShape`):
  - Seven silver fish, 60-80 cm long, with dark pinstripes, orange-red fins, a deeply forked tail and small pointed teeth.
  - They cruise the length of the glass as a loose group, turn, and come back. If a hippo fills the way they turn back early. They keep clear of the hippos and hurry when one comes close. One left behind catches up.
  - A wave runs down each body to the tail, and the body curves into a turn.
  - All seven are one draw call. They cost about 0.45 ms a frame.
- Check:
  - Best from Hippo Trail near (-105.5, 410.9), looking into the pool; they pass every few minutes, about 5 m away.
  - An earth bank just inside the glass hides anything low and close there. A first version swam too low and could not be seen, so they now keep high in the water.
  - About 60 fps before and after, no page errors, in the standalone preview.
  - `tests/zoo-hippos.cjs` follows them for ten simulated minutes on eight random sequences: in the water, up and down the glass, smooth, together, clear of hippos and each other.
- Verified: tigerfish live in the hippo pool.
- Estimates: which tigerfish species, how many, their size, keeping together, their route, depth and speed.
- Known faults: a fish can briefly brush a hippo or another fish.

### 2026-12-30: Funani opens wide for watermelon
- Source: H4.
- Before:
  - The keeper only dropped green pieces in the water.
  - A yawning hippo's lower jaw hung under the water, and the mouth had no upper teeth, tongue or throat.
- Change (`hippoActor`, `hippoLife`, `keeperFeed`, `melonWedge`):
  - Every other keeper visit, starting with the first, is watermelon. Funani swims to an open place near the glass, turns to the keeper and holds her mouth wide open. The keeper lobs in a wedge. She holds it a moment, snaps shut with a burst of juice, chews, and opens up again: three wedges a visit.
  - New mouth: pink palate, dark red throat, broad tongue, big curved lower tusks, front teeth and upper teeth.
  - Gaping, for watermelon or in a yawn, she heaves her chest up so the lower jaw lies just above the water.
  - The keeper stands on the bank at the north end, so visitors at the glass see her from the side and a little in front.
  - The hippos stay at least 2.5 m apart, centre to centre. Before, they could swim into each other.
- Check:
  - Best from Hippo Trail near (-107.3, 401.2), through the glass, 6-9 m away.
  - Six seeded runs of 22 minutes: six wedges each, all land in her mouth, lower lip always above the water, no jumps (`tests/zoo-hippo-melon.cjs`).
  - 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: Funani eats watermelon at the surface with her mouth wide open, and how her mouth and teeth look.
- Estimates: that a keeper throws it from the bank, where they stand, how often, three wedges, the wedge's size, the chewing and the juice, and that it happens all year (the photo is from summer).
- Known faults: the throw is 7-10 m, which is long; the pool's level floor starts well away from the bank.

### 2026-12-30: Amahle rests her chin on her mother
- Source: the photo T2026_0290_005 in H4. H1 says Funani and Amahle are mother and daughter, and that Funani and Lupe "often keep their distance from each other", so the pair here is Funani and Amahle.
- Before: the hippos always stayed at least 2.5 m apart, and never touched.
- Change (`hippoNapSpot`, `hippoBeside`, `hippoBack`, in `hippoLife`):
  - Two or three times in half an hour, Funani floats to an open place, toward the visitors' side when there is room, and lies still with her back just awash. Amahle swims round, turns the other way and glides in beside her. She lifts her head out of the water, turns it, and lowers her chin onto her mother's rump.
  - They lie like that for one to three minutes. Her chin rides on the skin as they bob. Then she lifts her head and backs away.
  - They leave the keeper's greens to Lupe. Watermelon for Funani ends the rest.
- Check:
  - Best from the glass on Hippo Trail, between about (-107, 403) and (-105.5, 411), 6-13 m away.
  - `tests/zoo-hippo-nap.cjs`, half an hour each with six random sequences: the chin stays within 3 cm of the skin, Amahle's eyes stay clear of the water, their bodies don't cross, Lupe keeps away, and nothing jumps.
  - About 60 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: two of the zoo's hippos lying this way, in summer 2026.
- Estimates: that they are Funani and Amahle, how often, how long, the way in and out, and that they skip a snack for it.
- The tigerfish treat the resting pair as one obstacle, and hurry more when a hippo comes close.
- Not shown: closed eyes.

### 2026-12-30: elephant ears along the pool
- Source: the photo T2026_0290_005 in H4 (story of 2026-07-01). Beside the wire deck, a thick bank of big heart-shaped leaves spills over a low stone edge, with a few pale undersides showing. A plant with much larger leaves stands at the deck's other end. Satellite imagery was used to line up the pool, the deck and the bank.
- Before: bare ground.
- Change (`elephantEars`, `earPlants`, `earLeaf` in areas.js): 80 plants in rows along the east bank, from (-95.4, 401) to the corner by the deck, about 500 leaves; three larger plants south of the deck; a low stone edge. The leaves stir in a light breeze.
- Check:
  - Best across the water from the glass on Hippo Trail, near (-105.5, 406), and close by from the wire deck at (-80.3, 413).
  - `tests/zoo-elephant-ears.cjs`: every leaf hangs at least 9 cm above the water when still, and more than a metre clear of the path.
  - 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: the bank of leaves, its place beside the deck, the stone edge and the larger plant.
- Estimates: the kind (they look like taro or a close relative; the zoo doesn't name them), how far the bank runs past the photo's edge, its depth, the leaf sizes, the breeze, and that it stays this full in winter.
- Not shown: the darker leaf veins, and the deck's floor reaching out over the water as it does in the photo.
