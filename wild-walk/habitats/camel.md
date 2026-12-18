# The camels

Behaviour notes for the two camels (`camelActor`, `camelKush`, `camelLife` in `wild-walk/life.js`; yard in `areas.js`). Before this file they already paced and knelt ("kushed") to rest. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| C1 | San Diego Zoo Wildlife Alliance Library fact sheet "Camels" (extant camels), Behavior & Ecology: "Browse or graze 6-8 hours and chew cud another 6-8 hours each day"; Locomotion: "Normal gait is a 'pace'". | Last Updated 2026-09-22 | https://ielc.libguides.com/sdzg/factsheets/extantcamels/behavior |
| C2 | Same fact sheet, Behavior & Ecology, Smell and scent marking: "Male rubs back of head against shoulders (occipital gland)"; "Secretions tend to excite males". | read 2026-12-17 | https://ielc.libguides.com/sdzg/factsheets/extantcamels/behavior |

## Changelog
### 2026-12-17: chewing the cud
- Before:
  - A kushed camel bobbed its head slightly, called "chewing".
  - It had no jaw. Standing camels did nothing with their mouths.
- Change:
  - Added a lower jaw under the muzzle.
  - Whenever a camel is lying or standing about (not walking or grazing), it chews cud (C1).
  - The jaw swings round and side to side about once a second, ±0.14 rad sideways.
  - Every 25-40 s it pauses about 2.5 s, as if swallowing and bringing up a fresh bolus.
  - The old head bob is gone.
- Check:
  - Front close-ups at the two ends of the stroke show the jaw swung left and right (±0.13 rad).
  - From path points 12.8-20.8 m away the swing is visible zoomed in. At normal view it is a small movement at that distance.
  - Over 240 s the camels were chewing in 68% of samples.
  - A first build never chewed while kushed: the rest runs in the roamer's "graze" mode. Fixed.
  - Frame rate was 60. The route check passed.
- Estimates:
  - The sideways grinding stroke (how camelids chew; not stated in C1), the rate, the pauses.
  - That they chew whenever they rest. The 68% share is higher than C1's daily split, since our camels stand about a lot.

### 2026-12-18: the male rubs the back of his head on his hump
- Source: C2.
- Before: the camels paced, grazed, kneeled and chewed the cud, but never scent-marked.
- Change (`camelKush` and `camelLife`):
  - The first camel is taken to be the male.
  - When he stops and doesn't kneel, there is a 1-in-4 chance, at most once every 3-6 minutes, that he throws his neck up and back.
  - The back of his head lies against the front of his hump and rubs there, side to side, for 6-10 s. Then the head comes down and he walks on.
- Check:
  - The first rub came 37 s into the run.
  - From the nearest clear path point (15 m away), the head is clearly thrown back onto the hump, unlike the head-forward stance before.
  - Close view: the head sits above the front of the hump.
  - Frame rate was 60. The route check passed. Earlier runs timed out only while the machine was overloaded.
- Estimates: which camel is male, how often, how long, the stroke. The rutting displays (head held high, "blo-blo-blo" cry, spitting cud) are not shown.
