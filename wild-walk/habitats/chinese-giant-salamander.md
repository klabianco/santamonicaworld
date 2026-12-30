# Chinese giant salamander (Cool Critters, Wildlife Explorers Basecamp)

Notes for `andriasActor`, `salamanderTank` and `giantSalamander` in `wild-walk/life.js`. New on 2026-12-30.

## What you see

- Straight ahead as you enter the lower Cool Critters gallery: a long, low tank with one giant salamander, about four feet long, lying still on river stones.
- It is speckled like the stones, with tiny eyes, a wide flat mouth and folds of loose skin along each side.
- Now and then it creeps forward on its short legs, or opens its jaws in a slow stretch.
- Every few minutes its front end rises to the surface. It takes a gulp of air, leaves rings on the water, and sinks back with a few bubbles.
- Best view: in front of the tank, near (194, 466) on the lower level.

## Verified

- [San Diego Zoo Wildlife Alliance press release](https://sandiegozoowildlifealliance.org/story-hub/2022/06/10/san-diego-zoo-and-its-partners-spearhead-conservation-of-critically-endangered) (2022-06-10): the species "can be seen in the lower level of the Cool Critters building", one of six places in the United States to see it.
- [SDZWA Library fact sheet](https://ielc.libguides.com/sdzg/factsheets/chinesegiantsalamanders/behavior) (updated 2026-01-14): rests by day and moves mostly at night; grips and pushes with its feet; "must surface periodically to breathe"; folds between front and hind limbs; four front toes, five hind toes; "yawning" or jaw stretching; animals housed separately; riverbed rocks in their tanks.
- [ZOONOOZ, "Unseen Heroes"](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/unseen-heroes) (2019): the Zoo's three were "about four feet in length".
- [San Diego Zoo animal page](https://animals.sandiegozoo.org/node/538) (undated): "mottled grayish or greenish and brown". Its two photos guided the blotches, the mouth, the folds, the river stones, the blue background and the hanging bamboo.

## Estimated

- Which wall the tank is on, and its size, depth, stones and bamboo. No dated photo of the public tank was found.
- Whether the salamander is still on view in December 2026. The newest source that says so is from 2022.
- All timings. Real trips for air are probably further apart, and a real one may lie still far longer.
- The path it walks and the exact way it rises.

## Sources that disagree

- The animal page says the species absorbs oxygen through its skin. The library fact sheet says it breathes mainly with lungs and must surface. The game follows the fact sheet, which cites its studies.

## Checks

- `tests/zoo-giant-salamander.cjs` follows it for 25 minutes by day and 25 by night: planted feet don't slide, the body keeps its length, and it stays inside the glass and above the bed.
- Before and after views, frame rate and page errors were checked in the standalone preview, not the full game.
