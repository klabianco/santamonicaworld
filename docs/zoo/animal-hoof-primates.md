# Hoofstock, primates and smaller mammals

Run `node tests/zoo-hoof-primates.cjs` from site-bike. This uses the walk's geometry and mesh baking code in a fresh Three.js scene. One local unit represents one metre. It checks finite dimensions and neutral floor contact for terrestrial animals. The output columns show the whole mesh span including ears, horns, tails and extended limbs, the lowest vertex and the top of the torso mesh. Do not interpret the last column as shoulder height for humped or crested animals. The ground plane is irrelevant to perched animals and hanging tails.

| Species | Reference | Measurement or change |
| --- | --- | --- |
| [Zebra](https://animals.sandiegozoo.org/animals/zebra) | 1.3–1.5 m shoulder range | 1.42 m topline. The body itself now carries the curved markings. Neck and leg rings follow the limbs. |
| [Okapi](https://animals.sandiegozoo.org/animals/okapi) | About 1.5 m at shoulder | 1.52 m topline, banded rump, pale shins, split hooves, raised ears and retained articulated tongue. |
| [Tapir](https://animals.sandiegozoo.org/animals/tapir) | Shoulders 0.8–1 m, Malayan length up to 2.4 m | 0.99 m topline, 2.07 m full length. Four forefoot toes and three hind toes, pale saddle, tipped ears and mobile snout. |
| [Dromedary](https://animals.sandiegozoo.org/animals/camel) | 2.2–3.4 m length | 2.79 m including tail. The back rises smoothly to 2.21 m at the hump. Paired toes, curved neck and moving jaw. |
| [Gorilla](https://animals.sandiegozoo.org/animals/gorilla) | Adult male up to 1.75 m upright | 1.155 m on knuckles and 1.704 m during chest beating. The hips rise while feet stay planted and elbows bend. Bonobos have a narrower build. |
| [Ring-tailed lemur](https://louisvillezoo.org/animalsandplants/lemur-ring-tailed/) | 385–455 mm head and body | Head and torso span about 0.44 m. A continuous curve carries alternating pale and dark tail rings. |
| [Wombat](https://animals.sandiegozoo.org/animals/wombat) | Typical length about 0.76 m | 0.787 m long. |
| [Koala](https://animals.sandiegozoo.org/animals/koala) | Head and body 0.6–0.8 m | Seated extent 0.743 m including ears, a rough proxy. |

The four herd variants also undergo a 1.9 radian grazing pose check. Their muzzles finish 1–3 cm above the plane. Eland and gazelle targets are estimates. The check does not certify horn length, exact subspecies, size of specific zoo residents, age or sex ratios. Checks for the ibex, pigs and hyrax here cover geometry and contact. Some have new features such as continuous curved ibex horns, pig nostrils and separate eyes. The small mammal silhouettes and walking cycles remain stylized. Testing the standing and grazing poses does not establish contact throughout every motion or on sloped ground.

## Zebra and okapi follow-up

The [zebra](https://animals.sandiegozoo.org/animals/zebra) and [okapi](https://animals.sandiegozoo.org/animals/okapi) profiles informed a second comparison with the rendered three-quarter views. The original models had nearly cylindrical legs and featureless lower faces. Both now have a fuller upper leg, a forward stifle and backward hock, a narrow cannon, a sloped pastern and a flat bearing edge. The zebra has a single hoof, a striped face, dark ear interiors and a steeper shoulder. The okapi has paired toes, broader cream bands across the rump and thighs, a pale cheek and larger upright ears. The exact stripe paths are illustrative and repeated between individuals.

For each of the adult zebra, zebra foal and okapi the mesh test sweeps 25 samples of the regular diagonal gait. It measures transformed sole vertices after the pitch and scale correction. On a horizontal plane the lowest sole stays within 3 mm of the surface. This is a vertical contact check. The walk still swings each leg as one piece and does not lock the hoof horizontally, fit each foot to terrain, or model individual joint flexion. Dust bathing, nursing, sprinting and lying down use separate poses.

## Primates, marsupials and sloth

The moving actors in life.js supply these animals except for the golden lion tamarin in areas.js. The koala exhibit now selects the mother with joey and the male from stable perch indices on every rebuild. Prior global flags lost both roles after the first unload. The old static koala, baboon, lemur, macaque, swamp monkey, wombat and devil helpers in areas.js have no active callers.

I inspected 20 isolated WebGL views covering the following models. The dimensions refer to the built meshes. Measurements and details described as estimates still need individual reference photographs.

| Animals changed | What changed and how it was checked |
| --- | --- |
| Silverback, other gorillas, female with infant | Adjusted torso width, hands, feet, facial detail, infant grip and facial features. Tests cover the five assigned scales, overlap of the mother and infant bounding boxes, and a full upright display. |
| [Bonobo](https://animals.sandiegozoo.org/animals/bonobo) | Narrower frame, pale rump patch, parted crown and pink lips. Its horizontal span is 0.902 m from nose to rump. The zoo's 0.70–0.83 m head-to-rump measure uses a different landmark, so precise head-to-rump scale remains unverified. |
| [Hamadryas baboon](https://animals.sandiegozoo.org/animals/hamadryas-baboon), both sexes, and [gelada](https://animals.sandiegozoo.org/animals/gelada) | Gave the larger male baboon a silver mantle, longer muzzle and pink face, with a dark face for the female. Added a curved hourglass-shaped chest marking, lighter eyelids and brown cape to the gelada. Size ratios are estimates. |
| Lion-tailed macaque and Allen’s swamp monkey | Differentiated the mane and tail tuft from the long plain tail, pale underside and darker face of the swamp monkey. Both tails now curve. |
| [Golden lion tamarin](https://nationalzoo.si.edu/animals/golden-lion-tamarin) | Added mane detail, toes and four independently pivoted limbs. The branch walk advances with distance. The 25 sampled stride positions check paw height. The separate zoo-display test measures 0.225 m head and body, 0.349 m tail along the curve and a 3 mm overlap at rest. |
| Ring-tailed lemur and Coquerel’s sifaka | Slimmer torsos, bent limbs and digits, pale ears, dark muzzle, shoulder patches and a curved hanging tail for the sifaka. |
| Red-cheeked gibbon, adult pair and juvenile | Revised cheek colour, crown, nose and feet. The attachment test checks overlap at neck and limbs for all three sizes. |
| [Two-toed sloth](https://animals.sandiegozoo.org/animals/two-toed-sloth) | Bent limbs and hooked claws, two on each forefoot and three on each hindfoot. Resting hooks cross the centre of the 6 cm radius branch and reach over its top. The body spans 0.647 m against a 0.54–0.74 m reference range. |
| Koala and joey, wombat | Added grasping paws, male chest marking and joey detail. The wombat has broad digging feet with claws and clears its splayed rest pose on walking. |
| [Tasmanian devil](https://animals.sandiegozoo.org/animals/tasmanian-devil) | Reduced the 1.205 m span to 0.897 m. Checks measure the head and body against 0.57–0.65 m and the exposed tail against 0.24–0.26 m. Revised the blaze, swinging tail, teeth and opening jaw. |
| [Kangaroo](https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby) | Tapered the tail and added articulated ears, forepaws, stronger hind limbs and longer toes. Tests sample 48 positions at each of five sizes during a hop. |

The tests cover selected poses and branch or floor clearances. They do not establish continuous grip around a sloping branch, anatomical accuracy of every joint or exact scale for each resident. The isolated renders omit habitat props, so hanging and perched animals appear suspended. Live exhibit placement, visitor sight lines and animation transitions still require separate checks.

## Visitor sight lines at the Koala Center and Gorilla Tropics

The [zoo’s Koala Center description](https://zoo.sandiegozoo.org/animals/koala) specifies eye-level viewing from elevated walkways. On the existing game veranda two occupied forks now align with the gaps between posts. Their heights reference the veranda terrain, with the trunks behind the animals, a seat branch below the rump, fresh browse and an upper climbing fork. The mother carries the joey. The male begins with a short feeding bout. These are estimated scene arrangements. The game does not reproduce the actual walkway elevation and individual tree survey.

The [Gorilla Tropics description](https://zoo.sandiegozoo.org/animals/gorilla-tropicsr-and-scripps-aviary) describes a family group with vegetation and browse. Three gorillas start on the Monkey Trail side, and two across the stream. The foreground group has short initial foraging destinations, then can use the wider habitat. The low stone sill, glass spacing, short grass and destinations are viewing and terrain estimates. The visitors’ collision barrier remains in place.

The local Chrome checks used the real paths and terrain. At stop 9 the sample was (84.88, −24.93) looking toward (81.84, −28.30). At stop 13 it was (−33, 328.05) looking toward (−37.65, 319.5). Both gave zero measured walking-surface displacement. Animals can move out of view. The unit test also checks both koala bays with a ray on level ground, validates all gorilla starting and nearby browse positions inside the polygon, and checks all five gorillas following a negative frame interval. The old sleep blend could start with no direction during a backwards tick, producing non-finite body positions. The check reproduces that timing without relying on a particular browser frame cadence.
