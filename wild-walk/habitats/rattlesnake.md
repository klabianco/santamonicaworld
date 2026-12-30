# Elephant Odyssey: the rattlesnake case

Notes for the three rattlesnakes (`rattlesnakeActor`, `rattlesnakes`, `rattlerRound` in `wild-walk/life.js`) and their case (`rattlesnakeCase` in `areas.js`), beside the California condor aviary. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| R1 | San Diego Zoo Wildlife Alliance, "Snake and Seek": "you'll first see the resilient, remarkable California condor. Beside these vultures are sneaky sunbathers that will make it loud and clear if you're too close." "Don't be fooled by any imposters in the area, a striking metal statue perched on a rock may throw you off the search." "Here, there's a red diamond rattlesnake, Southwestern speckled rattlesnake, and Southern Pacific rattlesnake". A close photo of a Southern Pacific rattlesnake shows the dark, pale-edged stripe through the eye. | 2025-01-23 | https://sandiegozoowildlifealliance.org/story-hub/2025/01/23/snake-and-seek |
| R2 | San Diego Zoo, Rattlesnake page: "Location: Discovery Outpost, and Elephant Odyssey"; the rattle is "made of interlocking rings, or segments of keratin", and "When vibrated, the rattle creates a hissing sound that warns off potential predators". | Undated, read 2026-12-30 | https://zoo.sandiegozoo.org/animals/rattlesnake |
| R3 | OpenStreetMap node 'animal=Rattlesnake', at (-74.1, -174.9) in game metres, west of the condor aviary's corner. | Read 2026-12-30 | https://www.openstreetmap.org/#map=20/32.73908/-117.15179 |
| R4 | ZooChat photo caption, seen only as a search summary: one main space with the three species and four smaller wall terrariums. A thread there mentions a tank about 7 feet high. | Undated | https://www.zoochat.com/community/media/elephant-odyssey-rattlesnake-exhibit.286296/ |

## Changelog
### 2026-12-30: rattlesnakes beside the condors
- Before: bare ground at this spot, and no snakes anywhere in the zoo.
- Change:
  - A glass-fronted case, 4.2 m by 2 m and 2.13 m high (R4), with sand, three low rocks, ledges and dens, a prickly pear and dry grass.
  - One snake of each species in R1, coiled on the rocks by day (sunbathers, R1). Every one to three minutes one of them uncoils and crawls between its rock and its den. All go to the dens at night.
  - When a visitor comes within about 2.6 m of the middle of the case, the nearest snake lifts its head, turns to face them and shakes its raised rattle for 5-7 s (R1, R2). Then it is quiet for at least 50 s, and until the visitor has stepped away and come back.
  - A metal snake on a boulder by the case (R1).
- Check: `tests/zoo-rattlesnakes.cjs`: one moves at a time; bodies keep their length, stay on the sand and rocks, apart from each other and inside the case; one warning for each visit; nothing jumps. 60 fps before and after.
- Estimates:
  - All of the case's look: I could not open a photo of it. Its materials, planting, rocks and dens are guesses.
  - Its place: the front stands 3 m from the middle of the path, about 5 m east of the map point, because the paving here is narrower than the real plaza.
  - The snakes' sizes, markings and number, when and how fast they move, and what sets one rattling.
  - The metal statue's shape. R1 calls it an imposter, so it is taken to be a snake.
- Not shown: the four small wall terrariums, whose contents I could not find. There is no sound: the walk has none yet.
