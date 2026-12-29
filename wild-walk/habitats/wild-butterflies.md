# Wild butterflies

Notes for `butterflyLife` in `wild-walk/life.js` and the firespike flowers in `fernFirespike` (`areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| WB1 | San Diego Zoo, "Botanical Tours: Fern Canyon" brochure, stop 12, Firespike: "Upright panicles of bright red, waxy flowers bloom from late summer through winter"; "Its red flowers attract hummingbirds and butterflies." | PDF created 2021-07-20 | See FC1 in fern-canyon.md |
| WB2 | San Diego Zoo, "Monarch Butterfly": "A butterfly's tongue is called a proboscis. The tube-like structure acts like a straw as they suck nectar and water, and curls into a spiral when not in use." | undated, © 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/monarch-butterfly |

## Changelog
### 2026-12-29: butterflies drink from the firespike
- Before:
  - They landed on nothing, 35 cm above the ground, and dropped up to 1.46 m in one frame to do it.
  - At rest the wings hung below the body.
  - The firespike's flowers were a few thick tubes, some buried in the leaves. The shrubs did not come back after a visitor walked away and returned.
- Change:
  - Near the firespike, most trips end at a flower (WB1). The butterfly lines up along the tube, closes its wings over its back, uncurls its tongue into the flower (WB2), drinks for 7-18 s, and usually moves to one close by. One butterfly to a flower.
  - Elsewhere they settle on open ground 1.5-5 m from the path, wings opening and closing slowly.
  - Each panicle is a thin stem ringed with small red tubes, standing clear of the leaves. The shrubs are rebuilt when a visitor returns.
- Check:
  - 10 simulated minutes on the trail: about 110 drinks among five butterflies.
  - Seen from the trail 2-3 m away, the orange wings show on the red spikes. The tongue is 2 cm long and as thin as thread, so it only shows close up.
  - 60 fps before and after, no page errors. `tests/zoo-butterflies.cjs` checks the landing, the wings, and that the tongue reaches the flower.
- Estimates: which kinds visit, how often and how long, the wing rhythm, the number and size of the flowers, and resting on the ground.
- Still open: no other flowers in the zoo are used yet. The brochures say aloes "are a boon to birds and insects" but do not name butterflies.
