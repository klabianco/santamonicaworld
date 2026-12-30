# Red-collared lemurs (Madagascar Forest, Africa Rocks)

Notes for `collaredLemurActor`, `collaredPlace`, `collaredWall` and `collaredPair` in `wild-walk/life.js`. New on 2026-12-30. `madagascarForest` in `areas.js` calls them.

## What you see

- Pierre and Zaza on a ledge of a tan rock wall, at the end of the Madagascar Forest farthest from the waterfall.
- For about three quarters of the day they sit chest to chest with their arms round each other. Each tail lies across the other's side and back, so the two make a ring. Their eyes close for part of it.
- Now and then the tails let go, then the arms, and they sit a little apart and look about. Then they walk back, rise into each other's arms, and the tails sweep round again.
- After dark they sleep in the hug.
- Best view: from the path near (-51, -17), over the low wall.

## Verified

- [San Diego Zoo, "What A Rockin' Year It's Been!"](https://sandiegozoowildlifealliance.org/story-hub/2018/10/24/what-a-rockin-year-its-been) (2018-10-24), by their keeper: "On most days, you can catch Pierre and Zaza embraced in a full body hug with their tails wrapped around each other, cuddled up on the rock wall in the north exhibit (farthest from the waterfall)." Pierre is the male.
- [San Diego Zoo, "World Lemur Day"](https://sandiegozoowildlifealliance.org/story-hub/2017/10/24/world-lemur-day) (2017-10-24): two red-collared lemurs in the north exhibit, "farthest from the waterfall".
- Looks, from wild photos of *Eulemur collaris* in Madagascar: [a male and partner huddled](https://www.inaturalist.org/observations/138394038) (2013-10-01), with a tail laid over the other's back; [a grey-headed female](https://www.inaturalist.org/observations/164161356) (2014-08-13); [a pair resting](https://www.inaturalist.org/observations/130762583) (2015-04-14).
- [Wikipedia](https://en.wikipedia.org/wiki/Collared_brown_lemur): head and body 39-40 cm, tail 50-55 cm; the male's face and crown are dark grey to black and his cheeks bushier; the female's head is grey; orange-red eyes.

## Estimated

- The wall's exact spot, size and shape. The photos in the zoo's story no longer load, so none was used.
- How the arms and tails lie. The story does not say; a wild photo shows a tail over the partner's back.
- All timings, and that they sleep this way at night.
- Whether the pair still lives here in 2026. No newer zoo story naming them was found.

## Checks

- `tests/zoo-collared-lemurs.cjs` follows them for 12 minutes and into the night, with four random seeds: nothing jumps, limbs and tails keep their length, the tails wrap only after the arms, each tail reaches past the other's chest, and they stay on the ledge clear of the wall.
- Before and after views, frame rate (60 fps) and page errors were checked in the standalone preview, not the full game.
