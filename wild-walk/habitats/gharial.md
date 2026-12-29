# Gharials

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| G1 | SDZWA fact sheet "Gharial", Behavior & Ecology, Activity Cycle: "Basking is the main activity while on land"; "More hours are spent basking in cooler winter months than during the hot summer"; "Winter months - bask from 9:00 AM until 4:00 PM"; "Gaping: resting with jaws wide open"; "Common among basking gharials (10-20 minute periods with head raised ~20 degrees)"; "Fairly social; bask in groups". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/gharial/behavior |
| G2 | SDZWA Story Hub, "Oh, Snap!" (Peggy Scott), quoting Brandon Scott, wildlife care manager for herpetology and ichthyology at the Zoo: "They can lie perfectly still at the bottom of their habitat or just below the surface, waiting for the perfect moment. As a fish swims by, specialized sensory organs along their snout detect even the slightest vibrations in the water. Then, wham! In a split second, their long, narrow jaws snap shut". The Zoo has "Indian gharials and their turtle habitat-mates" on Reptile Walk. | 2026-10-16 | https://sandiegozoowildlifealliance.org/story-hub/2026/10/16/oh-snap |

## Changes

### 2026-12-17: long gapes with the head raised; winter days on the bank
- Source: G1.
- Before:
  - The basker opened and closed its jaws about every minute, with its head flat.
  - One gharial basked while the other swam, and they swapped every few minutes all year.
- Change:
  - A basker now lies with its head lifted about 20 degrees and its jaws wide for 10-20 minutes at a time. Between gapes it closes them for 3-8 minutes, with its head flat.
  - From November to February, between 9:00 and 16:00 on the visitor's clock:
    - A basker usually stays on (80% chance of another 5-15 minutes each time its spell ends).
    - The swimmer heads for a free bank 90% of the time instead of 40%, so both bask together most of the day.
- Check:
  - A close view during a gape shows the snout raised and the jaw down along the ground.
  - From a path point 3.9 m away, looking down from behind it, the basking gharial shows, but the gape is less clear from that angle.
  - Frame rate was 60. The route check passed.
  - The winter-hours rule was not seen in the test: it ran outside 9:00-16:00.
- Estimates: the closed spells, which months count as winter (November to February), how long the extra spells last. The 9:00-16:00 window uses the visitor's clock, not San Diego time.

### 2026-12-29: hunting fish
- Source: G2.
- Before: the pool was an opaque turquoise sheet with no fish. A gharial in it lay on top with its legs showing.
- Change (`gharialHunt`, `gharialShoal`, `gharialLie`, `gharialSplash`):
  - The water is green and see-through a little way down, and reaches the glass. It used to end about 30 cm above the ground there.
  - A swimming gharial rides low, with its eyes and the ridge of its back at the surface.
  - To hunt, it finds a spot where its whole body fits, turns side-on to the path, sinks 5 cm under and lies still. When a fish passes beside its jaws it snaps sideways in about 0.15 s, with a splash.
  - Six strikes in ten catch the fish. It lifts its snout clear of the water, tosses the fish back three times and swallows it. Otherwise the fish darts off.
  - Two or three strikes, then it drifts or hauls out to bask.
  - 16 pale fish swim in a loose shoal. One that is eaten is replaced from the far side a minute or two later.
  - In winter a swimmer now heads for the bank 70% of the time (was 90%), so there is more hunting to see.
- Fix that came with it: the squirrels by this path used to wander into the yard, which is now under water. They stay out.
- Check:
  - From the path, 5.6 m away, the resting gharial, the fish and the raised jaws all show.
  - About 60 fps before and after, no page errors. `tests/zoo-gharial.cjs` follows 25 simulated minutes.
- Verified: lying still just below the surface, the wait for a passing fish, and the split-second snap.
- Estimates: that the Zoo's gharials get live fish in the pool, the kind and number of fish, how often a strike works, tossing the fish back to swallow it (how gharials are known to eat, not in G2), the depth and colour of the water.
- Not shown: the turtles G2 says share the habitat.

### 2026-12-29: splash clean-up
- The splash drops and ring from the hunting change stayed in memory each time the area was left and reloaded. They are now freed when the splash ends or the area unloads.
- A fleeing fish is capped at 2 m/s.
