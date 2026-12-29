# Polar Bear Plunge: the swimming polar bear

Notes for the swimming bear in `wild-walk/life.js` (`polarSwimmer`, `swimmer`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| PB1 | SDZWA fact sheet "Polar Bear", Behavior, Swimming and diving: "Swim using oar-like forepaws"; "Forelimbs and large forepaws propel animal forward with a stroke like a dog swimming"; "Hind limbs trail behind serving as a rudder"; "Head and shoulders held above water"; dives "up to 5 m (15 ft) most common". | last updated 2026-03-31 | https://ielc.libguides.com/sdzg/factsheets/polarbear/behavior |
| PB2 | San Diego Zoo Animals & Plants "Polar Bear": "From the underwater viewing room, you can see how agile and playful these Arctic bruins really are. In fact, they're known to swim right up to the glass to check out all the humans on display." | page undated; read 2026-12-17 | https://zoo.sandiegozoo.org/animals/polar-bear |
| PB3 | San Diego Zoo Animals & Plants "Polar Bear", At the Zoo: outdoor viewing follows the water level up to the beach area, "where bears often dig around or take a nap—just like they would in the Arctic". | undated; read 2026-12-29 | https://animals.sandiegozoo.org/animals/polar-bear |
| PB4 | Polar Bears International, "Behavior": "Landlocked bears sleep on the tundra or dig sleeping pits in the sand or gravel ridges along the shore." | undated; read 2026-12-29 | https://polarbearsinternational.org/polar-bears-changing-arctic/polar-bear-facts/behavior/ |
| PB5 | San Diego Zoo Animals & Plants "Polar Bear", Family Life: "Polar bears are highly intelligent and playful"; "Individual polar bears have been observed sliding repeatedly downhill or across ice for no apparent reason other than just for the fun of it!" | undated, © 2026; read 2026-12-29 | As PB3 |

## Changelog
### 2026-12-16: forepaws paddle, hind legs trail
- Before: all four legs paddled, the hind legs hanging down and kicking.
- Change: the forepaws reach and pull in turn like a dog's (PB1). The hind legs stream out behind, barely swaying, as a rudder (PB1). This applies at the surface and in dives.
- Check:
  - Measured at the surface: the hind paws now sit about 0.55 m under the water, trailing, against about 1 m hanging straight down before.
  - The head stays about 0.6 m above the water and the back about 0.3 m (PB1, "head and shoulders held above water", unchanged).
  - The first stroke reached so far forward that a forepaw broke the surface ahead of the head. With the reach cut, the forepaws stay at least 0.35 m under water.
  - From above the water the change is small, since the legs are mostly hidden; it shows most in dives. No new meshes. The route check passed.
- Estimates: stroke rate and reach, the rudder sway.

### 2026-12-17: swimming over to look at the visitor
- Source: PB2.
- Before: the swimming bear swam laps and dived, paying no attention to visitors.
- Change:
  - When the visitor stands within about 9 m of the pool's edge, every 20-40 s there is an even chance the bear heads for the edge nearest them.
  - It stops about 1.5 m out (further if the edge is tight), turns to face the visitor with its head raised and the ripple ring around it, and paddles slowly in place for 6-12 s. Then it swims off. It doesn't dive for at least 6 s after.
  - The code has no marked place for the underwater viewing glass, so "the glass" is whichever stretch of edge the visitor is nearest. This works from the glass rail beside the pool.
- Check:
  - Standing at the nearest path point to the pool (2.8 m from the water edge), the bear came over 25 s in.
  - It faced the visitor exactly (heading error 0.02 rad), 3.9 m away, with the visitor's eye 1.7 m above it.
  - The visitor's own view through the glass: the bear's face and raised head straight ahead, the ripple ring around it.
  - 14 s later it had swum off.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, how close, the 9 m reach, the head pose. No underwater approach to a viewing window, no pawing at the glass.

### 2026-12-29: digging a bed on the shore and napping in it
- Sources: PB3, PB4.
- Before: the shore bear walked, sniffed, stood up and lay down wherever it stopped. It never dug.
- Change:
  - Every few minutes the shore bear (the one out of the water) heads for one of two bed spots. It rakes with one forepaw, then the other, for 16-22 s, throwing earth back between its hind legs.
  - A dark hollow with a low rim spreads out under it. It lies down in the hollow for about 2-4 minutes.
  - The bed stays. Before the next nap there the bear only tidies it for a few seconds.
- Check:
  - From the covered viewing by the glass at (-359.6, 317) the digging bear is about 10 m away in plain view, and the flying earth shows.
  - Two runs of 25 simulated minutes: 5 and 3 digs, 6 and 5 naps, no jumps.
  - 60 fps before and after, no page errors. `tests/zoo-path-plunge.cjs` follows the bear for 20 simulated minutes.
  - The first version could get stuck behind a tree or the pool and never reach a bed. It now goes round the pool in steps, and wanders off before trying again. Started from seven places round the pool, it dug within 6 minutes each time (before the tree fix), and six test runs in a row passed after it.
- Verified for this zoo: bears dig around and nap on the beach. Verified for the species: sleeping pits near the shore.
- Estimates: where the beds are (open, level ground in view of the path), their size and color, how long it digs and naps, and the strokes. The real beach isn't modelled: the zoo's page doesn't say what it is made of.
### 2026-12-29: sliding down the bank for fun
- Source: PB5.
- Before: the shore bear wandered, dug and napped. It stood level on sloping ground, so its paws missed the slope by 26 cm on average.
- Change:
  - Every few minutes the shore bear goes to the top of the bank above the beds. It lies down facing downhill, kicks off with its hind legs and slides about 7 m on its belly, dropping about 2 m. It gets up, walks back to the top and goes again, two or three slides in all.
  - The bear now leans with the slope whenever it is on all fours or lying down. The paws miss the ground by about 8 cm on average.
- Check:
  - From the covered viewing by the glass at (-359.6, 317) the sliding bear is about 12 m away in plain view and comes towards the visitor.
  - 25 simulated minutes: 11 slides, 5 digs, never in the pool or outside the yard, no jumps.
  - 60 fps before and after, no page errors. `tests/zoo-path-plunge.cjs` checks the slides, the speed and that the belly touches the ground.
- Verified for the species: sliding downhill repeatedly. The zoo's page doesn't say its own bears do it.
- Estimates: where it slides, the speed (up to 2.7 m/s), how often, the number of slides, the pose and the kicks. The bank here is bare earth and grass, not ice, so a real bear would slide less easily.
- Still open: the zoo's animals cast no shadow, so the bear can look slightly above the ground although it touches it.
