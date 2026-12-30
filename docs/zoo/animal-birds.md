# Zoo birds, reptiles and butterflies

Run `node tests/zoo-birds.cjs` from `site-bike`. The test bakes real model geometry using the zoo’s Three.js build and measures transformed vertices in metres. It drives raptors into their sunning pose, unfolds mallard wings and lowers flamingos to feed. Results below are rounded and represent typical adults. The individual animals at the Zoo have not been measured.

| Animal and reference | Model | Change |
| --- | --- | --- |
| [American flamingo](https://sdzwildlifeexplorers.org/animals/american-flamingo) | 1.446 m standing | Lowered the body, bent the bill, added eye details and articulated the neck. Uncoiling the neck brings the bill 5 cm below foot level without stretching the skull. |
| [African penguin](https://animals.sandiegozoo.org/animals/african-penguin) | 67.3 cm tall | Both poses share a contoured body, curved breast band, cheek arches, webbed feet, flippers and pointed beak. The swimmer measures 74.1 cm from bill to trailing toes, a separate pose check. |
| [Andean](https://animals.sandiegozoo.org/animals/andean-condor) and [California](https://animals.sandiegozoo.org/animals/california-condor) condors | 3.06 and 2.84 m spans | Separate body and wing measurements replace the common 1.4 multiplier. |
| [Crowned](https://animals.sandiegozoo.org/animals/crowned-eagle) and [Steller’s sea](https://lazoo.org/explore-your-zoo/our-animals/birds/stellers-sea-eagle) eagles | 1.72 and 2.44 m spans | Added hooked bills, eyes, toe detail and crowned eagle breast bars. |
| [Secretary bird](https://animals.sandiegozoo.org/animals/secretary-bird) | 1.40 m including crest | Exposed lower legs with ankle and toes, curved bill and folded wings. |
| [Mallard](https://www.allaboutbirds.org/guide/Mallard/id) | 53.0 cm long, 87.7 cm span | Added speculum markings and made the folded wings extend during display. |
| [Western gull](https://www.allaboutbirds.org/guide/western_gull/id) and [American crow](https://www.allaboutbirds.org/guide/American_Crow/id) | 1.34 and 0.95 m spans | Rebuilt the two overhead silhouettes with separate head, tail and outer wing shapes. |
| [Anna’s hummingbird](https://www.allaboutbirds.org/guide/Annas_Hummingbird/id) and [black phoebe](https://www.allaboutbirds.org/guide/Black_Phoebe/id) | 10.0 and 15.9 cm long | Removed visibility enlargement. Hummingbird bill reaches flowers at its new scale. |
| [Galápagos giant tortoise](https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise) | 1.76 m total | Reduced size and adjusted vertical travel with the same factor. Added shell plates, eyes and nostrils. |
| [Western fence lizard](https://torreypine.org/nature-center/reptiles-amphibians/lizards/) | 18.3 cm total | Corrected the long tail, added bent legs, toes, eyes and back markings. |
| [Monarch](https://www.butterfliesandmoths.org/species/Danaus-plexippus), [painted lady](https://environment.bm/painted-lady) and [cabbage white](https://www.butterfliesandmoths.org/species/Pieris-rapae) | 10.0, 6.2 and 5.2 cm spans | Sized the three live butterflies separately and added antennae and wing markings. The giant butterflies on the Spineless Marvels facade and projections are exhibit art. |

The unnamed aviary birds use shared perched and flying geometry. Small birds use a [starling](https://www.allaboutbirds.org/guide/European_Starling/id) size proxy around 21 cm and the large-billed bird uses a [toco toucan](https://animals.sandiegozoo.org/animals/toucan) proxy around 61 cm. Species assignments and branch placement still need aviary-specific evidence. The [gharial](https://nationalzoo.si.edu/animals/gharial) retains a 4.16 m length with newly separated jaws, eyes, dorsal scutes, bent limbs and tapering tail. The [ground hornbill](https://animals.sandiegozoo.org/animals/hornbill) retains a 1.10 m bill-to-tail extent and gains facial skin and a casque. Those two measurements track geometry regressions.

These checks do not establish a match to individual zoo residents, feather-level detail or contact throughout every animation. The models use simplified surfaces and some folded limbs still change scale. Water depth varies over the lagoon. Small animals are harder to see from distant paths at natural size. Interior displays, food props, static scenery and other species outside these builders have no new dimension guarantees.


## African penguin review

The Zoo’s [walking photograph](https://animals.sandiegozoo.org/sites/default/files/2016-10/animals_hero_penguin_02_1.jpg) guided the low feather line, cheek arc, pink skin above the eye, hooked bill tip and leg proportions. The [braying photograph](https://animals.sandiegozoo.org/sites/default/files/inline-images/penguin_braying.jpg) guided the forward crouch, raised head, open jaw and pale flipper undersides. Belly spots vary with each bird’s starting location. Both poses use the same body cross sections, straightened for the swimmer.

The local render review covered front, side, three-quarter, stride, bray, swimming and underwater views. The walking test cycles the hips for 90 frames on level ground and checks that one sole stays down while each foot lifts in turn. Swimming checks exercise feeding, splash height, mirrored stroke angles and head pitch at the surface and underwater. Stroke timing, spot locations and stride amplitudes are artistic estimates. Uneven ground and figure-by-figure matches to Zoo residents remain unverified.


## Broader model and movement pass

Changed the Andean and California condors, crowned eagle and Steller’s sea eagle. Their primary feathers now fan over the tips, the blade angle changes in flight, and the toes perch at log or rock height. The [peacock and peahen](https://animals.sandiegozoo.org/animals/peafowl) now have patterned wing coverts, bent ankles and a fuller throat. The fan measures 2.01 m open. The [burrowing owl](https://www.allaboutbirds.org/guide/Burrowing_Owl/id) has facial markings and still stands 24.8 cm tall. The secretary bird has separated crest feathers and long tail plumes. The southern ground hornbill has a fuller throat pouch and neck.

Changed both mallards, male and female Anna’s hummingbirds, the black phoebe, western gull, American crow, painted lady, cabbage white and western fence lizard. The mallards now have jointed feet and paddle. The lizard tail follows the sprint, and the feet extend during push-ups. Also changed the Galápagos giant tortoise’s shell rim, neck, mouth and rest offset and the gharial’s paired tooth rows, tail ridges, feet and stance.

Rechecked the American flamingo, African penguin on land and in water, and monarch without further changes to those models in this pass. Earlier changes and references appear above. The large decorative butterfly and projected butterflies in Spineless Marvels remain exhibit graphics.

### Aviary profiles

The flight and perch versions use the same bill, tail and markings. The routes now have landing branches. These are representative profiles based on habitat labels and the existing palettes. The species inventory, locations and sex of individual birds remain unconfirmed.

| Area | Profiles changed and measured bill to tail |
| --- | --- |
| Scripps | Starling 21 cm, [turaco](https://zoobarcelona.cat/en/animals/senegal-turaco) 41 cm, weaver 15 cm and [hornbill](https://animals.sandiegozoo.org/animals/hornbill) 58 cm |
| Parker | [Toco toucan](https://www.sfzoo.org/animals-exhibits/a-to-z/toco-toucan/) 61 cm, [blue-and-yellow macaw](https://animaldiversity.org/accounts/Ara_ararauna/) 87 cm with 107 cm span, [cock-of-the-rock](https://animals.sandiegozoo.org/animals/cock-rock) 31 cm, [motmot](https://dwazoo.com/animal/blue-crowned-motmot/) 41 cm, [oropendola](https://www.sfzoo.org/animals-exhibits/a-to-z/crested-oropendola/) 39 cm |
| West Africa | [Golden-breasted starling](https://www.calgaryzoo.com/plan-your-visit/animal-zones/destination-africa/golden-breasted-starlings/) 29 cm, white-bellied go-away-bird 49 cm, [yellow-crowned bishop](https://birdforum.net/opus/Yellow-crowned_Bishop) 11 cm and generic starling 21 cm |
| Outback | [HG 05:18](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=318s) shows eight cards. Three birds now have distinct perched and flying models. Lengths are 13.0 cm for the Gouldian finch, 39.8 cm for the Wompoo fruit-dove and 33.6 cm for the crested pigeon. [Compare views and sources](review.html). The other five cards and current occupancy remain unresolved. Owens is disabled in the game. |

### Wetland models

The [Zoo’s Marsh Meadows account](https://blogs.sandiegozoo.org/story-hub/2024/09/02/shell-game) identifies [wood turtles](https://animaldiversity.org/accounts/Glyptemys_insculpta/) and [spotted turtles](https://animaldiversity.org/accounts/Clemmys_guttata/). Replaced three oversized shell forms with two wood turtles and one spotted turtle. (Since December 29, 2026 there are three spotted turtles; see `wild-walk/habitats/marsh-turtles.md`.) Shell lengths are about 21 and 11.5 cm. The [Basecamp crocodilian](https://zoo.sandiegozoo.org/wildlife-explorers-basecamp) has a 2.41 m representative body, articulated legs and a basking shoal. Its species is unconfirmed. The seven [West Africa cichlids](https://zoo.sandiegozoo.org/africa-rocks) now swim with moving tails at the surface. Their 20 cm length is an estimate.

Six local runs of the geometry and motion test exercised the mapped pond polygon, log and shoal foot contact, movement into water and return, and the 12 aviary profiles in flight and at rest. Local WebGL images were checked before and after refinements. The tests do not validate continuous collision avoidance between animals, shoreline features or vegetation.

### Cape Fynbos rail and underwater view

The [Zoo's Cape Fynbos guide](https://zoo.sandiegozoo.org/africa-rocks) describes the sandy beach and rocky nesting area. [Picture a Penguin](https://adminblogs.sandiegozoo.org/story-hub/zoonooz/picture-a-penguin) describes visitors watching penguins swim underwater. The former procedural rock pile blocked the beach, and the old terrain cap left only about 17 cm of water for a dive. The new model moves the granite behind the colony, sets a beach along the pool outline and lowers only terrain samples inside the pool. The four swimmers follow a circuit past the glass, with separate surfaces, dives and leaps. Six other birds walk, rest and preen on the shore.

Local WebGL checks from the visitor path showed all six walkers and three swimmers together in one frame. The CPU fallback retains opaque water. The automated test checks the dry bank and path elevations, walker contact, swimmer clearance and movement over 30 simulated seconds. The 0.88–1.72 m basin depths at the grid points, glass alignment, route, activity timing and colony size are visual estimates. The two groups stay on their respective sides of the waterline. The shared habitat’s leopard sharks and individual nest cavities remain outside this pass.

## Lagoon and aviary movement

Flamingos use articulated legs and place their feet relative to the lagoon bed. The feeding sweep checks for dry ground between each bird and the tip of its bill. The [Zoo’s behavior notes](https://ielc.libguides.com/sdzg/factsheets/americanflamingo/behavior) informed the flock’s group turns and wing displays. Spacing and timing are estimates. The bird test follows a 210-second simulation through feeding, standing on one leg, marching and wing displays.

Perched birds in Scripps, Parker and West Africa can now turn their heads independently of their bodies and feet. Their supports are part of the scenery. The model test previously counted the 1.2 m branch as each bird’s width. The tests now check the bird alone, with head turns and foot clearance across 12 named profiles. The same builder is ready for Owens if the game reopens it.
