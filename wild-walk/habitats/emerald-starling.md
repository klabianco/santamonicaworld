# Scripps Aviary: the emerald starlings

Notes for `emeraldStarlingActor`, `starlingGloss` and `starlingFlock` in `wild-walk/life.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| ES1 | SDZWA Story Hub, "Flying Colors": "Their metallic-green crown, back, wings, and tail" with "rich metallic-purple ear coverts, cheeks, and underparts"; "Microscopic layers in the feathers scatter and reflect light, so the birds do not rely solely on pigments for their color"; "Catch a glimpse of them in Scripps Aviary and Gorilla Tropics." | 2026-11-17 | https://sandiegozoowildlifealliance.org/story-hub/2026/11/17/flying-colors |
| ES2 | Wikipedia, "Emerald starling": about 21 cm long; black bill and legs; "feeds on figs, Haronga berries and other fruit, seeds, ants and other small insects". | read 2026-12-29 | https://en.wikipedia.org/wiki/Emerald_starling |
| ES3 | Oregon Zoo, "Emerald starling": lives in flocks of 15 to 20. | read 2026-12-29 | https://www.oregonzoo.org/animals/emerald-starling |

## Changes

### 2026-12-29: feathers that change with your angle
- Before: Scripps had only flat-coloured generic starlings, one or two at a time.
- Change:
  - Five life-size emerald starlings hop about a patch beside the lower walk, pecking at fallen figs. Every half minute or so they fly up to a low branch together, sit in a row, and drop back down.
  - The green is not a fixed colour. It is bright where a feather reflects the sky, dark where it reflects the ground, and slides from green to blue toward the edges. In sun it also glints. Walk past, or wait for a bird to turn, and it changes.
- Check:
  - From the lower walk near the waterfall, about 3 m away and looking down.
  - About 60 fps before and after, no page errors. `tests/zoo-starlings.cjs` follows the flock for 10 simulated minutes. The feather shader itself is checked only by eye.
- Verified: the species in this aviary, its colours, and that the shine comes from light on feather layers (ES1); figs as food (ES2); flocking (ES3).
- Estimates: five birds, the patch and branch, figs lying on the ground here, feeding on the ground, every timing, and exactly how the colour shifts with angle (green toward blue).
