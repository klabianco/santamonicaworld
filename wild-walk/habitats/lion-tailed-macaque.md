# Lion-tailed macaques (Sun Bear Forest) and Allen's swamp monkeys

Notes for `macaqueTroop` and `monkeyGroomPair` in `wild-walk/life.js`. Both troops share this code. Quotes are marked; everything else is an estimate. The SDZWA Library has no fact sheet for either species (the slugs tried returned 404 on 2026-12-17), so the source is the zoo's general monkey page.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| MK1 | San Diego Zoo Animals & Plants "Monkey": "To keep family bonds, monkeys engage in daily mutual grooming"; "Monkeys express affection and make peace with others by grooming each other"; "Grooming helps monkeys keep their fur clean of dirt, dead skin, and parasites"; "Macaques and some of the other Old World monkeys have cheek pouches, where food is stuffed on the run, so it can be chewed later" | page undated; read 2026-12-17 | https://animals.sandiegozoo.org/animals/monkey |
| MK2 | Same page, Habitat and Diet: "Old World monkeys fill up their large cheek pouches with fruits, leaves, and insects as they forage during the day, stopping to chew and swallow their food when they find a safe spot to rest." | page undated; read 2026-12-29 | as MK1 |

## Changelog
### 2026-12-17: grooming each other
- Before: each monkey groomed itself alone, sitting on its climbing platform. They never touched each other.
- Change:
  - On the ground, each monkey tries every 8-20 s (after a first wait of 15-45 s, then every 1-3 minutes after a session) to find a troop-mate on the ground within 12 m.
  - The groomer walks over. The partner stops where it is and sits.
  - The groomer sits close behind it (about 0.42 m), hips on the ground. Both hands reach forward into the partner's back and shoulders and pick in turn, head bent to look.
  - The partner sits still with its head lowered and its hands down.
  - After 20-40 s they get up and go back to foraging (MK1).
- Check:
  - Earlier tries were too strict (both had to be standing still); the first grooming took 430-500 s. After loosening, the first grooming came at 34 s.
  - The pair sat 0.44 m apart, facing the same way.
  - The first pose had the monkeys floating on stiff legs with the hands pointing backwards. It was fixed to hips on the ground, hands to the back.
  - From the nearest clear path point (28.6 m, among the tree trunks) both monkeys can be seen sitting one behind the other.
  - Frame rate was 60. The route check passed.
  - One test run stopped on "ZooSigns is not defined" from another session's script load order. Not this change.
- Estimates: how often, how long, the distance, the poses, which monkey grooms. No turn-taking, no grooming on the platforms, no cheek-pouch stuffing.
### 2026-12-29: stuffing their cheeks
- Before: a monkey that stopped on the ground only looked about. On a platform it only groomed.
- Change (both species, MK1 and MK2):
  - When it stops on the ground, a monkey picks up two to five morsels, one hand at a time, and pushes each into a cheek. One pouch fills, then the other, until both bulge beside the muzzle.
  - With its cheeks full it climbs to a platform, sits, and chews with small nods until the pouches are flat, about half a minute. Then it grooms as before.
- Check:
  - 8 simulated minutes: 3 macaques took 77 mouthfuls and emptied their cheeks 12 times; 5 swamp monkeys took 110 and emptied them 17 times.
  - Swamp monkeys were usually about 9 m from the path (4-18 m) and macaques about 16 m (10-22 m). The bulging cheeks show in a close look. From the macaque path they are only a few pixels wide.
  - 60 fps, no page errors. `tests/zoo-climbers.cjs` checks that they fill up on the ground and empty only on a platform.
- Verified for Old World monkeys in general: filling the pouches while foraging, and chewing later in a safe spot. The page doesn't mention these two species by name.
- Estimates: what they pick up, how many morsels, how fast, the size and colour of the pouches, that they climb to eat.
- Still open: a macaque can walk partly into a boulder by the trail.
