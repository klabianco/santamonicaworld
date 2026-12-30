# Bateleur eagles (Africa Rocks kopje)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| B1 | ZOONOOZ, "Rock On": "One of the most striking Kopje inhabitants is the bateleur eagle. With its glossy black and gray plumage accentuated by a bright red face and feet"; "six-foot wingspan"; the habitat "offers room for the birds to spread their wings and fly from perch to perch". A caption: the bateleur eagles' aviary "offers plenty of wing-room". | July 9, 2018 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |
| B2 | ZOONOOZ, "Rock Stars of the Serengeti": the kopje is home to bateleurs, but "they have separate accommodations from the furry residents". | about 2017 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-stars-of-the-serengeti |
| B3 | San Diego Zoo Africa Rocks page: "the magnificent bateleur eagle" on the kopje. | undated page, read 2026-12-29 | https://zoo.sandiegozoo.org/africa-rocks |
| B4 | San Diego Zoo Wildlife Alliance Library fact sheet, behavior: a greeting ceremony, "a 'formal bow'. Body dips forward with wings raised. Bill drops to the feet"; glides with wings in "a deep V"; swivels "body and wings, all in one piece, from side to side"; flaps seldom. A photo caption says bateleurs "are often seen walking and performing a 'greeting ceremony' on the ground". | updated January 14, 2026 | https://ielc.libguides.com/sdzg/factsheets/bateleur/behavior |
| B5 | The same fact sheet, physical characteristics: length 55-70 cm, wingspan 168-190 cm, tail hidden by the folded wings, red legs and face, bill tipped black with a yellow center, chestnut back, white underwing with a black trailing edge, female with pale grey secondaries and about 6% larger. | updated January 14, 2026 | https://ielc.libguides.com/sdzg/factsheets/bateleur/characteristics |
| B6 | OpenStreetMap node 5633252491, "Bateleur Eagle", at about (87, -149). | read 2026-12-29 | https://www.openstreetmap.org/node/5633252491 |

## Changes

### 2026-12-29: the pair, their aviary and the greeting bow
- Before: the spot was an empty slope with two trees.
- Change:
  - A netted aviary with three perches: two dead trees with long boughs, and a flat-topped rock.
  - A male and a female, told apart by the female's pale secondaries.
  - Every 16 to 35 s one glides to another perch: a few strong beats, then stiff wings in a V, rocking from side to side.
  - When it lands beside the other they turn to face each other and bow in turn, wings raised and bill down at the feet, once or twice each.
  - Two trees, (88,-149) and (88,-146), are gone. They came from a 2014 tree list, older than the 2017 exhibit, and stood inside the aviary.
  - The ground hornbills keep out of the aviary.
- Where to stand: the path corner at about (96, -143.6), about 6 m from the nearest perch.

## Verified and estimated
- Verified: bateleurs in their own aviary at the kopje, flying from perch to perch (B1, B2), the spot (B6), their looks and size (B1, B5), the bow and the rocking flight for the species (B4).
- Not verified: that visitors at this zoo have seen the bow. No photo of the aviary could be opened.
- Estimated: the aviary's outline, height and net, the perches, two birds of opposite sex, how often they fly and bow, and all speeds. The 2018 story may not match who lives there today.
- Not done: their calls (this world has no sound yet), walking on the ground, sunning, and a species sign.

## Checks
- `tests/zoo-bateleur.cjs`, five seeds, 15 simulated minutes each: 26 to 30 flights and 28 to 44 bows, never outside the net, never closer than 1.19 m to each other, bill 5 to 6 cm above the perch at the bottom of the bow.
- First tries: a tree trunk hid the rock where they bow, and one flight passed 0.47 m from the other bird. Each flight now picks a path that swings clear.
- In the page, three runs of 15 simulated minutes: no hornbill entered the aviary. Before the fix, one walked through it on its way to preen another.
- Frame rate from the path: 60.6 fps before and after, no page errors. Standalone preview only.
