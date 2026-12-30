# Penguin Beach: the African penguins

Behaviour notes for the penguins in `wild-walk/life.js` (Penguin Beach section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| P1 | SDZWA fact sheet "African Penguin", Behavior & Ecology: allopreening, "mutual preening between chicks, chicks and parents, breeding pairs, and colony members (Eggleton and Siegfried 1979)", "believed to reduce aggression"; "ecstatic" and "loud mutual" displays. | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/behavior-page |
| P2 | Same fact sheet, Physical Characteristics: "whitish, bare skin over eye (becomes pinkish-red in hot conditions)". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/characteristics-page |
| P3 | Same fact sheet, Behavior & Ecology: "Nest building carried out during the day"; pecking happens when birds are close, "e.g. gathering or stealing nesting materials". | last updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/behavior-page |
| P4 | Same fact sheet, Reproduction: "Nests are lined with collected materials"; "Materials include twigs, feathers, bones, and stones"; "Collected by both parents"; "May be stolen from other nests"; "Breeding recorded in all months". | last updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/reproduction-page |
| P5 | SDZWA story "A Day in the Life of a Penguin Care Specialist" (Cape Fynbos, San Diego Zoo): "Finally, the end of the day means it's time for the bubble machine. Bubbles provide an enriching experience for penguins, as going after the bubbles encourages the birds to practice the chasing and catching skills they use in their native habitat." The afternoon feed is at 3 p.m. No picture of the machine or the bubbles. | 2021-04-22 | https://sandiegozoowildlifealliance.org/story-hub/2021/04/22/a-day-in-the-life-of-a-penguin-care-specialist |
| P6 | San Diego Zoo release "San Diego Zoo Celebrates World Penguin Day" (the earlier habitat in the Children's Zoo): "With the help of Zoo visitors, bubbles were also blown into the penguin habitat while the animals played". | 2017-04-25 | https://sandiegozoowildlifealliance.org/story-hub/2017/04/25/san-diego-zoo-celebrates-world-penguin-day |
| P7 | Popular Science on a young African penguin at the New York Aquarium: "breaking bubbles with his beak". Another zoo, used only for how the species does it. | 2026-07-06 | https://popsci.com/environment/walter-the-penguin-loves-popping-bubbles |

## Changelog
### 2026-12-16: penguins preen each other
- Before: penguins preened only themselves.
- Change: now and then (1 walk in 10, when a standing neighbour within 5 m is free) a penguin walks up to the neighbour and faces it from about a third of a metre. It nibbles through the feathers of the other's head and nape with quick little bill movements. Meanwhile the other bows its head and turns it aside and stays put. This lasts 6-11 s (P1).
- Check: over 90 s with 6 penguins on the beach, 4 preening bouts began (at the earlier 1-in-5 rate; halved since). Logged during a bout: the preener faced its partner within 0.02 rad at 0.34 m, head pitched down and nibbling, and the partner's head was bowed and turned aside. The beach's boulders hid the pair from most close camera angles. From the African Penguin stop the beach is across the pool, so the pair reads small. No new meshes. The route check passed.
- Estimates: how often, how long, the distance, and that any two birds pair up (real pairs are fixed mates; P1 says colony members preen each other too).
- Open (P2): the model's eye patches are pink; the fact sheet says the bare skin is whitish and only turns pinkish-red in hot conditions. Worth a paler patch on cool days, but the zoo has no temperature yet.

### 2026-12-17: leopard sharks tried and not shipped
- Sources found:
  - The Zoo's Africa Rocks page (undated): in Cape Fynbos "look for spotted leopard sharks".
  - KPBS, 2017-07-06 (https://www.kpbs.org/news/2017/jul/06/san-diego-zoo-opens-new-africa-rocks-exhibit): "you will see the 20 African penguin swimming among the sharks".
  - SDZWA release, 2017-06-22 (https://sandiegozoowildlifealliance.org/story-hub/2017/06/22/all-new-conrad-prebys-africa-rocks-welcomes-first-residents): "a cobblestone beach surface" and "a 200,000-gallon pool for the penguins that stretches 170 feet, with depths up to 13 feet".
  - No source found for a wave machine.
- Why not shipped:
  - The pool is drawn as an opaque water plane (`waterAndFences` in grounds.js), and the terrain under it is only about 0.34 m below the surface.
  - Anything swimming below the surface can't be seen. That includes the penguins' underwater "under" mode (0.7 m down, below the terrain), and any shark.
  - Showing the sharks, or the penguins gliding past the viewing glass, would need a see-through water surface and a dug-out pool basin. Both are shared water and terrain code, not done here.

### 2026-12-29: pairs build nests, and steal twigs
- Before: the birds on the beach stood, walked, preened, brayed and dozed. There were no nests. Birds sometimes passed through each other.
- Change:
  - Two pairs each keep a small ring of twigs on the beach. By day a bird waddles off, bows to pick up a twig, carries it back crosswise in its bill and bows to lay it on the nest. Sometimes it takes one from the other pair's nest while they are away (P3, P4).
  - A blocked bird steps aside, and birds edge round each other.
- Check:
  - Two runs of 45 simulated minutes: 29 twigs laid and 8-9 stolen in each. The longest carry was 158 s. No bird left the beach in a separate 15-minute run.
  - Frames with two birds closer than 0.27 m, out of 162,000 per run: 0 and 302 (299 of them a preening pair), against 3,154 and 4,279 before.
  - Seen from the path 11.6 m away, across the pool, before and after. The birds and nests read small from there; the twig in the bill is only clear close up.
  - The nests are removed with the birds when a visitor leaves the area.
  - Frame rate was 60 before and after. The bird, primate, roster, habitat and route tests passed, with a new check that a stolen twig leaves one nest and joins the other.
- Verified for the species: both parents collect twigs, nests are built by day, and material is stolen from other nests.
- Estimates: that the zoo's own birds do this on this beach (neither page mentions them), open nests and where they are, which birds pair up, twig size, 6 twigs growing to 16 (a full nest stops the fetching), how often they fetch and steal, and the length of a bow.

### 2026-12-30: the bubble machine at the end of the day
- Before: nothing marked the end of the penguins' day.
- Change (`bubbleShow`, `penguinPlay` in `life.js`; the spot in `capeFynbos`): between 4 and 5 p.m. a small bubble machine stands at the back of the beach. It blows for three minutes, then rests a minute and a half. Bubbles rise, drift along the beach and out over the pool, and burst on the ground, the water or a bird.
  - Penguins that are free run at a low bubble with their flippers out, lean to its height and burst it with the bill tip. Four of the six chase most of the time; two mostly stand and follow the bubbles with their heads.
  - Nest building pauses while the bubbles fly.
- Best view: the path by the penguin pool, near (-96, 120), 12 m from the birds.
- Check:
  - `tests/zoo-penguin-bubbles.cjs`, seven simulated minutes with several random sequences: 113 to 148 bubbles burst by bill, up to 160 in the air, no bird off the beach, nothing jumps, and all of it gone after 5 p.m.
  - Before and after pictures from the path. 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: a bubble machine at the end of the day in this habitat, and that the penguins go after the bubbles (P5).
- Estimates: 4 to 5 p.m. (P5 says only the end of the day, after the 3 p.m. feed), the on and off times, the machine's looks and place, the number and size of the bubbles (4 to 10 cm, on the large side so they show from the path), the breeze, bursting them with the bill (P7), and which birds chase. P5 is from 2021; whether the zoo still does this is not known.
