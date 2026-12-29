# Basecamp's Desert Dunes: the black-tailed prairie dogs

Behaviour notes for the prairie dogs in `wild-walk/life.js` (`prairieDogs`), placed by `desertDunes` in `areas.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| D1 | SDZWA fact sheet "Black-tailed Prairie Dog": "'Jump-yip' given while standing on hindfeet and throwing front legs and head upward"; "Sit upright on haunches, sometimes on burrow mounds, to scan for predators and monitor nearby prairie dogs"; "Family group behavior includes grooming, play, and mouth-to-mouth contact"; body length "Average: 374 mm". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/black-tailed-prairie-dog |
| D2 | Same fact sheet: "Stare, charge, chase, wrestle, flare tail hairs, chatter teeth, and give high-pitched whistle during territorial disputes." | updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/black-tailed-prairie-dog |
| D3 | San Diego Zoo Animals & Plants, "Prairie Dog": "To show who is the boss, they stare at each other, chatter their teeth, and flare their tail"; "territorial arguments may last for more than 30 minutes and sometimes include fights and chases". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/prairie-dog |
| D4 | D3's page: "When a predator approaches, the first alert prairie dog gives a sharp warning call, bobs up and down in excitement, calls again, and then plunges into the burrow below. This warning call is a 2-syllable bark, issued at about 40 barks per minute. Other lookouts farther from the danger zone take up the watch". | undated, read 2026-12-29 | as D3 |
| D5 | National Park Service, "Prairie Dogs" (Theodore Roosevelt NP): warns "by barking and flicking its tail. If danger gets too close, the prairie dog dives into its burrow. After the threat has passed, the prairie dogs emerge to give an 'all clear' signal." | updated 2025-04-07 | https://www.nps.gov/thro/learn/nature/prairie-dogs.htm |

The older address of the zoo's prairie dog page (zoo.sandiegozoo.org/animals/prairie-dog) returns 404; D3 is the current one. Their place at Basecamp rests on the sources cited in `areas.js` (Basecamp fact sheet, 2022 press).

## Changelog
### 2026-12-16: the prairie dogs come alive, with the jump-yip
- Before: five frozen statues by the burrows, three sitting up and two lying.
- Change:
  - The same five, in the same spots, now live. They sit upright scanning, with the head turning in short steps (D1), or drop forward on all fours to nibble at the ground, turning a little.
  - Now and then a sitting one gives the jump-yip: it stretches tall, flings its forepaws and head up and back for about half a second, and drops back, once or twice (D1).
- Check:
  - Close-ups show the sitting, jump-yip and grazing poses. The tail now stays on the ground when a dog leans forward.
  - Jump-yips: 13 in 2 minutes at first, which was too busy. After cutting the rate, 1 in 2 minutes; then raised a little to about 2 in 2 minutes (rate estimated, not re-measured).
  - From the path, about 9 m away, they are as small as the statues were.
  - Draw calls at the yard went from about 39 to 50-61 (5 dogs × 3 moving parts; visitor noise ±10). Frame rate held at 60. The route check passed.
- Estimates: how often they yip, sit and graze, and the pose angles. The dogs stay at their burrows.
- Open: mouth-to-mouth greetings between coterie members (D1) need the dogs to walk to each other. Neighbours joining a jump-yip is not in D1, so it isn't done.

### 2026-12-17: mouth-to-mouth greeting
- Source: the same fact sheet (https://ielc.libguides.com/sdzg/factsheets/black-tailed-prairie-dog, updated 2026-01-14): "Family group behavior includes grooming, play, and mouth-to-mouth contact (aids recognition of individuals in the group)"; photo caption: "Mouth-to-mouth contact between prairie dogs helps family members recognize each other." It gives no timing.
- Before: each prairie dog stayed at its own burrow, sitting, grazing or jump-yipping; they never met.
- Change: every 1.5-5 minutes a dog may scurry (0.65 m/s, body low, forepaws pumping) to a neighbour whose burrow is within 3.4 m. The neighbour turns to face it. The two crouch nose to nose with heads tilted and press mouths together for about 2.4 s, then the visitor scurries home and both go back to what they were doing. Only dogs that are free (not greeting or being greeted) take part.
- Check:
  - In a 7-minute run a greeting happened. A side view shows the two nose to nose, heads tilted, with no overlap.
  - My first spacing (0.36 m) merged the heads, so it's now 0.41 m between centres.
  - From the nearest path (9 m away, behind the rail) the dogs are small but the scurry can be seen.
  - Draw calls and frame rate were unchanged (60), and the route check passed.
- Estimates: how often, how long, the tilt, the scurry speed, and the 3.4 m neighbour limit. Grooming and play are still not shown.

### 2026-12-29: a quarrel and a chase
- Sources: D2, D3.
- Before: the dogs only met to greet. Climbing onto a burrow, they popped up as much as 20 cm in one frame.
- Change:
  - About every two minutes two of the four dogs round the open sand run out to its middle and face off, tails raised and flared, heads trembling as their teeth chatter.
  - They lunge at each other by turns, then one chases the other one or two times round the sand between the mounds.
  - The loser runs home. The winner sits up to watch it go, then goes home too.
  - A dog going up or down a burrow's lip now hops over 15 cm of ground.
- Check:
  - From the rail at (209.5, 452), 6 m away, the whole chase is in view, through the mesh. The dogs are small but their running catches the eye. The nearest path spot (5.8 m, by their sign) has a boulder in the way.
  - Two 25-minute runs: 10 and 11 quarrels, about 20 s each. 60 fps, no page errors.
  - `tests/zoo-rodents.cjs` checks every stage, and that no dog jumps or runs into another.
- Verified for the species: staring, charging, chasing, flared tails, chattering teeth.
- Estimates: how often, how long, the route, who wins, the speed and the poses. Real arguments can last far longer (D3). The dogs here may well be one family, which would quarrel less.
- Not shown: wrestling, smelling each other, and the whistle.

### 2026-12-29: the alarm, and a dive down the burrow
- Sources: D4, D5. About the species in general, not these five.
- Before: the dogs never used their burrows. The holes were scenery.
- Change (`prairieAlarm`): every 4-7 minutes one dog sits up and barks, flicking its tail. Each bark is two quick jerks, 40 a minute (D4). It bobs for 2 s, barks twice more, runs to its burrow and plunges in headfirst.
  - Its two nearest neighbours go down after it. The two farthest stand watch and take up the bark.
  - After 9-15 s the heads come up and look round. A watcher gives the jump-yip as the all clear, and the three climb out and walk home.
- Check:
  - 25 simulated minutes: 5 alarms, 240-450 s apart. Before: none.
  - From the rail at (209.5, 452), 6 m away, through the mesh: the empty mounds and the heads coming up can be seen; they are small. A zoom shows the black tail tip going last.
  - 60 fps before and after, no page errors. `tests/zoo-rodents.cjs` checks the order of every stage, that three go under and two watch, and that each dog dives only at its own burrow.
- Estimates: how often, that nothing visible sets it off, who dives and who watches, the time below, and using the jump-yip as D5's "all clear" (neither source says what the signal looks like). The bark is silent: Wild Walk has no sound.
