# Gouldian finches, Conrad Prebys Australian Outback

## Sources
| ID | What it shows | Date | Link |
|---|---|---|---|
| G1 | San Diego Zoo story "With Flying Colors": the finch "comes in three distinct color variations, with individuals having a red, black, or yellow head"; turquoise band across the back of the head, light green nape, yellow belly fading to white; purple breast, "bright in males and a tad more subdued in females". "Find these truly beautiful colors in the Zoo's Conrad Prebys Australian Outback." | 2026-11-17 | https://sandiegozoowildlifealliance.org/story-hub/2026/11/17/flying-colors |
| G2 | San Diego Zoo animal page: "Males begin the courtship ritual with head bobbing, beak wiping, and feather ruffling"; "The male holds his body and tail erect, expands his chest, and fluffs the forehead feathers"; "The female may respond with some beak wiping." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/gouldian-finch |
| G3 | Wikimedia Commons photos of black-, red- and orange-headed birds, used for proportions and colour edges (none taken at this zoo) | 2007-2012 | https://commons.wikimedia.org/wiki/Category:Chloebia_gouldiae |

G1 and G2 call the back and wings purplish blue. The photos in G3 show a green back, so the model is green.

## Changelog
### 2026-12-29: three head colours and a courtship
- Before: one red-headed finch flew between two distant perches. No black or yellow heads, no courtship.
- Change (`gouldFinch`, `gouldTwig`): a red-headed female, a black-headed male and a yellow-headed male sit on a twig just behind the mesh. Every 20-35 s the black-headed male hops up beside her, wipes his beak on the twig, bobs with ruffled feathers, then stands tall with tail and chest up. She sometimes wipes her beak in reply. He hops back.
- Best view: the rail just left of the bird sign, near (170.8, 78.6), under two metres away.
- Check: `tests/zoo-gouldian.cjs` (20 simulated minutes, several seeds); about 60 frames per second before and after, no page errors.
- Estimates: the twig and its place, how many birds live here and which head colours, which one courts, how often (real courtship is less regular), and all timings.
