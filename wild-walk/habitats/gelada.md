# Africa Rocks: the geladas

Behaviour notes for the geladas in `wild-walk/life.js` (`baboonTroop`, `geladaLip`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| L1 | SDZWA fact sheet "Gelada", Behavior: "Lip roll (Fedigan 1972): Intense threat display, used by both sexes. Draw the top lip up over the nose to expose the gum and upper teeth"; "Gelada curl the upper lip up and over the nose, exposing the gums and large, upper, canine teeth"; "Aggression is typically minimal, though threat displays are common". Eyelid display: "Retract the brow to expose the pinkish eye lids". Allo-grooming "typically < 5 minutes". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/gelada/behavior-page |
| L2 | Same fact sheet, Diet & Feeding: "Sit to gather and eat food"; "Shuffle forward on haunches to change grazing site". Summary: "Bright red, bare skin on the neck and chest shaped as an hour-glass". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/gelada/diet-feeding |

No dated SDZWA page found yet that confirms geladas at the Zoo itself; their yard follows the OpenStreetMap habitat cited in `areas.js`.

## Changelog
### 2026-12-16: the lip roll
- Before: geladas walked, sat to forage and groomed, but never displayed.
- Change: now and then (every 1-3 minutes each, only when another gelada is within 6 m) a sitting gelada turns its face to that troop-mate. It tips its head up and flips the upper lip back, flashing pink gums, pale upper teeth and canines, for about 1.5 s (L1).
- Check:
  - A close-up during a roll shows the pink gums and two canines.
  - In the first 90 s with 9 geladas loaded, none rolled; one was caught soon after. A roll is a moment, not a constant.
  - From the path nearest the animal tested (about 15 m, past the boulders) the flash is too small to make out; it would read only for a gelada close to the glass.
  - The lip mesh is hidden except during a roll. The route check passed.
- Estimates: how often, how long, the flash's size and colours.
- The eyelid display (L1) was added on 2026-12-29.

### 2026-12-29: grazing sitting down, and the shuffle
- Sources: L2 "Sit to gather and eat food" and "Shuffle forward on haunches to change grazing site". The zoo's gelada page (https://animals.sandiegozoo.org/animals/gelada, undated, read 2026-12-29): "Dexterous fingers enable them to deftly pick blades of grass"; "Grooming, playing, and exercising their peculiar bipedal 'shuffle gait' as they eat are paramount to gelada life."
- Before: geladas sat for a few seconds with one arm waving, then stood and walked on.
- Change:
  - One gelada goes to the grassy slope below the west rail and sits. The rest soon follow.
  - Each plucks grass with one hand and then the other, and carries it to its mouth.
  - After a few plucks it shuffles forward 1-3 times without standing up, or stops to look round.
  - After two to three minutes it stands and walks off. The geladas in the Ethiopian Highlands yard do the same wherever they are.
  - A gelada or baboon going to groom now walks round its partner. Before, it could walk through it.
- Check:
  - From the west rail, 7-13 m away, the slope is in plain view above the rail.
  - 60 fps before and after.
  - Four runs of 15 simulated minutes: three or more geladas grazed together for 7-11 minutes of each. No jumps, never outside the yard.
  - Open: in one run a gelada on its way to groom passed within 36 cm of a third one for half a second.
  - `tests/zoo-hoof-primates.cjs` follows the troop for 15 simulated minutes.
- Estimates: the slope as their grazing place, the pace (one pluck every 0.6 s), shuffles of about 0.2 m, how long they graze, and the poses. No source found confirms how the zoo's own geladas use this yard.

### 2026-12-29: the eyelid flash
- Sources: L1, Facial Expression: "Threat gesture used by both sexes"; "Retract the brow to expose the pinkish eye lids". The zoo's gelada page (link above): "raising the forehead to flash pale eyelids".
- Before: a grazing gelada only looked round between mouthfuls.
- Change: about half of those looks now end on a neighbour within 5 m. The gelada stares, then pulls its brow back two or three times, baring pale pinkish eyelids for about 0.4 s each.
- Check:
  - Two visits of 15 simulated minutes had 67 and 29 flashes among 4 geladas, 6-12 m from the path. In 25 and 21 of them the face was turned toward the path.
  - At 10 m the flash is a few pixels wide. It shows as a pale wink if you are watching the face, and is easy to miss.
  - 60 fps before and after, no page errors. `tests/zoo-hoof-primates.cjs` checks how often and how long.
- Verified for the species: the raised brow, the pinkish lids, both sexes, a mild threat.
- Estimates: how often, how long, how many in a row, and that it happens while grazing. The neighbour doesn't react.
