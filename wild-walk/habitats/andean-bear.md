# Andean bears

Behaviour notes for the two Andean bears beside the grizzlies (`bearNest`, `andeanClimb`, `bearRoam` in `wild-walk/life.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| AB1 | San Diego Zoo Animals & Plants, "Andean (Spectacled) Bear": "true arboreal bears, using their long, sharp front claws to climb and forage for food"; "They sometimes build leafy platforms in trees where they eat and rest"; "especially fruits, palms, and bromeliads". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/andean-spectacled-bear |

The page doesn't name the zoo's own bears or describe their yard. The library fact sheet was not found (four addresses gave 404).

## Changelog
### 2026-12-29: up a tree to a leafy platform
- Before: both bears stayed on the ground. They walked, fed, reared and napped like the other bears.
- Change:
  - There is a platform of sticks and leafy branches 3.3 m up a tall tree near the path.
  - About one walk in three, if the platform is free, a bear goes to the tree, stands up against the trunk and climbs it, opposite paws moving together. It steps across, sits facing the path and eats leaves from its paw for 18-34 s. Then it dozes for 20-50 s and backs down the way it came (AB1).
  - Bears finishing a stand on their hind legs now lower themselves. Before, they dropped to all fours in one frame. This applies to the other bears that share the code too.
- Check:
  - 25 simulated minutes: 9-15 climbs, never two bears on the platform, largest move in a frame 2 cm.
  - A new test in zoo-mammals follows one climb: the head moves smoothly, the bear stays on the trunk, sits on the platform (within 1 cm) and returns to where it started.
  - From the bench on the path, about 9 m from the tree, before and after: the sitting bear is in plain view above the rail.
  - Frame rate was 60 before and after.
- Verified for the species: climbing, and leafy platforms used for eating and resting.
- Estimates: that these bears have a platform, which tree and how high, the platform's look, how often, how long, climbing speed and limb order, coming down backwards, sitting upright, and what they eat up there.

### 2026-12-30: their own yard
- The mapped outline holds two yards in satellite photos. The Andean bears now keep to the near one, with their tree platform; a rock spur separates them from the sloth bears (see `sloth-bear.md`).
