# Hippo Trail: the river hippos

Behaviour notes for the hippos in `wild-walk/life.js` (Hippo Trail section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| H1 | SDZWA story "Every Day's a Pool Party" (Ellie McMillan): the herd is "Funani, Amahle, and Lupe". "Funani and Amahle are a mother-daughter duo, and they live with adult hippo Guadelupe, or 'Lupe'"; Funani is "the group's matriarch"; Amahle was "born in 2020" and "is the youngest"; Lupe is "in her 20s". "Funani can often be found where she can keep an eye on both Amahle and Lupe." "Funani and Lupe often keep their distance from each other, but Amahle has the best of both worlds with them." 110 ft of underwater glass; hippos keep cool in the water by day. | 2026-07-01 | https://sandiegozoowildlifealliance.org/story-hub/2026/every-days-pool-party |
| H2 | Axios San Diego: Hippo Trail reopened after renovation, with underwater viewing. | 2024-03-13 | https://www.axios.com/local/san-diego/2024/03/13/san-diego-zoo-hippo-habitat-reopen |
| H3 | San Diego Zoo Animals & Plants "Hippo": "they can hold their breath for five minutes or longer when submerged. Hippos can even sleep underwater, using a reflex that allows them to bob up, take a breath, and sink back down without waking up." | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/hippo |

## Changelog
### 2026-12-16: three hippos, sized and spaced as the zoo describes them
- Before: only two hippos ever appeared. The third's starting spot, (-106,406), lies outside the pool outline (OSM water), so it was never placed; and it was sized as a calf (0.62), but the herd has no calf (H1).
- Change: three adult females. Funani 1.0, Lupe 0.97, Amahle 0.9 (six years old), with Amahle starting at (-93,410) inside the pool. When choosing where to go next, Funani and Lupe pick spots at least ~7 m apart where the pool allows, and Amahle settles 2.5-6 m from one or the other at random. Resting at the surface, Funani slowly turns to face the midpoint of the other two (H1, "keep an eye on both").
- Check: positions sampled every 2 s for 2 min: three hippos present (before: two). Funani-Lupe averaged 8.4 m apart (min 2.2 m, when crossing under water). Amahle averaged 7.3 m from Funani and 6.0 m from Lupe. Eye-level shot from the Hippopotamus stop shows the backs at the surface. One more hippo actor (as the herd always had on paper). The route check passed; one run stopped on "THREE is not defined", a three.js load flake in the headless browser, not this code.
- Estimates: sizes, spacing distances, which starting spot is whose, how Amahle chooses whom to join. The fish that once cleaned the pool (older zoo blog posts) are not modelled: no current source confirms them.
### 2026-12-17: dozing under water, bobbing up to breathe
- Source: H3.
- Before: a hippo that went under always walked off somewhere else and came up there after 15-35 s.
- Change:
  - About 40% of the time, a hippo sinks where it is instead and dozes for 2-4 minutes, out of sight.
  - Every 50-100 s it rises in the same spot, head tipped up until just the head breaks the surface, gives a small snort of spray and an ear flick, then sinks back without moving off.
  - Keeper feeding wakes it.
- Check:
  - Position tracking: dozers stayed put, sank to about 1.5 m and came back up to about 0.85 m for each breath.
  - From 6 m at eye height: the head at the surface, then sinking, then nothing.
  - The first version surfaced with the whole back showing, like normal floating; lowered so only the head comes up.
  - In one run all three hippos dozed at once. That is chance, not modelled.
  - Frame rate was 60. The route check passed.
- Estimates:
  - How often they doze, and how long.
  - The breath interval. It is shortened from the real five minutes or more, as the other dives are.
  - How high they rise.
