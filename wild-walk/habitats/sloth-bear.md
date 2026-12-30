# Sloth bears

Behaviour notes for Shala and her cubs, in the farther of the two yards on the Andean bears' outline (`slothBearActor`, `slothFamily`, `slothRide` in `wild-walk/life.js`; `slothDivide` in `wild-walk/areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| SL1 | CBS News: the cubs "made their first public appearance on Thursday"; "First-time mama Shala welcomed two sloth bear cubs in early December"; "rough, unruly hair" around the ears, shoulders and neck; "pale muzzles". | 2025-02-14 | https://www.yahoo.com/news/see-two-sloth-bear-cubs-165319609.html |
| SL2 | FOX 5: the cubs "can be seen in the sloth bears' public-facing enclosure along the zoo's Upper Center Street"; the only bear "that carries its young on their back". | 2025-02 | https://www.yahoo.com/news/two-baby-bear-sloths-born-231934470.html |
| SL3 | ZOONOOZ, "Two Much Fun": "her cubs grab onto her long hair and she carries them around on her back, starting when they are about two months old"; the zoo's bears were "digging, tearing up vegetation, and pulling apart old logs to search for termites and other insects"; their exhibit is "at the top of Center Street". | about 2019-11 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/two-much-fun |
| SL4 | San Diego Zoo, "Sloth Bear": claws "ripping apart termite nests in soil, old logs, or trees"; "the bears' lips and tongue create a powerful suction"; white chest patch "in the shape of a Y, O, or U". | undated | https://animals.sandiegozoo.org/animals/sloth-bear |
| SL5 | Zoo children's page: 4.5-6.2 ft long, 2-3 ft at the shoulder; four photos used for the coat, muzzle, claws and cub colour. | undated | https://kids.sandiegozoo.org/animals/sloth-bear |
| SL6 | A visitor's walk "along Upper Center Street": "the Andean Bear, Sloth Bear, Sun Bear, and North American Grizzly Bear", in that order. | undated | https://tarasmulticulturaltable.com/bear-doughnuts/ |
| SL7 | Esri World Imagery: two planted yards inside the mapped Andean bear outline, sharing one den building, with a spur of tan rock between them. | undated | satellite tiles |
| SL8 | "Bearing Witness": "Sloth bears at the San Diego Zoo provide our guests with a great view into the unique lives of these shaggy and charming bears". | 2025-01-08 | https://sandiegozoowildlifealliance.org/story-hub/2025/01/08/bearing-witness |

## Changelog
### 2026-12-30: Shala carries her cubs
- Before: no sloth bears. The two Andean bears had the whole outline as one yard.
- Change:
  - A rock spur splits the outline in two, about where the satellite photo has it (SL7). The Andean bears and their tree platform keep the near yard; the sloth bears have the far one (SL6).
  - Shala walks with both cubs lying on her back, holding her hair (SL2, SL3).
  - At one of two rotten logs she rakes with one forepaw after the other, then pushes her muzzle in and sucks (SL3, SL4). The cubs turn, back down her flank tail first, and nose along the log beside her. Before she leaves they climb up again, and she waits for both.
  - The coat is flat tapering locks lit like the skin under them, so it reads as long hair.
- Check:
  - `tests/zoo-sloth-bears.cjs`, 14 simulated minutes, four seeds: 12-13 log visits, 22-24 climbs back up, she never moves off with a cub on the ground, the cubs keep 43 cm apart, both species stay in their own yards. Largest move in a frame 1.7 cm.
  - From the walkway, before and after: the family is in view through the glass, 5-10 m off. 60 fps.
- Verified: Shala and two cubs, the street, cubs riding on the mother's back, tearing at old logs and sucking up insects, the look of the animal.
- Estimates: which of the two yards is theirs (one visitor's order of species), the exact line of the spur, the cubs' size (about two to three months), how they get down and up, two logs and where they lie, all timings.
- This shows spring 2025. The cubs were two years old in December 2026, and where they are now was not checked. Kartick, a male, moved to Sunset Zoo in Kansas on 2025-12-10 (https://www.el-balad.com/16899610).
- Not shown: their slurping (the game has no sound), the shade sails, the den building behind, the pool and hammock mentioned in SL3.
