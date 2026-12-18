# Koala Center: the koalas

Behaviour notes for the koalas in `wild-walk/life.js` (Koala Center section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| K1 | SDZWA fact sheet "Koala", Physical Characteristics: males have a "large sternal gland on chest", females "no sternal gland"; males "bellow more frequently than females"; the hind foot's fused second and third toes are "used as comb to keep fur groomed". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/koala/characteristics |
| K2 | Same fact sheet, Behavior & Ecology: "Males also use sternal gland on chest to leave chemical signals, mostly at the base of trees" (Tobey et al. 2009); "males at least 4 years old"; "most frequent during breeding season". Adults spend "about 19-20 hours/day sitting, sleeping". Posture: "Hot day - limbs extended, dangle on either side of tree"; "Cold, wet windy day - arms folded against chest, legs drawn against belly". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/koala/behavior |
| K3 | Same fact sheet, Behavior & Ecology: "Posture changes help with body temperature regulations (Lee & Martin 1988) Hot day - limbs extended, dangle on either side of tree; Cold, wet windy day - arms folded against chest, legs drawn against belly". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/koala/behavior |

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
