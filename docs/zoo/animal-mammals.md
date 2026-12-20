# Zoo mammal dimensions

Run `node tests/zoo-mammals.cjs` from `site-bike`. The test builds each rig with the game's Three.js, bakes the meshes and projects their actual vertices onto the world axes. One unit is one metre. The table gives neutral pose measurements in metres, rounded to two decimals. Each animal links to its reference in San Diego Zoo Wildlife Alliance's Animals & Plants guide.

Length runs from rump to the front of the model, excluding a separate tail, water effects and hidden props. For elephants it includes tusks. Height runs from the feet to the highest point of the body with the head and tail excluded. This approximates shoulder height and includes the male lion's mane. The fennec is standing. The hippo's feet are measured underwater. Published dimensions describe species, so these fits do not establish exact sizes or ages of individual zoo residents.

| Model | Length | Body height | Reference used |
| --- | ---: | ---: | --- |
| [Elephant](https://animals.sandiegozoo.org/animals/elephant) | 3.94 / 4.13 | 2.48 / 2.60 | Female average shoulder 2.4. The calf uses half the smaller adult scale and lacks tusks. |
| [Hippo](https://animals.sandiegozoo.org/animals/hippo) | 3.86 | 1.59 | Length 3.3–5, shoulder up to 1.6. Smaller herd members retain 97% and 90% scales. |
| [Giant panda](https://animals.sandiegozoo.org/animals/giant-panda) | 1.59 | 0.78 | Length 1.5–1.8, shoulder 0.70–0.80 |
| [Polar bear](https://animals.sandiegozoo.org/animals/polar-bear) | 2.68 | 1.58 | Length 1.8–2.7, shoulder around 1.7 |
| [Brown bear](https://animals.sandiegozoo.org/animals/brown-bear) | 1.95 | 1.14 | Length 1.8–3, shoulder 0.9–1.2. Montana has a further 5% scale increase. |
| [Andean bear](https://animals.sandiegozoo.org/animals/andean-spectacled-bear) | 1.56 | 0.89 | [Smithsonian](https://nationalzoo.si.edu/animals/andean-bear) gives length 1.5–1.8, shoulder 0.6–0.9 |
| [Sun bear](https://animals.sandiegozoo.org/animals/sun-bear) | 1.26 | 0.72 | Length 1.1–1.4 |
| [Tiger](https://animals.sandiegozoo.org/animals/tiger) | 2.38 | 1.13 | Length 1.5–2.9 |
| [Lion](https://animals.sandiegozoo.org/animals/lion), male / female | 2.29 / 1.65 | 1.48 / 1.02 | Male length 1.7–2.5, female 1.4–1.7 |
| [Jaguar](https://animals.sandiegozoo.org/animals/jaguar) | 1.76 | 0.93 | Length 1.1–1.8 |
| [Leopard](https://animals.sandiegozoo.org/animals/leopard) | 1.50 | 0.79 | Length 0.92–1.9 |
| [Snow leopard](https://animals.sandiegozoo.org/animals/snow-leopard) | 1.26 | 0.62 | Length 0.99–1.3, shoulder about 0.60 |
| [Cougar](https://animals.sandiegozoo.org/animals/mountain-lion-puma-cougar) | 1.41 | 0.79 | Length 0.86–1.55 |
| [Fishing cat](https://animals.sandiegozoo.org/animals/fishing-cat) | 0.79 | 0.36 | Length 0.57–1.15, shoulder 0.35 |
| [Cheetah](https://animals.sandiegozoo.org/animals/cheetah) | 1.33 | 0.79 | Length 1–1.4, shoulder 0.63–0.94 |
| [Fossa](https://animals.sandiegozoo.org/animals/fossa) | 0.76 | 0.34 | Length 0.70–0.80 |
| [Fennec fox](https://animals.sandiegozoo.org/animals/fennec-fox) | 0.38 | 0.25 | Length 0.29–0.41 |
| [Binturong](https://animals.sandiegozoo.org/animals/binturong) | 0.87 | 0.49 | Length 0.60–0.90 |
| [Meerkat](https://animals.sandiegozoo.org/animals/meerkat) | 0.28 | 0.10 | Length 0.24–0.29 |

Where only length is given, height limits in the test preserve the rig's proportions. Tests also exercise the elephant's relaxed trunk, hippo surfacing and feeding, cat rest and rise, snow leopard tail and fennec standing transition. They do not evaluate every point of an animation cycle. No active rhinoceros rig was found in Wild Walk.

## Giant panda close-up and motion checks

The [SDZWA portrait of Bai Yun](https://animals.sandiegozoo.org/sites/default/files/2016-09/animals_hero_panda.jpg) informed the widening cheeks, low muzzle, ear spacing and direction of the eye patches. The [HG Virtual Tour](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3674s) frames at 1:01:14 and 1:01:22 show the resting animal's head low against the logs, turned to the side. The stored stills are `outputs/zoo-reality/north/tour-3674.jpg` and `tour-3682.jpg`. They inform the resting pose only. The walk and feeding motion remain procedural.

The standing mesh measures 1.594 m long and 0.782 m to the top of the back. During simulated seated feeding, reclining, peeling, lying down and rising, the test checks the lowest body or limb vertex against a flat floor. It verifies the bamboo intersects the mouth and gripping paw, including the second paw during stripping. It also samples 48 walking frames and 80 scent-marking frames. The flat-floor check allows 1 mm for ground contact and 1 cm for the side lean while marking. It does not measure foot sliding or contact across uneven terrain.

## Mammal variant review

The measurements and visual checks covered two adult elephant scales and the calf, the hippo herd, male and female lions and a spotted cub, tiger, jaguar, leopard, snow leopard, cougar, cheetah, fishing cat, shore and swimming polar bears, grizzly, sun bear, Andean bear, giant panda, fossa, binturong, fennec and meerkat. The cub measures 0.64 m long by 0.35 m at the back, and the elephant calf measures 1.87 m long by 1.24 m at the back. Juvenile sizes are estimates. Coat patterns are generated for each species and do not reproduce an individual animal's markings.

The shore and swimming polar bear now share one body and limb model, with an extra waterline pivot for the swimmer. The test compares their neutral dimensions, then checks a dive, resurfacing and level ripple. The snow leopard and leopard use the same animated rigs if a climbing platform fails to fit. A missing platform previously selected a simpler static cat.

On a flat reference floor, the tests sample 2,400 cat frames and 576 bear frames across settling, rising and walking. An additional 240 samples cover foot support through synthetic stride angles for the elephant, calf, fossa, binturong and fennec. The checks use the actual vertices and allow 1 mm of vertical error at the lowest planted foot or contact surface. They do not guarantee zero slipping, clearance of terrain and exhibit props, or correct contact through every special behavior such as leaping, tree climbing or rolling.

## Elephant Odyssey at stop 5

The [HG Virtual Tour at 20:38](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=1238s) shows an elephant beyond a forked log, clear of the shade column. The [Zoo's elephant guide](https://zoo.sandiegozoo.org/animals/elephant) describes extended daily feeding. The distances, hay locations, calf and meal timing in this scene are estimates.

In a local WebGL visit, all four elephant actors were loaded. The old landing put the mother 42 m away behind deadwood and aligned another adult with a boulder. A test against the height field found no intervening terrain above the sightline to the mother's torso. The family now starts on dry ground roughly 22 m from that same path position. The mother grazes among five hay patches on this shelf. The other roaming adult keeps the longer route, keeper feeding and pool access. The shade, logs, rocks and elephant scale are unchanged.

The geometry test samples the actual slope beneath each starting foot, checks the hay positions against the exhibit and pond outlines, and measures terrain clearance from the original approach. In Chrome the side view from approximately (−221.93, 64.26) showed both adults and the calf between the boulders. The animals can change position while visitors watch.

## Hippo Trail

Stop 14 previously had a terrain shelf just 17 cm beneath opaque water. The new basin uses an estimated 2.25 m central depth with a shallower edge. WebGL lets visitors see through the surface. The software renderer retains opaque water. The shoulder and head pose, nostril spray and underwater steps follow the water level and the model’s own scale.

Run `node tests/zoo-hippos.cjs` to check the three hippos over seven simulated minutes each. The test samples the resting feet against the bed and checks surface breathing, movement and unchanged trail elevations. These estimates do not establish the zoo’s actual pool depth or animal schedules.
