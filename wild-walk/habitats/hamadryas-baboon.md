# Africa Rocks: the hamadryas baboons

Behaviour notes for the hamadryas baboons (`baboonActor`, `baboonTroop` in `wild-walk/life.js`; yard and troop in `areas.js`). The troop already groomed, sat on the rock piles and foraged before this file. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| B1 | San Diego Zoo Wildlife Alliance Library fact sheet "Hamadryas Baboon", Behavior & Ecology, aggression between males and females (after Kummer 1968b, Abegglen 1984): "Toward females to maintain her presence within the OMU"; "Initiated when female strays too far away"; "Displays (in order of escalation): Staring with raised brows, Loud vocalization, Hitting gently on hands or head, Neck biting". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/hamadryasbaboon/behavior |

## Changelog
### 2026-12-17: the male calls a straying female back with a stare
- Before: females roamed the yard freely, whatever their distance from the males.
- Change:
  - Every 40-100 s each hamadryas male checks the females he is the nearest male to.
  - If one is 7-25 m off and roaming, he turns square to her, sits and stares with his head up for 5-7 s (B1's first display).
  - She hurries back (1.5 m/s) to a spot 1.6-3.2 m from him and sits foraging there for 20-45 s.
  - Only the mildest display is shown. No calls, hitting or neck bites.
- Check:
  - The first herding came 41 s into the test.
  - The male's facing was within 0.01 rad of the female.
  - From a path point 20 m away, the silver male, the returning female and the troop are all in view over the wall.
  - She arrived within about 4 s.
  - Frame rate was 60. The route check passed.
- Estimates: how far is "too far", how often he checks, her speed and how long she stays. "Raised brows" (pale eyelids) are not modelled; the head simply lifts.
