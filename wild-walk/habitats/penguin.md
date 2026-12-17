# Penguin Beach: the African penguins

Behaviour notes for the penguins in `wild-walk/life.js` (Penguin Beach section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| P1 | SDZWA fact sheet "African Penguin", Behavior & Ecology: allopreening, "mutual preening between chicks, chicks and parents, breeding pairs, and colony members (Eggleton and Siegfried 1979)", "believed to reduce aggression"; "ecstatic" and "loud mutual" displays. | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/behavior-page |
| P2 | Same fact sheet, Physical Characteristics: "whitish, bare skin over eye (becomes pinkish-red in hot conditions)". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/africanpenguin/characteristics-page |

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
