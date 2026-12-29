# Elephant Odyssey path: the two-toed sloth

Behaviour notes for the Linne's two-toed sloth on its branch frame (`slothActor` and its hook in `wild-walk/life.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| S1 | San Diego Zoo Wildlife Alliance Library fact sheet "Two-toed Sloths", Behavior & Ecology: "Two-toed sloth is exclusively nocturnal"; "Sleep 15 to 18 hours per day"; "Does everything hanging upside down"; Communication, Tactile: "Self grooming/scratching with fore claws". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/twotoedsloths/behavior |
| S2 | San Diego Zoo Animals & Plants, "Two-toed Sloth", Habitat and Diet: "When sleeping, sloths often curl up in a ball in the fork of a tree." Also "They sleep 15 to 18 hours per day and (slowly) look for food at night." | undated, © 2026; read 2026-12-29 | https://animals.sandiegozoo.org/animals/two-toed-sloth |

## Changelog
### 2026-12-17: scratching in its sleep
- Before: the sleeping sloth hung motionless except for a faint sway.
- Change:
  - Every one to two and a half minutes while it sleeps, the sloth unhooks one front limb and folds it slowly down across its belly (S1).
  - It rakes its claws through the fur, a stroke every 1.5 s or so, for 7-12 s, head stirring a little.
  - Then it hooks back onto the branch and settles.
  - It won't start a scratch when it's about to wake and move.
- Check:
  - A close view from below shows the arm across the belly. A first try swung the arm straight down below the body, which read as dangling, not scratching.
  - From the nearest path point (4.6 m) one arm is visibly off the branch.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the stroke pace. Being "exclusively nocturnal" (S1) isn't followed: the sloth still creeps to its leaves now and then in the day, as before.
### 2026-12-29: curled up asleep in the fork
- Before: the sloth only slept hanging under its branch. It turned round in about two seconds.
- Change (S2):
  - The near post now forks into two leafy limbs.
  - When the sloth comes back to that end it usually climbs over the branch, claws hooked on, in about 16 s. Then it folds its limbs, tucks its face into its chest and sleeps in a ball for three to seven minutes, breathing slowly. It wakes and climbs back under in the same way.
  - About half of visits start with the sloth already curled up.
  - It takes about eight seconds to turn round.
- Check:
  - From the path 5.3 m away the ball is in clear view against the trees, a little above head height.
  - 60 fps before and after, no page errors. `tests/zoo-climbers.cjs` follows the sloth for a simulated hour.
- Verified for the species: sleeping curled in a ball in a tree fork.
- Estimates: the fork itself, how it climbs over, how long it sleeps there, the pose.
