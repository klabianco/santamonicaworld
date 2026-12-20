# San Diego Zoo animal scale

The terrain, camera and animal rigs use metres. The standing visitor eye is 1.65 m above ground. The sizes below describe the game models. The zoo's December 2024 [yard panels and photos](../../wild-walk/habitats/giraffe.md) establish five giraffes and provide posture and coat references. They do not contain surveyed dimensions for each individual.

## Masai giraffes

[San Diego Zoo Wildlife Alliance](https://animals.sandiegozoo.org/animals/giraffe) gives approximately 1.8 m for the neck and up to 5.5 m for a tall male. The [physical characteristics sheet](https://ielc.libguides.com/sdzg/factsheets/giraffes/characteristics) gives adult shoulder ranges by sex. These guide a tall reference animal and four smaller herd variants. Age, sex and exact heights for the five models are estimates. The same horizontal and vertical scale factors apply to each animal.

| Reference adult in the game | Earlier | Revised |
| --- | ---: | ---: |
| Withers above ground | 3.11 m | 3.17 m |
| Skull pivot above ground | 4.64 m | 4.94 m |
| Vertical distance from withers to skull pivot | 1.53 m | 1.77 m |
| Top of ossicones in the neutral standing pose | 5.23 m | 5.44 m |

The vertical distance measures a repeatable landmark pair on the rig. Anatomical neck length depends on landmarks and curvature. The new neck has a narrower taper, a mane and a throat that follow the same outline. Standing and moving neck angles are about 74° and 60° above horizontal. Other herd members stand approximately 5.11, 4.73, 4.68 and 4.24 m tall.

## Six review passes

1. Inventory the active animal builders and compare published ranges and photo references. See [large mammals](animal-mammals.md), [hoofstock, primates and smaller mammals](animal-hoof-primates.md), [birds, reptiles and butterflies](animal-birds.md) and [peafowl, owl and tamarin](../../tests/zoo-display.cjs).
2. Measure the baked meshes with Three.js, including child transforms. Separate total height, back height, length and wingspan. Check the effects of the camera and pose independently.
3. Compare silhouettes, proportions, markings, hooves and appendages. Review the giraffes against half-metre lines and 36 other isolated model views. The latter views are independently framed.
4. Exercise joints and contacts. The giraffe checks cover all five scales, steps, resting and rising, water reach, and the four adults' feeder reach and thatch clearance. The target heights come from the built basin and hay baskets.
5. Review the yard from the visitor rail and six camera positions along the [HG Virtual Tour at 42:12–42:20](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2532s). Check the surrounding habitats in Chrome. The route and moving herd are approximations.
6. Run the regression suite and check the herd and resource counts after moving away and returning. There should be five giraffes, three separate hay baskets and one basin.

Run `node tests/zoo-giraffe.cjs`, `node tests/zoo-hoof-primates.cjs`, `node tests/zoo-mammals.cjs`, `node tests/zoo-birds.cjs`, `node tests/zoo-display.cjs`, `node tests/zoo-habitats.cjs` and `node tests/zoo-route.cjs` from the site root. Some animals have geometry and ground-contact checks only. Ground tests use level reference surfaces. Terrain, transitions between behaviors, free-ranging animals, and individual markings can vary. The checks do not certify every pose or every individual.

## Giraffe movement and coat follow-up

[Basu, Wilson and Hutchinson (2019)](https://doi.org/10.1242/jeb.159277) measured a lateral sequence walk in three adult giraffes, with mean ground contact for 70% of each stride and the forefoot landing 14% of a cycle after the hindfoot on the same side. The neck oscillated twice per cycle. The game uses this timing, a 72% front and 68% hind stance, and a 2.08 m reference stride scaled to the model. Stride length, hoof clearance, contact on turns and the amount of neck movement are approximations.

The foot path now follows distance travelled. During stance the upper leg rotates to keep the sole in place, and the ankle compensates for the shin angle. During swing the joint flexes and the hoof rolls forward. The test samples steady, straight walks at 20, 30 and 60 frames per second with varied speeds, headings and a gentle grade. It measures sole displacement while flat and planted. A separate test covers starting, changing speed, turning through the angle wrap, turning in place and stopping on a gentle grade. The leg controller holds the foot location and bearing while planted. Diagonal pairs settle under the body on stopping. At 15, 30 and 60 fps, the test requires at least two feet down and less than 0.1 mm displacement between consecutive planted samples. Sharp banks and all spontaneous encounters in the yard remain unverified.

[Keith Roper's photo of a giraffe at the San Diego Zoo](https://commons.wikimedia.org/wiki/File:Giraffe_(11392360793).jpg) guided the pale face, finer markings, ear rims and chestnut mane. The coat shader now reduces patch size gradually below the thigh. At the eastern basket the game models the tongue with a curved centreline. The route test checks contact against the hay on the actual terrain, then follows the head as the animal leaves the basket.

## Whole-roster review

Run `node tests/zoo-roster.cjs` to build 121 model and pose variants. These include juveniles, male and female forms, perched and flying birds, and land and water poses. The count also includes generic aviary profiles used for comparison. It is not a census of species or individual residents. The test checks all animal functions ending in Actor or Model in life.js, plus named constructors such as the marsh turtles, crocodilian, cichlid, penguins, fox and birds of prey. The gallery renders the same builders from two angles. Each image is framed independently. The test measures visible mesh vertices in a fixed orientation, including horns, crests and tails. It excludes hidden poses and separates branches from birds. Compare each axis with the neutral pose recorded in [zoo-model-metres.json](../../tests/zoo-model-metres.json). The allowed change is 1.5% or 0.1 mm, whichever is greater. This catches accidental changes in size. It cannot establish whether the starting model is anatomically correct. For intentional changes, check the anatomical landmarks and sources first, then update the affected dimensions.

The tiger now starts in an open area. It used to share the centre of an outcrop. The tiger and bonobo yards load in the tiles containing their animals. Ground cats sample the height field in two directions to follow the grade. The route test checks all four paws at the tiger's actual starting spot within 7 cm. It does not cover every slope or stunt.

The giraffe drinking pose counter-rotates the hooves as the forelegs spread. The test checks the four bearing surfaces during the transition at each of the five herd scales. The sand mound registers once even after the yard reloads. The 12 extra birds that were part of the lagoon scenery now move with the other 10. Spineless Marvels projects an enlarged version of the outdoor monarch, while its bee and beetle diagrams remain enlarged exhibit illustrations.

### Hoofed mammals and small ground animals

* [Nubian ibex](https://animals.sandiegozoo.org/animals/nubian-ibex) and [klipspringer](https://animals.sandiegozoo.org/animals/klipspringer) use the lowest point of the folded pose to rest on rock or soil. Male and female ibex have different horn profiles and scale. The [camel](https://animals.sandiegozoo.org/animals/camel) folds its forelegs and hind legs in sequence. Its role is now tied to its starting location.
* [Peccaries](https://animals.sandiegozoo.org/animals/peccary) have a pale collar. The [Visayan warty pig](https://animals.sandiegozoo.org/animals/wild-swine-pig-and-hog) has a crest and facial markings. [Eland](https://animals.sandiegozoo.org/animals/spiral-horned-antelope) and [gazelles](https://animals.sandiegozoo.org/animals/antelope) have separate neck, horn, leg and flank profiles. The [zebra](https://animals.sandiegozoo.org/animals/zebra) foal has brown stripes. The [Malayan tapir](https://animals.sandiegozoo.org/animals/tapir) has four front toes and three rear toes per foot.
* [Rock hyrax](https://animals.sandiegozoo.org/animals/rock-hyrax) pads and toes, [prairie dog](https://animals.sandiegozoo.org/animals/prairie-dog) paws and the squirrel tail were reviewed in profile and from the front. Prairie dogs use sand and burrow heights. The seated squirrel pose is evaluated from fixed pivots to prevent accumulated drift.

Run `node tests/zoo-stock.cjs` for 490 ordinary stride samples, camel kneeling and rising, and rock and ground resting transitions. It checks the lowest visible point on level ground. Run `node tests/zoo-rodents.cjs` for seated drift, tail clearance, prairie dog greetings and mound checks. These tests do not establish horizontal grip or continuous individual foot contact on every surface.

## Urban Jungle review, 20 December 2026

The [habitat checklist](review.html) separates sightings, representative models and uncertain placements. The [Zoo’s giraffe page](https://zoo.sandiegozoo.org/animals/giraffe) identifies Masai giraffes and Soemmerring’s gazelles in the same habitat. It does not give a current count. The [December 2024 photo evidence](../../wild-walk/habitats/giraffe.md) predates this review.

In the [HG Virtual Tour pan](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2538s), consecutive frames around 42:18.7–42:19.1 show a guest clearing the left side of the feeder. The adult’s trunk is visible to the left of the pole. In the game the feeder initially obscured much of that animal. The new position changes the approach angle and keeps the same feeding distance. Follow the six camera comparisons from the checklist. Full-body poses still vary. The modeled foreground palm, background trees and viewing distances need more evidence.

The [Zoo's species account](https://animals.sandiegozoo.org/animals/giraffe) gives a neck length of about 1.8 m. The model's 1.77 m vertical span from withers to skull pivot is a different measure. The model does not establish individual identities or sex. Both roster sizes still use a common body profile. [Ultimate Ungulate](https://www.ultimateungulate.com/Artiodactyla/Nanger_soemmerringii.html) gives 81–90 cm at the shoulder and 125–150 cm for head and body in Soemmerring’s gazelles. The modeled animal measures 86 cm and 138 cm. Tests use the same mound shape as the yard, over a flat base. The muzzle cleared that test surface by 1.3–2.7 cm in sampled feeding poses.

The herd now has soft contact shadows attached to each foot and torso in WebGL. These diminish as hooves lift. They approximate ambient shade and omit the long shadows of low-angle sun. The three reloads between stops 4 and 6 previously accumulated 18 WebGL geometries and two textures per cycle. Tile batching now owns the static props, while the fence mesh and shade sail persist once. The test suite checks the three persistent custom surfaces, the other being the sand mound.
