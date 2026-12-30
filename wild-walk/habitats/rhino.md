# Greater one-horned rhino (Urban Jungle)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| RH1 | SDZWA story "Up Close and Personally Inspiring": "Maza, the 5,000-plus-pound greater one-horned rhinoceros"; "The soft (if a bit wet) way his prehensile lip accepts a proffered piece of browse". | 2026-12-29 | https://sandiegozoowildlifealliance.org/story-hub/2026/12/29/close-and-personally-inspiring |
| RH2 | San Diego Zoo rhinoceros page: "Location: Urban Jungle"; the skin "has many folds"; they wallow in mud. | undated, read 2026-12-29 | https://zoo.sandiegozoo.org/animals/rhinoceros |
| RH3 | Wikimedia Commons photo of a rhino low in a murky green pool with a pale rim, back and head above water. | 2006-07-28 | https://commons.wikimedia.org/wiki/File:RhinocerosWaterSDZooJul06.jpg |
| RH4 | Commons photo of an Indian rhino standing at the zoo: folds, studs on shoulder and rump, single horn. | 2007-09-02 | https://commons.wikimedia.org/wiki/File:Sa-indianrhino-2.jpg |
| RH5 | Commons photo of a rhino at a feeder on a black post-and-cable fence, by the road. | 2021-11-23 | https://commons.wikimedia.org/wiki/File:Rhinoceros_eating_San_Diego_Zoo.jpg |
| RH6 | Aerial imagery of the loop yard: a pale-rimmed pool with falling water in the west half, a separate sandy east half. | undated, viewed 2026-12-29 | map imagery |

## Changes

### 2026-12-29: browse and a soak
- Source: RH1 (lip and browse), RH3 (soaking).
- Before: the zoo had no rhino; five kangaroos had the whole loop yard.
- Change (`rhinoActor`, `rhinoYard`, `rhinoWater`):
  - He reaches for a hanging branch, curls his upper lip round it, pulls it free and draws it in as he chews. After about eight branches he walks to the pool and soaks for 30-50 s, then comes back.
  - At night he lies by the barn end.
  - The kangaroos keep to the east half, behind a cable fence.
- Best view: the path north of the yard, near (18.5, 42). In the pool he shows only between the rails, best from near (36, 32.5).
- Check:
  - `tests/zoo-rhino.cjs`: 25 simulated minutes, several seeds. Lip within 12 cm of the branch at every bite, planted feet hold, no jumps, clear of the post.
  - About 60 frames per second before and after, no page errors.
- Estimates: which half of the yard is his, the browse post and its place, pool size and depth, rocks, body size, timings, the night spot, and that the kangaroos share this loop.
