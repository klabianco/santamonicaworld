# Panda Ridge: the Mang Mountain pit viper

Notes for `mangViperActor` and `mangViper` in `wild-walk/life.js` and `mangViperCase` in `areas.js`. The body and the way it follows its head come from the rattlesnakes (`habitats/rattlesnake.md`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| MV1 | San Diego Zoo Wildlife Alliance, "Snake and Seek": "opposite these beloved bears are Mang Mountain pit vipers. With mesmerizing green and brown scales, they camouflage into the forest floor as they move across it. And when they rest, they shelter in caves and under rock ledges, so take a careful look around and see if you can spot them." Its photo shows one coiled on a dark, wet rock under bamboo leaves, a mosaic of olive, near-black and pale green. | 2025-01-23 | https://sandiegozoowildlifealliance.org/story-hub/2025/01/23/snake-and-seek |
| MV2 | San Diego Zoo, Mang Mountain Viper page: "green scales to help them blend into their bamboo habitat"; "if the snakes stay still, they seem to vanish! See if YOU can find them." | Undated, read 2026-12-30 | https://zoo.sandiegozoo.org/animals/mang-mountain-viper |

## Changelog
### 2026-12-30: a pit viper to look for, opposite the pandas
- Before: bare ground between the two paths, and no viper.
- Change: a small planted case with its glass toward the pandas' path. Inside are a mossy rock, a ledge with a cave, bamboo, ferns and fallen leaves. One viper lies coiled on the rock or at the mouth of the cave. Every two to four minutes by day it crawls from one to the other. It goes to the cave after dark.
- Check: `tests/zoo-mang-viper.cjs`: always on the ground, inside the case and in one piece; the case is at least 30 cm from both paths and 2 m from the bench. 60 fps before and after.
- Estimates:
  - The case itself: the story gives no picture or exact place for it, only "opposite" the bears. Size, frame, planting and position are guesses.
  - One snake, though the story says "vipers"; its length (1.4 m) and pale tail tip; when and how fast it moves.
- Not shown: drops of water on the scales, as in the photo.
