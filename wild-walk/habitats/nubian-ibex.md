# Gelada yard: the Nubian ibex

Behaviour notes for the four Nubian ibex sharing the gelada yard: two on the boulder tops (`klipspringers` in `wild-walk/life.js`, called from `areas.js` with `ibexActor`) and two on the yard floor (`ibexBed`, `ibexRest`, `ibexRise`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| I1 | San Diego Zoo Wildlife Alliance Library fact sheet "Nubian Ibex", Behavior & Ecology, Activity Cycle: "Crepuscular"; "Peak activity prior to c. 09:00"; "Rest and bed down in the heat of the day"; "Climb steep canyon walls to shelter among crevices and ledges"; "Re-emerge at dusk". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/nubian_ibex/behavior |
| I2 | San Diego Zoo Wildlife Alliance, ZOONOOZ story "Rock On", on the ibex in this yard: "They nap under rocky overhangs and even stand up on their hind legs, carefully balancing, to nibble leaves from the trees in the exhibit." | 2018-07-09 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |

## Changelog
### 2026-12-29: standing up to nibble leaves
- Before: the two floor ibex only walked, grazed, looked about and lay down.
- Change (I2): the floor pair now walk to a low tree near the west rail, face a hanging bough, rise on their hind legs, sway a little to balance while they nibble for 9-17 s, and drop back to four feet (`ibexRear`, `ibexBrowse`, `ibexToTree`). Not during the midday rest. The tree is new (`ibexTree`, `ibexCrown`, `IBEX_TREE`), and the ibex walk around it.
- Verified: the behaviour, in this yard, in the Zoo's own words.
- Estimates: the tree, its place, shape and leaves (I2 names no species); which ibex do it; how often (40-90 s after the last time, plus the walk); how long; the pose (about 64 degrees), the sway and the front legs hanging. I2 is from 2018, and today's group may differ.
- Check:
  - Eye level from the path at (-1, -23), about 6 m away, nothing in front of the tree.
  - Test in `tests/zoo-stock.cjs`: hind soles stay on the ground, lips reach the twigs, no jump between frames, back on four feet at the end.
  - Three simulated 20-minute runs: 5-9 times for each ibex. An earlier version could stall when the other animal stood in the way; now it tries another place near the tree.
  - 60 fps before and after, no page errors. Checked in the standalone preview, not the full game.
- Not done: the boulder pair don't browse. The leaves don't get used up.

### 2026-12-17: bedding down in the heat of the day
- Before:
  - The boulder ibex stood and hopped between boulders at all hours. The klipspringers' midday rest skipped them.
  - The floor ibex walked and grazed all day.
- Change: from 11:00 to 15:00 on the visitor's clock (the klipspringers' hours) all four bed down (I1).
  - Boulder ibex: lie on their boulder tops, legs folded and the body sunk by the same share of leg length as the klipspringers. They don't hop.
  - Floor ibex: lie where they stop for 2-5 minutes at a time. They stand up (1.4 s) before walking on.
- Check:
  - Clock at 13:15: all four lying (body lowered 0.44 m).
  - Clock at 9:15: all four standing.
  - Eye level from the path at 13:15: a lying ibex behind the boulders at 8.6 m and 27.6 m. At 9:15, a standing ibex at 7.3 m.
  - Frame rate was 60. The route check passed.
- Estimates: the hours, how long each lie-down lasts, the pose. The dusk re-emergence is covered by the 15:00 end.
