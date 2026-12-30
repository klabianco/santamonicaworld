# Koala Center: the koalas

Behaviour notes for the koalas in `wild-walk/life.js` (Koala Center section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| K1 | SDZWA fact sheet "Koala", Physical Characteristics: males have a "large sternal gland on chest", females "no sternal gland"; males "bellow more frequently than females"; the hind foot's fused second and third toes are "used as comb to keep fur groomed". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/koala/characteristics |
| K2 | Same fact sheet, Behavior & Ecology: "Males also use sternal gland on chest to leave chemical signals, mostly at the base of trees" (Tobey et al. 2009); "males at least 4 years old"; "most frequent during breeding season". Adults spend "about 19-20 hours/day sitting, sleeping". Posture: "Hot day - limbs extended, dangle on either side of tree"; "Cold, wet windy day - arms folded against chest, legs drawn against belly". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/koala/behavior |
| K3 | Same fact sheet, Behavior & Ecology: "Posture changes help with body temperature regulations (Lee & Martin 1988) Hot day - limbs extended, dangle on either side of tree; Cold, wet windy day - arms folded against chest, legs drawn against belly". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/koala/behavior |
| K4 | San Diego Zoo page: "Koala joeys learn to eat eucalypt leaves on their own gradually. At first the joey goes after leaves with its mouth. Its early attempts look like a game of bobbing for apples, with its nose getting in the way and pushing the leaves out of reach! Fortunately, joeys keep trying until they are successful." Also: "the joey climbs onto its mother's back and holds on with strong hands and feet". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/koala |
| K5 | "Who Are You Calling 'Bear'?": the feet have "a double toe: one with a claw for grooming and one with no claw, for gripping". | 2018-01-12, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/2018/01/12/who-are-you-calling-bear |
| K6 | K4's page, Fun Facts: "Koalas keep their coat clean by using a grooming claw rather than licking the coat." Fact sheet, Behavior & Ecology: koalas at the San Diego Zoo spent 1 to 4 hours a day feeding, with the "remainder of active time grooming, moving between trees, social activities" (Jackson 2007). | undated / 2026-01-14, read 2026-12-30 | https://animals.sandiegozoo.org/animals/koala |

## Changelog
### 2026-12-16: the male scent-marks at the foot of a tree
- Before: koalas changing trees walked straight to the next trunk and climbed.
- Change: the first koala without a joey is the male. When he reaches a new tree, about two times in three he first stands up against the foot of the trunk and rubs his chest up and down on the bark for ~4 s (K1, K2), then climbs.
- Check: a test run made the male change trees. A close view at the trunk base shows him upright against the bark, arms up, sliding up and down. From the Koala stop at that moment he was hidden behind a pillar of the viewing walkway; it reads when he is between pillars. No new meshes. The route check passed.
- Estimates: which koala is the male, how often, the rub's length and motion. Breeding-season timing is not modelled (K2 says marking is most frequent then).
- Open: the weather postures in K2 (limbs dangling on hot days, curled tight on cold windy ones) would need the game's weather or temperature, which the zoo doesn't have yet.

### 2026-12-18: sleeping posture by warmth
- Source: K3.
- Before: a sleeping koala always held the same pose, arms and feet forward against the fork. This was parked earlier for lack of weather.
- Change (`koalaTemp`, in `koalaLife`'s sleep branch):
  - There is still no weather, so the visitor's clock and season stand in for it.
  - Warm afternoons (May-October, 11:00-16:00): the arms hang down and out either side of the branch, and the legs dangle.
  - Cool winter mornings and evenings (November-April, before 10:00 or from 16:00): the arms fold in against the chest and the feet draw up.
  - Other times: the usual pose.
  - The change eases in over a few seconds. On waking, the sideways angles ease out.
- Check (test clock switched between December 13:30, July 13:30 and December 08:30):
  - In close views the three poses read clearly: usual; arms and legs hanging; arms folded and feet drawn up.
  - From the nearest clear path point (7.5 m), the koala in its fork shows the folded winter pose.
  - All four koalas switched. Frame rate was 60. The route check passed.
- Estimates: the months and hours standing in for weather, the angles. No real temperature, wind or rain.

### 2026-12-29: the joey bobs for leaves
- Source: K4. About koala joeys in general, not a named joey.
- Before: the joey rode on its mother's back and looked about. It never ate, and from the front she mostly hid it.
- Change (`joeyBob`): sometimes, when its mother eats, the joey climbs out onto her shoulder and she holds a second sprig by it. It lunges three times with its mouth and its nose knocks the sprig away. The fourth try works and it chews for about 4 s, then climbs back. 13 s in all.
- Check:
  - 50 simulated minutes: 19 meals, 77-259 s apart. Before: none.
  - From the rail 4.3 m away the joey shows beside her head. Closer to her left side the lunges are clearer. My first version kept it behind her head, out of sight.
  - She sometimes changes trees, and is then farther off (6.6 m).
  - 60 fps, no page errors. `tests/zoo-hoof-primates.cjs` checks three misses, that the leaves stay at its mouth while it chews, and that it settles back.
- Estimates: that she holds the sprig for it (K4 doesn't say how the leaves are reached), three misses, all timings, how often.

### 2026-12-30: combing with the grooming claw
- Source: K1, K5, K6. About koalas in general, except K6's note on how the zoo's koalas spend their day.
- Before: a stiff hind leg waggled in the air in front of the belly for 2-3 s and touched nothing.
- Change (`koalaGroom`): the hind legs now bend at the knee, and two claws sit side by side on the joined toes. The koala lifts one hind foot and combs its side, then tips its head down to the foot and combs behind the ear in two bouts, eyes half shut. 11 s in all. It uses the foot nearer the path; the mother always uses the side away from her joey.
- Also fixed: a koala's left foot kept its sleeping position after it woke.
- Where to stand: the Koala Center veranda rail at about (84.8, -24.9), 4.3 m from the mother and joey.
- Check: `tests/zoo-koala-groom.cjs`, six seeds, four koalas for 40 minutes: claws at the fur in both places, no jumps, foot back in its seat afterwards.
- Estimates: which spots it combs, the order, the head tilt and half-shut eyes, the stroke rate (about 4 a second), how long and how often.
