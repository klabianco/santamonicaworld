# Snow leopards: the long, thick tail

Notes for `snowTail` and the `kind==='snow'` tail in `catActor` (`wild-walk/life.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| S1 | San Diego Zoo snow leopard page: "Location: Center Street". The tail is "a built-in comforter when the cat wraps it around its body for added warmth." The cat's "smoky gray color and blurred black markings" set it apart from other leopards. | undated (seen 2026-12-17) | https://zoo.sandiegozoo.org/animals/snow-leopard |
| S2 | SDZWA Animals & Plants, snow leopard: "The snow leopard's incredibly long, thick, and beautiful tail also helps with balance and is sometimes as long as the cat's body!" "Most active at dawn and dusk". | (c) 2026 | https://animals.sandiegozoo.org/animals/snow-leopard |
| S3 | The same page as S2, family life: "scent marking and claw raking on boulders and tree trunks"; "Even cheek rubbing can spread scent". | (c) 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/snow-leopard |

Not found: an SDZWA fact sheet for snow leopards (the library's mammal list has none).

## Changelog
### 2026-12-29: marking the boulder
- Source: S3.
- Before: the snow leopards never marked anything. (The tiger and another leopard already did.)
- Change (`rockMark`, the end of `tigerMark`):
  - Every few minutes the cat on the ground walks to the big boulder and pushes its cheek along it as it steps past, for 5-7 seconds.
  - About two times in three it then squares up, rears onto its hind legs and rakes its forepaws down the rock for a few seconds.
  - It won't start while the other cat is using the boulder to leap.
- Best view: the path at (-184.4, 347.8), 4-7 m from the cat. Some marks are on the boulder's far side.
- Check:
  - 7, 8 and 9 marks in three runs of 20 simulated minutes, and the leaps still happen (10 or 11 in each).
  - About 60 frames per second, no page errors.
  - First tries: the paws stopped up to 23 cm short of the rock on the sloping ground, and the cat hurried in at 2 m/s. Both fixed.
  - `tests/zoo-snow-leopard.cjs` checks that cheek and paws touch the rock.
- Estimates: how often, the timing, the poses, and that they use this boulder. No scratch marks are left on the rock.

### 2026-12-29: the leap from the boulder
- Source: S2, read again 2026-12-29 (still undated): "Snow leopards stalk their prey, then spring and grab onto it."; they "can jump and pounce on prey as far as six times their body length"; the tail "also helps with balance".
- Before: the cats only hopped to and from the wooden shelf, and walked straight through the boulders.
- Change (`leapPlan`, `boulderLeap`, `roundRocks`):
  - Every minute or two, plus the walk over, one cat springs onto the tall boulder in the middle of the yard, lies down and watches for 9-21 seconds.
  - Then it gathers itself, haunches shifting, and leaps about 6 m to the ground, its tail streaming behind, and runs out a few strides.
  - Both leopard yards: cats now walk round the boulders.
  - Both leopard yards: boulders that poked out through the netting were slid back inside, and no conifer grows out of a boulder.
- Best view: the path at the east end of the yard, near (-176.8, 342.2), about 9 m away. The cat leaps toward it.
- Check:
  - Before, the snow leopards spent 115 seconds of 20 simulated minutes inside a boulder. After, none.
  - 10 leaps in 20 minutes. A 50-minute run, made before the boulder was moved, never stalled.
  - About 60 frames per second before and after, no page errors.
  - `tests/zoo-hoof-primates.cjs` follows two cats for 20 minutes.
  - Later the same day: that test had been running on a fixed random number. With varied numbers a cat sometimes resumed an old walk through a boulder after a leap. Fixed, and six different random runs pass.
- Estimates: that these cats leap from this boulder, how often, and every pose. 6 m is within the "six times" S2 gives for a cat this size (about 1 m long). The flight falls at 9.8 m/s2. The boulder itself was already a guess. Lying on the domed top, the forepaws reach slightly past the rock.

### 2026-12-17: long thick tail that wraps when lying
- Before: the snow leopards had the same thin two-piece tail as the other cats (about 0.75 of the body's length, 4 cm thick), hanging the same way whether walking or lying.
- Change: the snow leopard tail is now five jointed pieces, about 1 m at the cats' size (nearly body length, S2) and about twice as thick, with dark bands near the end and a dark tip.
  - Walking: it's carried low with the end curving up.
  - Lying on the ground: it drops flat to the ground and curls round behind the hindquarters toward the side, the tip twitching now and then (S1).
  - Lying on the high shelf: it hangs straight down instead of curling in the air.
- Check:
  - Close views were checked before and after for the walking, ground-lying and shelf-lying poses.
  - My first version curled the tail out over the shelf edge in mid-air, and a joint-order mix-up lifted the ground curl off the ground. Both are fixed.
  - Frame rate was 60. The route check passed.
- Estimates: the exact length and thickness, the carried curve, how far the curl wraps (round the back and toward the side, not fully over the face), the band pattern. The body is still the shared cat model.
