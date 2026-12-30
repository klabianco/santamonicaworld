# Dwarf caiman

New on 2026-12-30. Before, the ground between the lower Rainforest walkway and the bridge stairs at Basecamp was bare.

## What you see

- A small, dark, rock-edged pool with fallen leaves on the water. A chestnut-headed dwarf caiman lives in it.
- Much of the time it hangs at the surface with little more than its eyes, nostrils and the plates of its back showing. Then it sinks without a splash, stays down for up to half a minute, and drifts up again.
- Every few minutes it slides out onto a mud bank and lies still, sometimes with its eyes shut.
- Best views: the lower walkway near (182.6, 459.6), about 5 m away, or the stair landing near (175.2, 461.5), looking down.

## Verified

- [San Diego Zoo Wildlife Alliance, "Powerful Predators"](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/powerful-predators-of-amazonia) (2023-08-10): the Zoo's reptile team cares for dwarf caimans "in Jake's Cool Critters at Wildlife Explorers Basecamp". "At under six feet, the dwarf caiman is the smallest crocodilian."
- [Basecamp fact sheet](https://sandiegozoowildlifealliance.org/pressroom/wildlife-explorers-basecamp-fact-sheet-2022) (2022): the Rainforest has a "watery caiman habitat" and a two-level bridge.
- [The Zoo's Basecamp page](https://zoo.sandiegozoo.org/wildlife-explorers-basecamp) (undated, read 2026-12-30): "a multilevel outdoor environment filled with caiman and tortoises".
- [SDZWA Library dwarf caiman fact sheet](https://ielc.libguides.com/sdzg/factsheets/dwarf-caiman/characteristics) (updated 2026-01-14): short, often concave snout, bony plates over the eyes, brown iris, rich brown to black color, dark marks on the lower jaw, tail about half the body length, males to 2.0 m and females to 1.5 m. Described as solitary, so there is one.

## Estimated

- Where the outdoor caiman habitat is. It was placed on open ground with sun and a clear view; no photo or map of the real one was found.
- That it is a dwarf caiman outdoors. The story places the dwarf caimans in the Cool Critters building.
- The pool's size and depth, rocks, log, plants, mud bank, and the clear panels along the walkway.
- Floating, sinking and resting are ordinary crocodilian behavior, not from footage of this animal. All timing is a guess. It is 1.35 m long.
- The model shares its body with the dwarf crocodile. No sound.

## Checks

- `tests/zoo-dwarf-caiman.cjs` follows 21 simulated minutes: eyes and nostrils stay just out of the water, it sinks right under, rests on the bank, stays inside the pool, nothing jumps. Clean on six random sequences.
- Known fault: sliding on or off the bank, its hindquarters can dip up to 5 cm into the mud.
- About 60 frames per second before and after, no page errors.
- Checked in the standalone preview, not the full game.
