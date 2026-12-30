# Gharials

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| G1 | SDZWA fact sheet "Gharial", Behavior & Ecology, Activity Cycle: "Basking is the main activity while on land"; "More hours are spent basking in cooler winter months than during the hot summer"; "Winter months - bask from 9:00 AM until 4:00 PM"; "Gaping: resting with jaws wide open"; "Common among basking gharials (10-20 minute periods with head raised ~20 degrees)"; "Fairly social; bask in groups". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/gharial/behavior |
| G2 | SDZWA Story Hub, "Oh, Snap!" (Peggy Scott), quoting Brandon Scott, wildlife care manager for herpetology and ichthyology at the Zoo: "They can lie perfectly still at the bottom of their habitat or just below the surface, waiting for the perfect moment. As a fish swims by, specialized sensory organs along their snout detect even the slightest vibrations in the water. Then, wham! In a split second, their long, narrow jaws snap shut". The Zoo has "Indian gharials and their turtle habitat-mates" on Reptile Walk. | 2026-10-16 | https://sandiegozoowildlifealliance.org/story-hub/2026/10/16/oh-snap |
| G3 | SDZWA Story Hub, "A Jewel of a Pool" (Karyl Carmignani), with Tommy Owens, senior keeper of reptiles: the pool "with basking logs and sandy beaches is home to about 15 species". "Gigantic narrow-headed softshell turtles who lumber into circular underwater 'sand pits' and quickly dig themselves in"; "they can swiftly shoot their narrow head out two feet or so to catch a hapless fish"; one "remained tucked beneath a veil of sand without coming up for air". A photo shows a "turtle tub". | 2018-06-26 | https://sandiegozoowildlifealliance.org/story-hub/2018/06/26/a-jewel-of-a-pool |
| G4 | San Diego Union-Tribune report, reprinted by the News Tribune, "After long wait, San Diego Zoo welcomes 41 endangered turtle hatchlings", quoting the Zoo's herpetology curator: the narrow-headed softshells are a trio (two females, one male) that "live in Mesa Crocodile Habitat along with other turtles and Indian crocodilians known as gharial"; the pool has "several shallow underwater perches where turtles can burrow into sand, as well as beach areas where they can sit in the sun and nest". | 2022-10-09 | https://www.newstribune.com/news/2022/oct/09/after-long-wait-san-diego-zoo-welcomes-41/ |
| G5 | Visitor photo, "Turtle Stretching Its Neck": a male painted terrapin at San Diego Zoo on pale wood or rock at a pool's edge, sand behind it. Its front is raised and its neck is stretched up. Olive-cream shell with three broken black stripes and dark rim blotches, rust neck, whitish head with a red stripe. | 2008-02-25 | https://commons.wikimedia.org/wiki/File:Turtle_Stretching_Its_Neck.jpg |
| G6 | San Diego Zoo, "Turtle and Terrapin": a large pond "features narrow-headed softshell turtles, painted terrapins, stripe-necked turtles, Fly River turtles, and a Malaysian giant turtle". | undated; read 2026-12-29 | https://zoo.sandiegozoo.org/animals/turtle-and-terrapin |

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

### 2026-12-29: a softshell turtle in its sand pit
- Source: G3; G2 still mentions the gharials' "turtle habitat-mates" in October 2026.
- Before: gharials and fish only.
- Change (`softshellActor`, `softshell`):
  - A round sand pit lies on the bottom, about 3.7 m from the path.
  - A narrow-headed softshell turtle wriggles into it, flinging sand, until only its snout shows.
  - When a fish passes, it shoots its neck out about 60 cm in an eighth of a second. A little over half the strikes catch the fish.
  - After two or three strikes it shakes off the sand, swims for about half a minute and comes back.
  - The gharials swim round the pit, do not stop on it, and pause when the turtle is right beside them.
- Check:
  - From the path the pale pit shows clearly through the water. The snout is small but visible; the digging and the strike are easy to see.
  - About 60 fps before and after, no page errors. `tests/zoo-softshell.cjs` follows it for 25 simulated minutes.
  - The first version never found its way home after a swim. Fixed before shipping.
- Verified: the species, the pit, the digging, the strike and its reach (G3, from 2018).
- Estimates: that this species is still there, one turtle, where the pit is, the shell's size (about 75 cm), the success rate and the timings.
- Not shown: the other turtle species G3 names, and the basking logs.
- Added later the same day: G4 confirms three softshells were in this pool in 2022. We show one.

### 2026-12-29: a painted terrapin stretches its neck in the sun
- Sources: G5 for the pose and colours, G3 and G4 for basking logs and sandy beaches, G6 for the species.
- Before: this corner by the glass was bare dark dirt.
- Change (`terrapinActor`, `terrapinLog`): a strip of sand, a pale log running down into the water, and a male painted terrapin on it. It raises its front and slowly slides its neck up toward the sky, looks about, then folds down to rest and blinks. At night it stays tucked in.
- Check: seen through the glass from the nearest path point, under the handrail. About 60 fps before and after, no page errors. `tests/zoo-terrapin.cjs` follows it for 15 simulated minutes by day and one by night.
- Verified: this species basking like this at the Zoo (G5), and basking logs and beaches in this pool (G3, G4).
- Estimates: that G5 shows this same pool, and that the terrapins are still there (G6 has no date and gives "Discovery Outpost" as the place); the log's and sand's shape and position; its size (shell about 40 cm); all timings; being tucked in at night. The bright head is from a February photo. We show it all year, though it may fade outside the breeding season.
- Not shown: it never leaves the log to swim, and there is no female.

### 2026-12-29: the softshell comes up for air
- Source: G4, quoting the Zoo's curator: "looks like a snorkel and very long necks". The report adds that to breathe, the turtle "stretches its neck up to the water's surface to take a gulp of air. They do that every half hour or so."
- Before: the buried turtle never breathed.
- Change (`softshell`, mode `breathe`): the neck slides up out of the sand until just the nose is clear of the water. Small rings spread from it for a few seconds, then it slides back down.
- Fixed at the same time: gharials still swam over the sand pit in the real pool. The check above used a made-up pool and missed it. They cut across on leaving their bank, and some hunting spots were too close. In the real pool they now stay off it for nearly six simulated hours, and `tests/zoo-softshell.cjs` uses the real pool's outline.
- Check: seen from the path through the glass, about 60 fps before and after, no page errors.
- Verified: the neck stretch, the gulp and the snorkel nose (G4, 2022).
- Estimates: it breathes every 3-6 minutes here so visitors have a chance to see it, far more often than the real half hour. The breath's length and the ripples are guesses too.
