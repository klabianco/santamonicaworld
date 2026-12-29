# Malayan tapirs (Tiger Trail)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| TP1 | SDZWA fact sheet "Tapir", Behavior & Ecology: Activity Cycle "Constantly foraging when awake"; Locomotion "Walk with snout close to ground (detection of food, predators, other tapirs)", "Move in zig-zag constantly foraging". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/tapirs/behavior |
| TP2 | San Diego Zoo Animals & Plants "Tapir": "a large pool provides a great place for the tapirs to take a dip. The animals don't swim; instead, they hold their breath, sink to the bottom, and walk!" | page undated; read 2026-12-17 | https://zoo.sandiegozoo.org/animals/tapir |
| TP3 | San Diego Zoo Animals & Plants "Tapir": the snout "can be used as a snorkel when the tapir is underwater"; "When frightened, tapirs can take to the water and breathe with their snout poked above the surface like a snorkel"; "Tapirs like to spend a lot of time in the water". | page undated; read 2026-12-29 | https://animals.sandiegozoo.org/animals/tapir |

## Changes

### 2026-12-17: zig-zag foraging, snout low
- Source: TP1.
- Before: tapirs walked straight from one random spot to the next, head level, with 5-15 s stops.
- Change:
  - Half the time a tapir sets off away from the pond, it forages instead.
  - Its head drops so the snout is near the ground, and it weaves along in 1.6 m legs, angled about 35 degrees alternately left and right of its heading.
  - It pauses 0.5-1.4 s at each turn (head down, sniffing) for 6-10 legs.
  - Near the fence it turns its heading away and keeps weaving.
  - After the run it stops as usual.
- Check:
  - First test: runs ended after 2-3 legs at the fence buffer in this small yard. Fixed by turning away from the fence.
  - Second test: a foraging tapir's position was recorded every 0.25 s for 30 s. It foraged throughout, tracing a stepped zig-zag about 8 m long.
  - From the path at 5.7 m it shows behind the low wall.
  - Frame rate was 60. The route check passed.
- Estimates: leg length and angle, how long it sniffs at each turn, how often it forages this way, how low the head goes.

### 2026-12-17: sunbathing on its side
- Source: the same fact sheet, Behavior & Ecology, photo caption "Warmth of the Sun": "Tapirs usually rest and hide in the forest during the day. However, this tapir living at the San Diego Zoo is taking advantage of its safe home by having a nice sunbathe."
- Before: tapirs never lay down; they walked, foraged and waded.
- Change:
  - While the sun is well up, about one stop in five, a tapir lies down flat on its side and basks for 2.5-5 minutes.
  - "Well up" means sun altitude above 0.25 rad, or 9:00-16:00 when no sun position is available.
  - Lying down, it rolls over in about 2 s: legs out, head resting, breathing slowly. Then it rolls back up and walks on.
  - Not while foraging in its zig-zag or at the pond.
- Check:
  - Test clock set to 12:30. The first sunbathe came 72 s into the test.
  - Roll 1.42 rad. Body centre 0.44 m above the ground.
  - The close view shows it flat on its side.
  - From a path point 11.7 m away it reads plainly as a tapir lying with its legs out.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the pose (from the photo's description, not the photo itself), that any open spot counts as sunny.

### 2026-12-17: sinking and walking along the pond bottom
- Source: TP2.
- Before: a tapir in the pond only stood with its back and head above the water.
- Change (`tapirDive`):
  - A few seconds (4-10 s) after a tapir stops in the pond, there is an even chance it sinks out of sight. A ring spreads on the surface where it went down.
  - It walks slowly along the bottom (0.3 m/s) for 15-40 s, turning back before the pond's edge. A faint swirl marks the surface just ahead of it.
  - It comes up a few metres on, with another ring. It won't walk off until it has surfaced.
  - The pond is opaque, so the walk itself can't be seen.
- Check (viewed from the nearest path point, 8.5-9.4 m away through the glass):
  - The tapir stood in the pond, then went down inside a spreading ring. Then only the swirl showed.
  - Natural dives came 36 s and 79 s after a tapir entered the pond. They lasted 36 s and 33 s.
  - The first version left part of the back 5 cm above the surface, which showed as a white fleck. The dive now goes 0.65 m deeper than wading, and the tapir's top sits 0.10 m under.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the pace, the ring and swirl. How long real tapirs stay under isn't on the page.

### 2026-12-29: snorkelling
- Source: TP3.
- Before: once a tapir sank, only a faint swirl showed until it came up again. Near the edge its side poked out through the pond's bank.
- Change (`tapirDive`):
  - Every 7-12 s under water, a tapir slows, tips its head back and pokes just the tip of its snout above the surface for 5-8 s. Then the snout slips under again.
  - Dives last 25-55 s (were 15-40 s) and start 70% of the time a tapir stops in the pond (was 50%).
  - Tapirs dive only where their whole body is clear of the bank (`tapirOut`).
- Check:
  - From the nearest path point, 8.6-10.1 m away through the glass, the dark snout shows on the water. It is small: about 10 cm.
  - About 60 fps before and after, no page errors.
  - `tests/zoo-tapir.cjs` follows two tapirs for a simulated hour: only the snout breaks the surface, nothing shows between breaths, and no part reaches the bank.
- Verified for tapirs in general: using the snout as a snorkel. The page ties it to being frightened in one place and says it more generally in another.
- Estimates: that these tapirs do it unprompted, how often, how long, the pose.
