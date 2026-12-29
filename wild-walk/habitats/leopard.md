# The Asian leopards (kopje)

Behaviour notes for the two leopards at the granite kopje (`leopardKopje` in `areas.js`; `leapingCats`, `catLife`, `tigerMark` in `wild-walk/life.js`). Before this file one rested up on the kopje while the other prowled, and they swapped by leaping. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| L1 | San Diego Zoo Wildlife Alliance Library fact sheet "Leopard", Behavior & Ecology: "Rub cheeks against objects, often before spraying"; "Claw trees"; "Scraping ground with hind feet may accompany spraying"; "Rest on ground, under cover, or in trees during the day common". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/leopard/behavior |
| L2 | San Diego Zoo Animals & Plants, "Leopard". Family Life: marking their territory by "scraping at the ground or rolling on it". Conservation, on trail cameras: "the images uncover the secret lives of these cats walking, stalking, and rolling playfully on the ground"; "The Amur leopard, a subspecies living at the San Diego Zoo". | undated, © 2026; read 2026-12-29 | https://animals.sandiegozoo.org/animals/leopard |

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
### 2026-12-29: rolling on the ground
- Before: a leopard on the ground walked, rested, and marked one tree. It stood level on slopes.
- Change (`leopardRoll`, L2):
  - Every two to four minutes, a leopard lying on the ground rolls over onto its back. It rocks from one side to the other two or three times, paws loose in the air, head rubbing and tail swishing. Then it rolls back onto its belly. It lasts 8-13 s.
  - It travels sideways as it turns, as a rolling body does, and only rolls where there is about a metre of clear ground and the other cat won't land on it.
  - Leopards on the ground now lean with the hill.
- Check:
  - 12 simulated minutes at each exhibit: 4-5 rolls, 4-11 m from the path. On the final version the back stays within 3 cm of the ground; a paw can dip 6 cm into it and the head 9 cm.
  - At the Amur leopard's enclosure the roll shows clearly through the mesh from the path. At the Africa Rocks kopje a boulder can hide it.
  - 60 fps, no page errors. New test: `tests/zoo-leopard.cjs`.
- Verified for Amur leopards: they roll playfully on the ground (seen by trail cameras in the wild). Not verified: that this zoo's leopards do it in view.
- Estimates: how often, how long, the pose and the number of turns.
