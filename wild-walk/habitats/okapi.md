# Okapis

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| O1 | SDZWA fact sheet "Okapi", Behavior & Ecology, Territorial Behavior: "Mark territory by rubbing necks on trees". It also lists "Social grooming common in managed care" and play ("the pooky (head low and forward, rapid tail wags)"). | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/okapi/behavior |
| O2 | SDZWA fact sheet "Okapi", Physical Characteristics: "Dark-bluish colored" tongue that "can be extended 25 cm beyond snout to groom whole body, even wiping the eyes, cleaning the ears and nostrils". | updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/okapi/characteristics |
| O3 | San Diego Zoo Animals & Plants, "Okapi": "An okapi's dark tongue is long enough to reach its eyes and ears"; "An okapi's ears can rotate independently, so they can listen for sounds both in front and behind." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/okapi |
| O4 | The O1 page, Locomotion: "Pacing gait ... foreleg and hindleg move forward together, followed by legs on other side". | updated 2026-01-14, read 2026-12-29 | same as O1 |

## Changes

### 2026-12-17: rubbing necks on trees, and okapis no longer freeze face to face
- Source: O1.
- Before:
  - The okapis walked, browsed, looked about and washed their eyes with their tongues. They never used the yard's trees.
  - Separately: once the two came within about 2 m facing each other, both froze for good. The live site at 3d8fdd3 does this too; seen in a 3-minute check.
- Change:
  - The 6 yard trees built in areas.js are now recorded (OKAPI_TRUNKS).
  - On the first walk, each yard tree within 14 m of a path is tested with a sight line from 1.6 m above the nearest path point. Only trees with a clear view are used.
  - About 1 in 7 walks goes to one of those trees. The okapi stands side-on to the path with the trunk on its far side and presses the side of its neck against the bark. For 5-9 s it rubs, sliding the neck up and down with a slow rocking of the body.
  - The freeze fix is in the shared roamer, so it applies to every roaming animal. The check for "another animal ahead" now looks along the direction the animal wants to walk, not the way it happens to face. That lets either animal turn away.
- Check:
  - After the fix, both okapis kept wandering for 3 minutes.
  - A rub seen from a path point 7.1 m away reads plainly: okapi broadside, neck against the trunk behind it.
  - The first version also used trees at the back edge, where a trunk and boulders hid the neck. The nearest clear view of that rub was 25 m away. That's why the sight-line test was added.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the rocking motion.

### 2026-12-17: lying down to rest
- Source: the same fact sheet, Activity Cycle: "Feeding peaks at mid-morn and late afternoon. 30-50% of the day spent resting".
- Before: the okapis never lay down; they walked, browsed, looked about, rubbed and groomed.
- Change:
  - At some stops an okapi folds its legs under it, front first, and lies down with its neck up for 2-5 minutes.
  - Its head still turns and its tongue still washes an eye now and then. Then it stands and walks on.
  - Between the feeding peaks (11:30-15:00 on the visitor's clock) about a third of stops end this way. At other hours, about one in ten.
- Check:
  - Test clock set to 12:30. The first okapi lay down 21 s into the test, forelegs folded 1.55 rad.
  - The close view shows it lying with its neck up among the plants.
  - From the nearest clear path point (28.1 m) it shows through the glass, lying beside a standing one.
  - Frame rate was 60. The route check passed.
- Estimates: the midday hours, how often, how long, the pose. The fact sheet's play ("lie and rise ... may roll on side") is not modelled.

### 2026-12-29: a tongue that reaches, ears that turn, and a pacing walk
- Sources: O2, O3, O4.
- Before: the tongue was a short straight stub that stopped 35 cm from the eye. The ears never moved. The legs moved in diagonal pairs.
- Change:
  - The tongue is now a chain of 8 short pieces along a curve. It comes round the cheek and wipes up over the eye, four licks at a time. The last two run on toward the ear.
  - An okapi finishes washing before it walks on. Before, it could break off after a second.
  - Each ear turns by itself, forward, sideways or back, with an occasional flick. Now and then both face forward.
  - The two legs on one side now swing together.
- Check:
  - The tongue's tip passes 2 cm from the centre of the eye and 11 cm from the base of the ear.
  - In 15 simulated minutes the ears pointed clearly different ways about half the time.
  - From the path, 6-14 m away, the ears and striped legs show but the tongue is small. It is best seen when an okapi stops near the rail.
  - 60 fps, no page errors. `tests/zoo-hoof-primates.cjs` checks the tongue and ears.
- Verified for the species: the tongue's colour and reach, the separate ears, the pacing gait.
- Estimates: how often and how long it washes, the curve, the tongue's thickness, the timing and angles of the ears.

The yard is shared with black duikers since 2026-12-30: see black-duiker.md.
