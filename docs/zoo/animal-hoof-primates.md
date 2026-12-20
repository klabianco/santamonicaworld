# Hoofstock, primates and smaller mammals

Run `node tests/zoo-hoof-primates.cjs` from site-bike. This uses the walk's geometry and mesh baking code in a fresh Three.js scene. One local unit represents one metre. It checks finite dimensions and neutral floor contact for terrestrial animals. The output columns show the whole mesh span including ears, horns, tails and extended limbs, the lowest vertex and the top of the torso mesh. Do not interpret the last column as shoulder height for humped or crested animals. The ground plane is irrelevant to perched animals and hanging tails.

| Species | Reference | Measurement or change |
| --- | --- | --- |
| [Zebra](https://animals.sandiegozoo.org/animals/zebra) | 1.3–1.5 m shoulder range | 1.42 m topline. The body itself now carries the curved markings. Neck and leg rings follow the limbs. |
| [Okapi](https://animals.sandiegozoo.org/animals/okapi) | About 1.5 m at shoulder | 1.52 m topline, banded rump, pale shins, split hooves, raised ears and retained articulated tongue. |
| [Tapir](https://animals.sandiegozoo.org/animals/tapir) | Shoulders 0.8–1 m, Malayan length up to 2.4 m | 1.00 m topline, 2.04 m snout to rump. Four forefoot toes and three hind toes, pale saddle, tipped ears and mobile snout. |
| [Dromedary](https://animals.sandiegozoo.org/animals/camel) | 2.2–3.4 m length | 2.79 m including tail. The back rises smoothly to 2.21 m at the hump. Paired toes, curved neck and moving jaw. |
| [Gorilla](https://animals.sandiegozoo.org/animals/gorilla) | Adult male up to 1.75 m upright | 1.155 m on knuckles and 1.704 m during chest beating. The hips rise while feet stay planted and elbows bend. Bonobos have a narrower build. |
| [Ring-tailed lemur](https://louisvillezoo.org/animalsandplants/lemur-ring-tailed/) | 385–455 mm head and body | Head and torso span about 0.44 m. A continuous curve carries alternating pale and dark tail rings. |
| [Wombat](https://animals.sandiegozoo.org/animals/wombat) | Typical length about 0.76 m | 0.786 m long. |
| [Koala](https://animals.sandiegozoo.org/animals/koala) | Head and body 0.6–0.8 m | Seated extent 0.757 m including ears, a rough proxy. |

The four herd variants also undergo a 1.9 radian grazing pose check. Their muzzles finish 1–3 cm above the plane. Eland and gazelle targets are estimates. The check does not certify horn length, exact subspecies, size of specific zoo residents, age or sex ratios. Other checked animals have geometry and contact checks only. Examples include the ibex, pigs, hyrax, baboons, macaque, gibbon, kangaroo and Tasmanian devil. Some have new features such as continuous curved ibex horns, pig nostrils and separate eyes. The small mammal silhouettes and walking cycles remain stylized. Testing the standing and grazing poses does not establish contact throughout every motion or on sloped ground.

## Zebra and okapi follow-up

The [zebra](https://animals.sandiegozoo.org/animals/zebra) and [okapi](https://animals.sandiegozoo.org/animals/okapi) profiles informed a second comparison with the rendered three-quarter views. The original models had nearly cylindrical legs and featureless lower faces. Both now have a fuller upper leg, a forward stifle and backward hock, a narrow cannon, a sloped pastern and a flat bearing edge. The zebra has a single hoof, a striped face, dark ear interiors and a steeper shoulder. The okapi has paired toes, broader cream bands across the rump and thighs, a pale cheek and larger upright ears. The exact stripe paths are illustrative and repeated between individuals.

For each of the adult zebra, zebra foal and okapi the mesh test sweeps 25 samples of the regular diagonal gait. It measures transformed sole vertices after the pitch and scale correction. On a horizontal plane the lowest sole stays within 3 mm of the surface. This is a vertical contact check. The walk still swings each leg as one piece and does not lock the hoof horizontally, fit each foot to terrain, or model individual joint flexion. Dust bathing, nursing, sprinting and lying down use separate poses.
