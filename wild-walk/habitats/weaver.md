# Acacia Woodland aviary, Africa Rocks: black-headed weavers

Notes for `weaverActor`, `weaverNest` and `weaverTree` in `wild-walk/life.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| W1 | SDZWA Story Hub (ZOONOOZ), "Woodland Wonders": the walk-through aviary in the Acacia Woodland. "Look for the intricate, hanging nests of the black-headed weavers *Ploceus cucullatus*. After a male builds his nest from strips of leaves, he hangs below the entrance, calling and flapping his wings, in hopes of attracting a female who appreciates his handiwork." | 2017-05-08 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/woodland-wonders |
| W2 | San Diego Zoo, "Black-headed Weaver": the same behaviour. "As you wander through Africa Rocks' Acacia Woodland, watch for the black-headed weavers' intricate hanging nests." | undated; read 2026-12-29 | https://zoo.sandiegozoo.org/animals/black-headed-weaver |

## Changes

### 2026-12-29: a weaver hangs under his nest and beats his wings
- Before: this aviary had other birds, but no weavers and no nests.
- Change:
  - A small thorn tree stands on the mound inside the bend of the path, with five hanging nests: two finished and green, one dried to straw, one half built, one just a ring.
  - One male flies to a finished nest, grips the entrance, hangs upside down and beats his wings in bursts for 9-15 s, showing the yellow underneath. The nest swings under him.
  - In between he strips a piece of leaf, carries it to the half-built nest and works it in, or rests on a twig. He stays on the twig at night.
- Check:
  - From the path at (-38.6, -40.6) the nests hang above eye level about 3 m away. The bird is small, true to life, but the yellow and the wingbeats show.
  - About 60 fps before and after, no page errors. `tests/zoo-weaver.cjs` follows him for 15 simulated minutes.
- Verified for this aviary: the species, hanging nests, leaf strips, hanging below the entrance and flapping (W1, W2).
- Estimates: the tree and its place, how many nests and males, the nests' stages, the colours in detail, every timing, and that he displays all year.
- Not shown: his calls (this world has no sound yet) and the females.
