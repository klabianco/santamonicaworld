# Condor Ridge: the California condors

Behaviour notes for the two California condors (`kind 'cal'`, `perchFlier` in `wild-walk/life.js`; the aviary and perches are set up in `areas.js` `eagleTrail`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| C1 | San Diego Zoo Wildlife Alliance Library fact sheet "California Condor", Behavior & Ecology. Gathering the Sun: "During the morning hours, California Condors are often observed with their wings open, oriented towards the sun. This is thought to help dry their feathers and warm their bodies after cool nights." Activity Cycle: "Before flying ... Preen; Extend wings in the morning sun; Dry feathers"; "Begin foraging by mid-morning". | Last Updated 2026-05-01 | https://ielc.libguides.com/sdzg/factsheets/californiacondor/behavior |
| C2 | C1's page, Social Interactions: "Adult breeding pair members engage in mutual preening (Finkelstein et al. 2015a)"; "Intertwine necks, rub heads, nipping"; "Condors commonly interact at close range (often without aggression)". | Last Updated 2026-05-01, read 2026-12-29 | as C1 |

## Changelog
### 2026-12-17: wings open to the morning sun
- Before: a condor spread its wings for 5-15 s now and then at any hour, facing its usual direction.
- Change:
  - Morning means the sun is low in the east: altitude 0.03-0.6 rad, east of north-south. Without a sun position it falls back to 7:30-10:30.
  - In the morning, most rests (80%) end with the condor turning on its perch to face the sun and holding its wings open for 40-120 s (C1).
  - It flies between perches less then.
  - Afternoons are unchanged.
- Check:
  - Clock set to 8:30: the two condors had their wings open 68% and 80% of a 2-minute sample, turned toward the morning-sun direction.
  - Clock set to 13:30: 0% and 0%.
  - Eye level from a path point 15.7 m away: the condor on the low rock perch shows with its wings spread, partly behind a building edge. The nearest path point (10.5 m) looks into a rock wall.
  - Frame rate was 60. The route check passed.
- Estimates:
  - The hours and how long a spread lasts.
  - How much less they fly.
  - Facing the sun with the chest rather than the back: C1 says only "oriented towards the sun".
  - The Andean condors and eagles (same code) are unchanged.

### 2026-12-29: the two condors preen each other
- Source: C2. About condors in general; nothing found says these two are a pair.
- Before: they always sat on separate perches and never met. The head sat straight on the body, with no neck to move.
- Change (`condorPose`, `condorNeck`): every 2.5-5 minutes, when neither is sunning or flying, one flies in beside the other on the low rock nearer the path. They turn to face each other. One nibbles through the other's neck while it bows its head, they rub heads with necks crossed, then they swap. After 27 s the guest flies off. The bare neck shows only while it is stretched out.
- Check:
  - 50 simulated minutes at 13:00: 13 meetings. Before: none.
  - From the path 10.5 m away the heads together can be seen between the aviary posts. The first version used the other rock, where a building hid one bird.
  - 60 fps before and after, no page errors. `tests/zoo-birds.cjs` checks that the bill reaches the neck, that they keep apart, and that nothing jumps.
- Estimates: that these two are a pair, how often, how long, the order, the neck's length and colour.
- Not shown: nipping. In the morning they mostly sun themselves instead, so they meet less.
