# Basecamp's Desert Dunes: the burrowing owl

Notes for the owl on its post in `wild-walk/life.js` (`burrowingOwl`), placed by `desertDunes` in `areas.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| O1 | SDZWA fact sheet "Western Burrowing Owl": "Total Length 19–25 cm"; "Long legs"; "Light colored stripe above eyes"; "Primary activities ... are scanning for threats (vigilance behaviors), resting, perching, and preening"; "Key visual displays include bowing/bobbing"; "Very active during daytime hours, especially compared to other owl species". | last updated 2026-09-29 | https://ielc.libguides.com/sdzg/factsheets/western-burrowing-owl |
| O2 | O1's Behavior page: "Hold wings away from body and puff feathers to appear larger"; "Bend forward, then stand up straight in the presence of a predator or perceived threat". O1's summary describes the "bluff posture" with "drooping and tilting wings forward". | last updated 2026-09-29 | https://ielc.libguides.com/sdzg/factsheets/western-burrowing-owl/behavior |
| O3 | San Diego Zoo page: "To show excitement or distress, they head bob"; displays to burrow mammals by "spreading wings slightly"; "make a hissing or rattling noise" when threatened. | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/burrowing-owl |

## Changelog
### 2026-12-16: the owl is real size and alive
- Before: a frozen owl about 48 cm tall on the post, twice real size, with a single eye.
- Change:
  - Now about 22 cm (O1), on long pale legs, with a pale breast, light stripes over the eyes (O1), yellow eyes and a small grey bill.
  - It faces the path and watches about, snapping its head round to a new direction every few seconds (O1 vigilance).
  - Now and then it bobs up and down several times (O1 "bowing/bobbing").
  - Sometimes it preens its breast and shoulder for a few seconds (O1).
- Check:
  - Zoomed views from the path show old and new side by side, plus the bob and the preen.
  - In 90 s: 29 head turns, one bob caught, and preening about 10% of the time.
  - From the path at eye level the owl is now small on its post, as a real one is.
  - It adds 2 moving parts. The route check passed.
- Estimates: how far the head turns (up to ~90° each way), how often it bobs or preens and the timing, the plumage pattern and eye colour (eye colour is not in O1).

### 2026-12-29: the owl bluffs at the prairie dogs
- Source: O2, O3. About burrowing owls in general, not this bird.
- Before: its wings were part of its body and could not open. It only bobbed.
- Change (`owlBluff`): every 2-4 minutes, for 9 s, it turns toward the nearest prairie dog, puffs up, holds its half-open wings out, drooping and tilted forward, and bobs deeply. Then it folds up again.
- Check:
  - two runs of 25 simulated minutes: 8 and 10 bluffs, 119-220 s apart. No sudden jerks.
  - From the railing 2.3 m away the open wings show through the mesh. A zoom shows the barred feathers.
  - 60 fps before and after, no page errors. `tests/zoo-display.cjs` checks that it stays on the post, the wing tips clear it, and it folds back to the same shape.
- Estimates: that a prairie dog sets it off here, how often, how long, how far the wings open, the wing pattern. The hiss is left out: Wild Walk has no sound.
