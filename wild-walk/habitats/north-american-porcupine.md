# North American porcupine

New on 2026-12-29. Before, the three mesh habitats beside the Rainforest bridge had branches and plants but no animals.

A [tamandua](tamandua.md) joined it in the west habitat and an [ocelot](ocelot.md) in the east on 2026-12-30.

## What you see

- A stout, dark porcupine with long pale-tipped hair lives on a wooden deck in the middle habitat, just below eye level.
- About once a minute it does "the twirly bird": it stops, puts up its quills and whirls round two or three times on quick feet.
- Between times it noses about, sits up to gnaw a corn cob held in its front paws, and dozes flat with its eyes shut.
- Best view: the upper bridge on either side of the "Wildlife Ambassadors" sign, near (173.5, 468.5) or (168.5, 467.5), 6 to 7 m from the deck. Right behind the sign it is hidden.

## Verified

- [San Diego Zoo Wildlife Alliance, "Special Delivery"](https://sandiegozoowildlifealliance.org/story-hub/2026/07/03/special-delivery) (2026-07-03): Maizey, a North American porcupine, is "living in her habitat in the Zoo's Denny Sanford Wildlife Explorers Basecamp". Her son Dakota was "perfecting his twirly spins accentuated by fully flared quills".
- [San Diego Zoo Wildlife Alliance, "Maizey's Miracle"](https://sandiegozoowildlifealliance.org/story-hub/2024/09/16/maizeys-miracle) (2024-09-16): Dakota's "signature move 'the twirly bird,' where he quickly spins in a circle and flares up his quills as he plays". Maizey's favorite snack is corn on the cob.
- [Basecamp fact sheet](https://sandiegozoowildlifealliance.org/pressroom/wildlife-explorers-basecamp-fact-sheet-2022) (2022): "Three ambassador animal habitats viewed from the bridge" in the Rainforest. The porcupine it names there is a different species, the prehensile-tailed.
- Satellite imagery shows the mesh habitats south of the bridge.
- Looks: photos of wild porcupines on Wikimedia Commons, and the Zoo's ["The Point of Porcupines"](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/the-point-of-porcupines) (2015-11-13): "brownish or gray", orange front teeth, no quills on the face or belly.

## Estimated

- That a North American porcupine lives in one of these three habitats. The story says only "her habitat" in Basecamp.
- That a visitor would see the spin here. It is Dakota's move, and the 2026 story has him in the show at Wegeforth Bowl. Our one porcupine borrows it, with Maizey's corn.
- That it is out by day: the Zoo calls porcupines largely nocturnal.
- The deck, its height and place, the corn, the leaf cuttings, the animal's size (about 0.65 m without quills or tail).
- The spin's speed (just over one turn a second at most), number of turns, how often it comes, and every other timing.
- It never climbs, though real ones do. No sound.

## Checks

- `tests/zoo-north-american-porcupine.cjs` follows 25 simulated minutes: whole spins, quills up, feet down, never over the deck's edge, the corn at its mouth, nothing jumps. Clean on six random sequences.
- About 60 frames per second before and after, no page errors.
- Checked in the standalone preview, not the full game.
