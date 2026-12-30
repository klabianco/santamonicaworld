# Sumatran orangutans, Orangutan Trail

New on 2026-12-30. The game had bare forest here.

## Sources
| ID | What it shows | Date | Link |
|---|---|---|---|
| O1 | SDZWA "Branching Out": "Karen uses a stick to investigate the many holes in a faux termite mound"; "Little Kaja excitedly scrambles up a rope leading onto a towering climbing structure while his mother, Indah, looks on"; Aisha "watches contentedly from a sunny spot on a soft patch of grass"; Labu, 14, is "the largest and strongest member of the group" and has been "closely following Karen's lead"; Kaja is three; Labu let Aisha come to him in her own time, and "Now Aisha chooses to spend more time near Labu, and they even share a hammock occasionally" | 2025-11-04 | https://sandiegozoowildlifealliance.org/story-hub/2025/11/04/branching-out |
| O2 | Photos in O1. T2025_0218_003: two orangutans either side of a gray-brown mound on grass, one licking a thin stick. T2025_0156_041 and T2025_0160_023: one sits on a sagging rope with arms spread to two leaning green poles with pale rings, a small one hanging by a hand beside it; long hair hangs from outstretched arms; behind the frame a wide canvas hammock slung low between gray, weathered posts, with a rope at each corner and its back edge higher | file numbers from 2025 | same page |
| O3 | San Diego Zoo 100, "Going Ape for Absolutely Apes": "impressive climbing structures connected by ropes"; "reinforced Plexiglas walls the entire length of the exhibit"; "grassy hillside"; "two large faux termite mounds" fished for "honey and barbecue sauce" with sticks; seven orangutans and three siamangs | about 2003 | https://timeline.sdzwa.org/2003/2003-2/ |
| O4 | Esri World Imagery: a grass slope about 40 m by 20 m north of Orangutan Trail, three clusters of radiating poles, pale rocks along the front, a walled ditch round the back | undated, viewed 2026-12-30 | https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9 |
| O5 | OpenStreetMap way 1481578620, "Orangutan Trail" | viewed 2026-12-30 | https://www.openstreetmap.org/way/1481578620 |
| O6 | San Diego Zoo, "Orangutan": arms "reaching nearly to its ankles when standing"; Sumatran hair is "longer and lighter-colored"; both sexes usually grow beards | undated | https://animals.sandiegozoo.org/animals/orangutan |
| O7 | SDZWA "Red Apes of the Rainforest": the habitat has "climbing structures that are joined by ropes and cargo nets, and vertical \"sway poles\" that gently bend like tree branches"; Karen "may be small, but she has a big personality. You might spot her rolling on the ground or twirling around the sway poles." No picture of the poles or of her doing it. | 2021-02-01 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/red-apes-of-the-rainforest |

## What you see
- **Karen** pushes a stick into a hole, works it about, draws it out and licks it. After a minute or two she carries it in her lips to the other mound.
- **Labu** sits across from her, leans on the mound and watches. A few seconds after she settles at the next one, he walks over too.
- **Indah** sits on the rope, a pole in each hand. **Kaja** hangs beside her by one hand, then climbs the rope and comes back.
- **Aisha** sits in the grass and now and then picks a blade to chew.
- **Labu and Aisha** share the hammock three or four times in half an hour. He walks over, grips the edge, swings up and lies back. She comes a little later by herself and lies down beside him for a minute or two, then leaves first. Karen keeps fishing until he is back.
- **Karen** lays her stick down every few minutes, walks to the nearest sway pole, takes hold and twirls round it two or three times with her feet up. The pole bends toward her and rocks after she lets go.
- After dark they stay put and Karen stops fishing.
- Best view: Orangutan Trail near (34, 244), looking north. The nearer mound and the hammock are about 7 m from the path.

## Verified
The five animals and their names, the stick and mound, Labu following Karen, the rope and poles, the grass slope, two mounds, clear walls, and the look of the poles, mound, hair and faces.

## Estimated
- **The glass line.** The photo from above shows open grass only from about 12 m north of the path, with tree crowns between. The game runs the yard down to the trail so visitors stand at the glass, as O3 describes.
- Twenty trees from the 2014 county data were taken out where the aerial photo shows grass, and at the front to open the view. Three stay.
- Where the mounds, Indah's frame and the hammock stand, the pole angles, the rope lines, the wall height, and the rocks round the back. The ditch isn't dug.
- That Karen carries the stick in her lips, all timings and walking speed, and that they are outside at night.
- Body sizes: Karen and Indah 0.9 m tall sitting, Labu 1.1 m, Kaja 0.47 m.
- The zoo's pool in the rocks isn't built. The siamangs are in siamang.md.
- Whether the same five live there today. O1 is from November 2025.

## Checks
- `tests/zoo-orangutans.cjs`, six random sequences: the stick's tip goes at least 3 cm into the mound and ends within 5 cm of her lips; Karen and Labu stay 1.7 m apart or more; fists and feet slip 2.5 cm at most; Indah's and Kaja's hands stay on the poles and rope.
- Checked in the standalone preview, not the full game.

## Changes
### 2026-12-30: Labu and Aisha share the hammock
- Source: O1's words and O2's photo of the hammock. No photo shows them in it together.
- Before: the hammock hung two metres up at the back of the yard, and nobody used it.
- Change (`orangHammock`, `hammockAt`, `lounger` in life.js; the posts in `orangYard`): the canvas now hangs low between four gray posts, sags under their weight and swings a little. It stands between Indah's frame and the first mound; Aisha's place in the grass moved about 4 m west to make room.
- Check: `tests/zoo-orang-hammock.cjs`, half an hour each with six random sequences: hips and feet stay on the canvas, they don't overlap, she always leaves first, nothing jumps, and it is empty after dark. 60 fps before and after, no page errors.
- Verified: that they share a hammock now and then, that he lets her come to him, and how the hammock looks.
- Estimates: where it stands, that it is this hammock, how often and how long, how they climb in, how they lie, and that she leaves first.

### 2026-12-30: Karen twirls round a sway pole
- Source: O7.
- Before: the yard had only leaning poles. Karen fished with her stick and changed mounds.
- Change (`SWAY_POLES`, `swayPole`, `spinAt` and Karen's `twirl` in life.js): three upright poles near the glass. She lays the stick beside the mound, takes hold of the first pole with both fists, kicks off, glides round and slows to a stop, then does it again. She goes back to her stick afterwards.
- Best view: Orangutan Trail near (37, 244), about 5 m from the pole.
- Check: `tests/zoo-orang-twirl.cjs`, six random sequences: four or five visits in 16 minutes and none after dark; fists within 2 cm of the pole while it bends; feet at least 14 cm up while she turns; nothing jumps. 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: that the yard has vertical sway poles that bend, and that guests might see Karen twirl round them.
- Estimates: how the poles look (drawn like the green ones in O2), how many, where they stand and how far they bend; how she holds on, that her feet leave the ground, how fast and how many turns, how often, and that she puts the stick down first. O7 is from 2021.
