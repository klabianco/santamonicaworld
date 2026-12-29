# Africa Rocks: the hamadryas baboons

Behaviour notes for the hamadryas baboons (`baboonActor`, `baboonTroop` in `wild-walk/life.js`; yard and troop in `areas.js`). The troop already groomed, sat on the rock piles and foraged before this file. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| B1 | San Diego Zoo Wildlife Alliance Library fact sheet "Hamadryas Baboon", Behavior & Ecology, aggression between males and females (after Kummer 1968b, Abegglen 1984): "Toward females to maintain her presence within the OMU"; "Initiated when female strays too far away"; "Displays (in order of escalation): Staring with raised brows, Loud vocalization, Hitting gently on hands or head, Neck biting". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/hamadryasbaboon/behavior |
| B2 | San Diego Zoo, Hamadryas Baboon page: "Other threat behaviors include tension yawns, during which a baboon's canine teeth are clearly exposed, as well as head bobbing"; "the male hamadryas baboon has a distinctive mantle (mane) of long silvery hair and a bright pink face". | Undated, © 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/hamadryas-baboon |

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

### 2026-12-29: the males yawn to show their fangs, and the troop climbs its rocks
- Before:
  - No baboon could open its mouth, and heads were bare pink or brown balls.
  - Sitting baboons looked up at the sky.
  - Animals that began on a rock kept its height after coming down, so they walked in the air. In 20 simulated minutes the troop spent 22% of its time floating and 7% inside a rock, with jumps of up to 3.6 m in one frame.
- Change:
  - `baboonYawn` (B2): every 45-105 s a sitting male looks toward another male, tips his head back, opens his jaw wide and shuts it, 4.4 s in all. Long upper and lower canines show.
  - Hair on the head, with wide silver cheeks on the males. Sitting animals look ahead, and bow their heads to be groomed.
  - `rockYard`: they walk round the rocks, and go up and down in two leaps by a ledge.
- Check:
  - 20 simulated minutes in the real yard: never inside a rock, off the ground only in mid-leap (0.3%), largest step 0.14 m.
  - A visitor on the path can see about 9 of 14 yawns from within 30 m with a clear line, the nearest from 7.5 m.
  - 60 fps before and after, no page errors. New test: `tests/zoo-baboons.cjs`.
- Estimates: how often and how long they yawn, that the yawn is aimed at another male, the size of the teeth and hair, the footholds and speed of the leaps.
- Not shown: head bobbing, the other threat B2 names.

### 2026-12-29: sitting on the ground
- Before: a sitting baboon or gelada tipped upright without lowering its hips, so its rump was 9-11 cm above the ground and its hind feet about 20 cm. They also sat level on slopes.
- Change: the hips, hind legs and tail come down until the rump rests on the ground or rock. On the ground the animal leans with the slope.
- Check: the rump touches on level ground. Over 171 samples in the real yard, slopes included, the typical gap is 1 cm and the worst is 7 cm, on the steepest banks. The hind feet are still 4-5 cm up at the lowest point. `tests/zoo-baboons.cjs` checks the rump on a slope.
- Estimates: the angle of the hind legs.
