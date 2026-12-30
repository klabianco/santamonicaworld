# Blue-eyed black lemurs (Madagascar Forest, Africa Rocks)

Notes for `blueLemurActor`, `partyRock`, `partyRockPlace` and `bluesBrothers` in `wild-walk/life.js`. New on 2026-12-30. `madagascarForest` in `areas.js` calls them.

## What you see

- Two coal-black lemurs with bright blue eyes on a flat-topped rock at the end of the Madagascar Forest nearest the waterfall: Aykroyd and Belushi, the "Blues Brothers".
- They sit side by side and look about.
- They scent-mark together: each goes to an end of the rock, leans down and slides its wrists over the stone, tail in the air.
- They nap in a pile. Aykroyd curls up first, then Belushi climbs onto his back and both shut their eyes.
- Best view: from the path near (-77, 5).

## Verified

- [San Diego Zoo, "What A Rockin' Year It's Been!"](https://sandiegozoowildlifealliance.org/story-hub/2018/10/24/what-a-rockin-year-its-been) (2018-10-24), by their keeper: the "Blues Brothers" can be seen "rocking the day away on what I call their party rock, at the lower end of the south exhibit near the waterfall"; they "often stick together for their hijinks, like simultaneously scent-marking the rocks or taking naps on top of each other".
- [ZOONOOZ, "For the Love of Lemurs"](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/for-the-love-of-lemurs) (2017): both are males; they rub their wrists and hands on perches to spread their scent; males turn completely black.
- [SDZWA Library fact sheet](https://ielc.libguides.com/sdzg/factsheets/blue-eyed_black_lemur/characteristics): head and body 39-45 cm, tail 51-65 cm and often carried up in a slight S; slender muzzle; crest of hair on a male's forehead; bare ears without tufts; blue eyes. They huddle with tails round each other.
- OpenStreetMap places the Africa Rocks waterfall at (-105, 9) in game metres, so the rock is at the west end.

## Estimated

- The rock's exact spot, size and shape. The photos in the two stories no longer load, so none was used.
- Who lies underneath, and all timings.
- Whether the pair still lives here in 2026. The newest story found that names them is from January 2020, which spells the name "Akroyd".

## Checks

- `tests/zoo-blues-brothers.cjs` follows them for 14 minutes and into the night: nothing jumps, legs keep their length, they stay on the rock, and Belushi climbs on only when Aykroyd is lying down.
- Before and after views, frame rate and page errors were checked in the standalone preview, not the full game.
