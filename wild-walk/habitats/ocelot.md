# Ocelot

New on 2026-12-30. Before, the east mesh habitat beside the Rainforest bridge had branches and plants but no animal.

## What you see

- A small spotted cat sleeps draped along a limb at eye level, chin on the wood, legs and ringed tail hanging down either side.
- Every half minute or so it wakes, looks about and yawns. Then it either goes back to sleep or gets up, does a long bow of a stretch, and pads along the limb to a small deck.
- On the deck it turns round, looks about, and walks back to sleep or on to the other deck.
- Best view: the upper bridge near (175.4, 468.4), about 6 m away.

## Verified

- [Basecamp fact sheet](https://sandiegozoowildlifealliance.org/pressroom/wildlife-explorers-basecamp-fact-sheet-2022) (2022): lists ocelot as a key Rainforest species, and "three ambassador animal habitats viewed from the bridge".
- [San Diego Zoo Animals & Plants, Ocelot](https://animals.sandiegozoo.org/animals/ocelot) (undated, read 2026-12-30):
  - "During the day, they sleep hidden among bushes, on a tree branch, or inside a hollow tree." They are active mainly at night, dawn and dusk, and are "good climbers and jumpers".
  - Coat: golden, white or cream below; dark spots "arranged in a doughnut shape, with dark tan in the middle", sometimes linked into chains along the sides; two stripes on each cheek, one from the top of the eye over the head, white round the eyes; rings around the end of the tail.

## Estimated

- That an ocelot lives in one of these three habitats, and which one. The fact sheet names the species but not the habitat, and the Zoo rotates its ambassadors.
- The draped pose, the yawn and the stretch are ordinary cat behavior, not from footage of this Zoo's ocelot.
- Sleep is shortened: a real one may sleep for hours. All timing is a guess.
- The limb, decks, their height and place, and the animal's size (about 0.9 m without the tail).
- The model shares its body with the game's big cats, so the build is stockier than a real ocelot's. No sound.

## Checks

- `tests/zoo-ocelot.cjs` follows 20 simulated minutes: it sleeps, yawns, stretches and walks; feet stay on the wood, hanging legs and tail clear the limb, nothing jumps. Clean on six random sequences.
- About 60 frames per second before and after, no page errors.
- Checked in the standalone preview, not the full game.
