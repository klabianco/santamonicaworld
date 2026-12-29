# Red-cheeked gibbons

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| RG1 | SDZWA Library fact sheet "Red-cheeked Gibbon": "Often loud calls around sunrise"; "Adult male and female usually sing in duet"; "Singing bouts about 12 minutes long"; "Immatures do not usually duet but occasionally call with group"; "Diurnal—active early morning until late afternoon". | last updated 2026-01-14, read 2026-12-17 | https://ielc.libguides.com/sdzg/factsheets/red-cheeked-gibbon |
| RG2 | Same fact sheet, locomotion: "Swing among tree branches from hand to hand ("brachiation"), climb, run on two feet, leap (Fleagle 1976)." | last updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/red-cheeked-gibbon |
| RG3 | San Diego Zoo Animals & Plants, "Siamang" (a larger relative, not this species): "hang from a branch by one hand while swinging their body around to allow the other hand to grasp the next handhold"; "cover up to 10 feet (3 meters) in a single swing". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/siamang |
| RG4 | Same siamang page (a larger relative): "walking along branches with their arms outstretched to help them keep their balance"; on the ground, "they walk on two legs, holding their arms over their heads for balance". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/siamang |

## Changes

### 2026-12-17: the dawn duet
- Source: RG1.
- Before: the gibbons sat, hung and brachiated along the ropes the same way at every hour.
- Change:
  - **When:** soon after sunrise, while the sun is 2-4 degrees up (about 12 minutes). Without a sun, 7:05-7:17 on the visitor's clock.
  - **What the pair do:** the adult male and female stop travelling and sing where they sit or hang. Head tipped back, mouth open in a dark O, phrase after phrase.
  - **Great call:** every 34 s the female's great call builds over 7 s, both arms up and shaking fast. The male's phrases come every 9 s.
  - **The youngster** stays quiet.
  - **No sound:** the zoo has no sound yet, so this is only the part a visitor sees.
- Check (test clock at 7:10 vs 9:10):
  - At 7:10 both adults were singing and the youngster was not. The female was on her platform, arms up in a great call; the male was singing while hanging from the rope.
  - At 9:10 none were singing.
  - From the nearest clear path view (17.1 m) the singing female is visible but small.
  - Frame rate was 60. The route check passed.
- Estimates:
  - When the bout starts, and its timing.
  - Phrase and great-call rhythm.
  - The poses, and the mouth.

### 2026-12-29: long swings with a flight between holds
- Sources: RG2, RG3.
- Before:
  - They went 1.3 m a swing at about 1.5 m/s and always had a hand on the rope.
  - The body snapped at every platform and between some swings, and two gibbons could share one platform and overlap.
- Change:
  - The body swings under one hand like a pendulum, lets go on the way up, flies a short arc and catches the rope with the other hand. The free arm reaches ahead, and the legs trail and then tuck up.
  - Swings are 1.4-2.6 m. The first builds up speed and the last loses it.
  - About half the time a gibbon carries straight on along the next rope.
  - Poses ease into each other, and only one gibbon uses or heads for a platform at a time.
- Check:
  - 10 simulated minutes, three gibbons: frames where a body moved faster than 9 m/s, 560 before and 0 after. Frames with two bodies closer than 0.35 m, 6,647 before and 0 after.
  - A new test in zoo-hoof-primates checks that a hand stays within 9 cm of the rope during each hold, that there is one flight between holds, and that no swing is over 3 m. Top speed there is 4.4 m/s.
  - Twelve frames of one trip, seen side on. From the path 22.8 m away with a clear view of the ropes, a swinging gibbon is small but easy to pick out; the nearest good view is about 14.6 m.
  - Frame rate was 60 before and after.
- Verified for the species: swinging hand to hand, and leaping. The 3 m limit is for the siamang.
- Estimates: letting go between holds on every swing, the hold and flight times, speed, poses, and how often they carry on. Running on two feet (RG2) was added in the next change.

### 2026-12-29: running along the rope on two feet
- Sources: RG2 "run on two feet", RG4.
- Before: gibbons only swung under the ropes. One rope ran straight through a tree trunk, so they passed through it.
- Change:
  - Just under a quarter of the time a sitting gibbon is ready to move, it hops up onto the rope and runs along the top on two feet to the next tree.
  - Its arms are stretched out wide and tip against each wobble. Each foot stays put on the rope while the body passes over it.
  - The six platforms moved round their trees by up to 0.9 m. Every rope now clears every trunk by at least 0.47 m. In 25 simulated minutes no gibbon's hips came within 0.33 m of a trunk.
- Check:
  - The nearest clear view found is about 16.5 m, from the path at (-65, 181.6). The arms-out shape is small but unlike anything else in the trees.
  - 60 fps, no page errors.
  - `tests/zoo-hoof-primates.cjs` checks that a foot is always within 7 cm of the rope, that the standing foot barely slides, and the speed (about 1.5 m/s).
- Verified: running on two feet, for this species. Outstretched arms on a branch, for the siamang.
- Estimates: that they do it on ropes here, how often, the speed, the stride and the wobble. The knees don't bend.
