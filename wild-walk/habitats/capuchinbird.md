# Capuchinbirds (Parker Aviary)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| CB1 | SDZWA Story Hub (ZOONOOZ), "Park It at Parker", on Parker Aviary: "Capuchinbirds show off their rasping 'mooing' call until they are, literally, blue in the face". | 2018-10-22 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/park-it-at-parker |
| CB2 | Dallas World Aquarium, "Capuchinbird": air "is stored in sacks on either side of the neck. When the bird is finished breathing in, it will lean back and 'moo' with feathers fluffed out around the bare head"; "Somewhat 'synchronized' moo-calls by two males in close proximity"; pale bluish-gray skin on crown and face, cinnamon-brown body, black tail; about 35 cm. | undated; read 2026-12-29 | https://dwazoo.com/animal/capuchinbird/ |
| CB3 | Wikimedia Commons photo, Cincinnati Zoo: blue-white face, dark bill, blackish wings, orange belly, grey feet. | 2017-02-04 | https://commons.wikimedia.org/wiki/File:Capuchinbird_-_Perissocephalus_tricolor.jpg |

## Changes

### 2026-12-29: two birds moo in turn
- Source: CB1 (the call in this aviary), CB2 (how it is done).
- Before: no capuchinbirds.
- Change (`capuchinActor`, `capuchinCall`): each breathes in with the chest swelling, leans back, fluffs the cowl round the bare blue face and calls with the bill open. The second bird comes in about two seconds after the first. Bouts of two to four calls, then 7-14 s of quiet. They don't call at night.
- Best view: the path outside the aviary's south side, near (-1, 283).
- Check: `tests/zoo-capuchinbird.cjs` (17 simulated minutes, several seeds); about 60 frames per second before and after, no page errors.
- Estimates: that two live here now, the perch, call length and spacing, the forward tip while breathing in, the size of the orange puffs under the tail.
- Not done: the sound itself. The walk has no audio.
