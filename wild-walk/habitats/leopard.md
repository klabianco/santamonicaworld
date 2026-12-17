# The Asian leopards (kopje)

Behaviour notes for the two leopards at the granite kopje (`leopardKopje` in `areas.js`; `leapingCats`, `catLife`, `tigerMark` in `wild-walk/life.js`). Before this file one rested up on the kopje while the other prowled, and they swapped by leaping. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| L1 | San Diego Zoo Wildlife Alliance Library fact sheet "Leopard", Behavior & Ecology: "Rub cheeks against objects, often before spraying"; "Claw trees"; "Scraping ground with hind feet may accompany spraying"; "Rest on ground, under cover, or in trees during the day common". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/leopard/behavior |

## Changelog
### 2026-12-17: marking the dead tree
- Before: the leopard on the ground only walked and rested. The kopje's dead tree was scenery.
- Change:
  - About one walk in seven, the ground leopard goes to the dead tree from its open side (away from the boulders).
  - It rubs its cheek along the trunk for about 5 s (L1).
  - Six times in ten it then rears up, forepaws on the trunk, and rakes them down the bark ("Claw trees", L1). Then it walks on.
  - The motion is the tiger's (`tigerMark`). `leapingCats` now takes an optional `tree`/`treeAn`, used only by this kopje.
  - It won't leave for the shelf mid-mark.
- Check:
  - With random numbers biased in the test, a mark started.
  - The cat stood 0.97 m from the trunk centre while rubbing, then 0.73 m reared (body pitch -1.05 rad).
  - Side view shows the cheek at the bark, then paws on the trunk.
  - From path points 12.4-13.9 m away the rearing leopard is in view past the boulder.
  - Frame rate was 60. The route check passed.
- Estimates: how often, the rake share, the timing. Spraying and hind-foot ground scrapes (L1) are not modelled. The snow leopards have no tree option set and are unchanged.
