# Flamingos: Flamingo Lagoon (entrance) and the Urban Jungle flamingo yard

Animal behaviour notes for the flamingos in `wild-walk/life.js` (flamingo section). Measurements and quotes are marked as such; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| F1 | SDZWA fact sheet "Flamingo, American", Diet & Feeding: "Head held upside down in shallow water (beak parallel to waterline), sweeping side to side." "Tongue pumps water in and out of beak like a piston (5-6 times/second)." Feeding behaviours after Rooth (1965), including "Stamping - 'marking time': standing in one place, lifting feet up and down; in muddy bottoms; flushes out prey" and "Stamping in a circle". | page last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/americanflamingo/diet |
| F2 | Same fact sheet, Behavior & Ecology: "Most feeding occurs just prior to courtship." | 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/americanflamingo/behavior |
| F3 | Same fact sheet, Behavior & Ecology, breeding displays. Twist-preening: "rapidly alternating between stretching neck forward and twisting head around to the back, bill touching shoulders". Wing salute: "wings are spread for a few seconds, showing a flash of color; the neck is stretched out and the tail is flipped up. Usually followed by head twist to the back". Marching: "tight group marches together in one direction, then suddenly flips around". | 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/americanflamingo/behavior |
| F4 | San Diego Zoo flamingo page: lists head-flagging, wing salute, twist-preen and marching. No timings. | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/flamingo |
| F5 | Woodland Park Zoo (Seattle) keeper's post, a different flock: a wing salute spreads: "One does it, then another, and as it progresses through the flock it gets faster and faster". | 2009-04-09 | https://blog.zoo.org/2009/04/flamingo-courtship-begins.html |
| F6 | Same fact sheet as F2, displays of aggression (after Rooth 1965). Threatening: "face each other with outstretched necks and open mouths, sometimes with growling vocalizations". Bill-fighting: "both individuals aggressive; face each other and try to bite the head/beak area of opponent". Also: they "tend to not defend their nest or area around themselves very aggressively". | 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/americanflamingo/behavior |
| F7 | San Diego Zoo Wildlife Alliance, "Up Close and Personally Inspiring", on the Animals in Action tour, which starts in Urban Jungle: "Presenting provided food items to a flamboyance of flamingos is an unforgettable moment for both birds and guests. The birds' eager foraging feels like a small hand mixer, and their feeding chatter provides a delightful soundtrack to the interaction." Also "the equally surprising strength of a flamboyant flamingo's bill". | 2026-12-29, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/2026/12/29/close-and-personally-inspiring |

## Changelog
### 2026-12-16: feeding with the head upside down, sweeping, and stamping
- Before: a feeding flamingo only lowered its head, and from the side its bill stayed well above the water: the drawn neck is too short to reach.
- Change: while feeding, the neck straightens out of its S-curve (drawn as the neck lengthening ~30%) and dips so the bill lies at the waterline, held backwards as in F1. The lowered head sweeps side to side (F1). In about a third of feeding bouts the bird also marks time, lifting its feet up and down in turn (F1, "stamping").
- Check: side view at 2.6 m shows the bill at the waterline and the legs alternating. From the lagoon's south path, the feeding birds read with their heads down in the water among the standing and resting ones. No new meshes. The route check passed.
- Estimates: sweep width and pace (~0.35 rad, ~0.5 s each way), stamping rate (~1.5 steps/s), how often birds stamp, and the neck-lengthening stand-in for the straightened S-curve. Not modelled: stamping in a circle (F1), the tongue pumping (too small to see), and ripples.

### 2026-12-29: the wing salute spreads, and twist-preening
- Before: during the group display each bird opened its wings for 1.8 s at random. The tail did not move, no head twist followed, and there was no twist-preening.
- Change:
  - A salute holds the wings open for 3 s with the neck stretched and the tail flipped up, and is usually (80%) followed by a head twist to the back (F3).
  - Each salute makes the next one likelier, so they start singly and spread through the flock (F5).
  - About one bird in three that reaches the end of a march leg stands and twist-preens: neck stretched forward, then head round to the back with the bill on it, over and over (F3).
  - A bird finishes the move it has begun when the display ends.
- Check: from the lagoon path 5.3 m from the display, the spreading salutes and twists read clearly, before and after compared. Frame rate was 60 both ways. Close views and `tests/zoo-birds.cjs` confirm the bill rests on the back. Path and signs untouched.
- Verified: the moves, their order, and that salutes spread (F5, another zoo's flock).
- Estimates: every duration (F3 says only "a few seconds"), the twist's pace (~1.2 s a cycle), how many birds twist, how fast salutes spread, and how often the flock displays. The display runs all year here; the sources tie it to breeding. No dated footage of San Diego Zoo's own flock displaying was found.

### 2026-12-29: neighbours squabble
- Source: F6.
- Before: flamingos never took any notice of the bird next to them outside the group display.
- Change:
  - Every minute or two, two neighbours turn to face each other and stretch their necks out.
  - They jab at each other's heads by turns. The one being jabbed at pulls its head back and aside.
  - After a few seconds one gives way and walks off, while the other stands tall and then settles.
  - It happens at Flamingo Lagoon and in the Urban Jungle yard, never during the group display, and never with a sleeping bird.
- Check:
  - From the lagoon path the crossed necks stand out from the flock, 4.6 m and 8.8 m away in two visits.
  - 15 simulated minutes at the lagoon, twice: 6 squabbles each, no jumps, nobody out of the water's outline, and the group displays still ran.
  - 60 fps before and after, no page errors.
  - `tests/zoo-birds.cjs` checks the distance between them, the reach of the bill, and every stage.
- Verified for the species: facing off with necks stretched, and going for the head and beak.
- Estimates: how often, how long, taking turns, the distance, who gives way, and the raised wings.
- Not shown: the open mouths and the growling (F6). No footage of San Diego Zoo's own flock squabbling was found.

### 2026-12-30: mealtime at the Urban Jungle feed tub
- Sources: F7 for the eager group feeding and the whirring bills, F1 for the upside-down head and the five to six beats a second.
- Before: the Urban Jungle flock had nowhere to feed. It only walked, rested, displayed and squabbled.
- Change: a round tub of wet food stands about 2.5 m inside the rail. Every few minutes all eight birds hurry over, ring it shoulder to shoulder and eat with the bill upside down in the food, shivering about five times a second. Now and then one looks up and goes back in. They leave one by one.
- Also fixed: a sleeping or preening flamingo's head could snap to its next pose in one frame. It now swings there. This covers the lagoon flock too.
- Check: from the path at (-24.6, 100.8) the tub and the whole ring are in clear view over the rail. `tests/zoo-flamingo-meal.cjs` follows fifteen minutes: the meals happen, every bill is in the food, nobody walks through the tub or merges with a neighbour, and no head snaps. Checked in the standalone preview, not the full game.
- Verified: the birds feed eagerly as a group, with fast bills.
- Estimates: the tub, its size, food and place (on the tour, guests and staff offer the food), how often and how long they eat, their walking speed, and which flock the tour visits.
- Not shown: the feeding chatter (the walk has no sound yet), and the people offering food.
