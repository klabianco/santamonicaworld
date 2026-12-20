# Zoo mammal dimensions

Run `node tests/zoo-mammals.cjs` from `site-bike`. The test builds each rig with the game's Three.js, bakes the meshes and projects their actual vertices onto the world axes. One unit is one metre. The table gives neutral pose measurements in metres, rounded to two decimals. Each animal links to its reference in San Diego Zoo Wildlife Alliance's Animals & Plants guide.

Length runs from rump to the front of the model, excluding a separate tail, water effects and hidden props. For elephants it includes tusks. Height runs from the feet to the highest point of the body with the head and tail excluded. This approximates shoulder height and includes the male lion's mane. The fennec is standing. The hippo's feet are measured underwater. Published dimensions describe species, so these fits do not establish exact sizes or ages of individual zoo residents.

| Model | Length | Body height | Reference used |
| --- | ---: | ---: | --- |
| [Elephant](https://animals.sandiegozoo.org/animals/elephant) | 3.92 / 4.12 | 2.48 / 2.60 | Female average shoulder 2.4. The calf uses half the smaller adult scale and lacks tusks. |
| [Hippo](https://animals.sandiegozoo.org/animals/hippo) | 3.83 | 1.59 | Length 3.3–5, shoulder up to 1.6. Smaller herd members retain 97% and 90% scales. |
| [Giant panda](https://animals.sandiegozoo.org/animals/giant-panda) | 1.53 | 0.79 | Length 1.5–1.8, shoulder 0.70–0.80 |
| [Polar bear](https://animals.sandiegozoo.org/animals/polar-bear) | 2.67 | 1.58 | Length 1.8–2.7, shoulder around 1.7 |
| [Brown bear](https://animals.sandiegozoo.org/animals/brown-bear) | 1.93 | 1.13 | Length 1.8–3, shoulder 0.9–1.2. Montana has a further 5% scale increase. |
| [Andean bear](https://animals.sandiegozoo.org/animals/andean-spectacled-bear) | 1.54 | 0.90 | [Smithsonian](https://nationalzoo.si.edu/animals/andean-bear) gives length 1.5–1.8, shoulder 0.6–0.9 |
| [Sun bear](https://animals.sandiegozoo.org/animals/sun-bear) | 1.24 | 0.72 | Length 1.1–1.4 |
| [Tiger](https://animals.sandiegozoo.org/animals/tiger) | 2.36 | 1.13 | Length 1.5–2.9 |
| [Lion](https://animals.sandiegozoo.org/animals/lion), male / female | 2.28 / 1.64 | 1.59 / 1.02 | Male length 1.7–2.5, female 1.4–1.7 |
| [Jaguar](https://animals.sandiegozoo.org/animals/jaguar) | 1.75 | 0.93 | Length 1.1–1.8 |
| [Leopard](https://animals.sandiegozoo.org/animals/leopard) | 1.49 | 0.79 | Length 0.92–1.9 |
| [Snow leopard](https://animals.sandiegozoo.org/animals/snow-leopard) | 1.25 | 0.62 | Length 0.99–1.3, shoulder about 0.60 |
| [Cougar](https://animals.sandiegozoo.org/animals/mountain-lion-puma-cougar) | 1.40 | 0.79 | Length 0.86–1.55 |
| [Fishing cat](https://animals.sandiegozoo.org/animals/fishing-cat) | 0.79 | 0.36 | Length 0.57–1.15, shoulder 0.35 |
| [Cheetah](https://animals.sandiegozoo.org/animals/cheetah) | 1.34 | 0.79 | Length 1–1.4, shoulder 0.63–0.94 |
| [Fossa](https://animals.sandiegozoo.org/animals/fossa) | 0.75 | 0.33 | Length 0.70–0.80 |
| [Fennec fox](https://animals.sandiegozoo.org/animals/fennec-fox) | 0.37 | 0.25 | Length 0.29–0.41 |
| [Binturong](https://animals.sandiegozoo.org/animals/binturong) | 0.86 | 0.49 | Length 0.60–0.90 |
| [Meerkat](https://animals.sandiegozoo.org/animals/meerkat) | 0.28 | 0.07 | Length 0.24–0.29 |

Where only length is given, height limits in the test preserve the rig's proportions. Tests also exercise the elephant's relaxed trunk, hippo surfacing and feeding, cat rest and rise, snow leopard tail and fennec standing transition. They do not evaluate every point of an animation cycle. No active rhinoceros rig was found in Wild Walk.
