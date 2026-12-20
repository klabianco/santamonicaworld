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
