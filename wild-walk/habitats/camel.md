# The camels

Behaviour notes for the two camels (`camelActor`, `camelKush`, `camelLife` in `wild-walk/life.js`; yard in `areas.js`). Before this file they already paced and knelt ("kushed") to rest. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| C1 | San Diego Zoo Wildlife Alliance Library fact sheet "Camels" (extant camels), Behavior & Ecology: "Browse or graze 6-8 hours and chew cud another 6-8 hours each day"; Locomotion: "Normal gait is a 'pace'". | Last Updated 2026-09-22 | https://ielc.libguides.com/sdzg/factsheets/extantcamels/behavior |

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
