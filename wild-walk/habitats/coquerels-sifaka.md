# Coquerel's sifakas

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| CS1 | SDZWA fact sheet "Coquerel's Sifaka", Behavior & Ecology, Activity Cycle (dry season): "Initiate activity 1-2 hours after sunrise; move to stations high in trees where exposed to the sun"; "Bask in sun c. 1 hour or more"; "Sit in tree crowns, facing east with upraised arms (Mittermeier et al. 2013)"; "Travel follows 'sunning'". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/coquerelssifaka/behavior |
| CS2 | Same page, movement. Leaping: "Bound from trunk to trunk"; "Turn 180° in mid-air, shortly after launch"; "Jump 10-12 m". On the ground: bipedal hops; "Cover several meters in each hop (> 10 ft)"; "Body remains vertical"; "Elevate arms, hands near shoulder height". | updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/coquerelssifaka/behavior |
| CS3 | San Diego Zoo Animals & Plants, "Coquerel's Sifaka": "Here they hop, like kangaroos, bounding off their back feet with arms raised high in the air". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/coquerels-sifaka |
| CS4 | Same fact sheet as CS1, grooming: "Lick and comb hair (with toothcomb)"; "Occurs most often during periods of rest"; "Not typically mutual; only 30% of allo-grooming was reciprocal in one study"; requests by "presenting", "Arm held toward the prospective groomer"; covers "arms, head, face, back, and shoulders". | updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/coquerelssifaka/behavior |
| CS5 | Same zoo page as CS3: "Resting individuals are commonly seen licking and combing one another's hair". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/coquerels-sifaka |

## Changes

### 2026-12-17: morning sunbathing with arms raised
- Source: CS1.
- Before: sifakas sat on their perches looking about, leapt between trees and danced across the ground at any hour.
- Change:
  - In the morning a sifaka on its perch turns to face the sun and sits upright, both arms raised in a wide V, its face tipped up.
  - It stays put until the window ends, then goes back to its usual sitting, leaping and dancing.
  - The window runs by the real San Diego sun that lights the zoo: from when the sun is about 3 degrees up until about 30 degrees, while it is still in the eastern sky.
  - On the standalone test page, which has no sun, it falls back to 7:30-10:30 on the visitor's clock.
- Check:
  - Path view at 5.9 m, the same sifaka at 8:30 and at 12:00 (test clock): at 8:30 its raised arm shows above its shoulder; at 12:00 its arms hang.
  - The difference is modest at that distance.
  - In the close view a perch branch hides part of the animal.
  - Frame rate was 60 in this area. The route check passed.
- Estimates:
  - The time window.
  - It's applied every morning of the year; the source describes it for Madagascar's dry season.
  - The arm angle and head tilt.

### 2026-12-29: the mid-air turn, longer hops, and no dancing across the path
- Before:
  - A sifaka snapped round to face the next tree in one frame, then flew there in one fixed pose.
  - Ground hops were about 1.3 m, and the animal snapped round when a dance began and ended.
  - In a 30-minute simulation one sifaka spent 585 frames (about 10 s) on or over a visitor path.
- Change:
  - It turns its back to the next tree, glances over its shoulder, kicks off backwards, twists round early in the flight and lands feet first (CS2).
  - Hops are about 2.1 m, higher and slower, still sideways with arms up (CS2, CS3).
  - A dance only runs over ground at least 2.6 m from any path's centre line, bending round one if needed. The sifaka whose tree was cut off by a path now starts in another tree.
- Check:
  - 30 simulated minutes: 0 frames over a path, largest turn in a frame 0.2 rad (3.1 before), and both animals dance.
  - Strips of a leap and a dance compared before and after. From the path 5.2 m away the leap up from a dance reads plainly.
  - Frame rate was 60 before and after. The primate, roster, habitat and route tests passed.
- Verified: the turn in mid-air, the upright hop and the raised arms.
- Estimates: the timing of the turn, limb angles, glance, hop height and pace. Hops are shorter than the "> 10 ft" the source gives, to suit the short runs here. A dance can still pass through a boulder.

### 2026-12-29: grooming on the bough
- Sources: CS4, CS5.
- Before: the two sifakas never met. In 25 simulated minutes they stayed at least 2.5 m apart.
- Change:
  - The tree nearest the east path has a level bough. Every few minutes both sifakas make their way to it and sit side by side.
  - One holds an arm out. The other leans in, combs along the arm with its mouth in small nods, then works over the head and shoulder, pausing now and then.
  - It lasts about 50-80 s. About 3 times in 10 they swap over and carry on.
  - They don't do it while sunbathing in the morning.
  - They no longer pick a leap that passes through the other one.
- Check:
  - From the east path, 4 m away and looking up, the held-out arm and the groomer leaning in are easy to make out.
  - 60 fps before and after, no page errors.
  - `tests/zoo-sifaka.cjs`: 40 simulated minutes at 14:00 and at 8:00. Sixteen random runs gave 6-11 sessions each at 14:00, none at 8:00, and the two were never closer than their seats (0.4 m).
  - First tries: they floated 13 cm above the bough, and one could leap through the other.
- Verified for the species: the held-out arm, licking and combing with the teeth, the parts groomed, mostly one-way.
- Estimates: the bough and its place, how often they meet, how long it lasts, the poses. The 3 in 10 borrows the study's figure for reciprocal grooming. No source found describes the zoo's own pair doing this.
