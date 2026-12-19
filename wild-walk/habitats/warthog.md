# Visayan warty pigs

The enclosure beside the peccaries is mapped as Visayan warty pigs. The [Wildlife Alliance’s account](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/the-year-of-the-pig) distinguishes those pigs at the Zoo from southern warthogs at the Safari Park. The [Zoo’s wild swine guide](https://animals.sandiegozoo.org/animals/wild-swine-pig-and-hog) describes snout rooting and the spiky crest.

The game now uses `wartyPigLife` for this yard. The pigs lower their snouts and sweep them side to side while standing. They retain a short trot and a loose tail flick. The timing, movement, animal count and enclosure details are estimates.

## Earlier common warthog trial

The following notes record an earlier simulation that applied the wrong species’ behavior to this yard.

Behaviour notes for the two warthogs (`pigActor` with crest, `warthogLife`, `warthogKneel` in `wild-walk/life.js`; yard in `areas.js` next to the peccaries). Before this file they already knelt on their front knees to graze. Quotes are marked; everything else is an estimate.

### Sources
| ID | What | Date | Where |
|---|---|---|---|
| W1 | San Diego Zoo Wildlife Alliance Library fact sheet "Common Warthog", Behavior & Ecology, Locomotion: "Trot and run", "Tail and mane held erect; back rigid (Cumming 2013)", "Quick, springy stride (Meijaard et al. 2011)". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/warthog_common/behavior |

### Changelog
#### 2026-12-17: trotting with the tail up
- Before: the warthogs had no tail and only walked at 0.6 m/s.
- Change:
  - Added a thin tail with a dark tuft. It hangs and now and then flicks while a warthog walks, grazes or kneels.
  - About a third of the times a warthog sets off, it trots for 3-6 s with a quicker, springy diagonal stride.
  - While trotting, the tail swings straight up (W1). It drops back when the warthog slows.
  - The mane bristles were already upright.
- Check:
  - Side view: walking, tail down (rotation 0); trotting, tail vertical (2.8 rad).
  - The first trot came 35 s into the test.
  - Measured 1.4 m covered in 1 s of trot, against 0.6 m/s walking.
  - From path points 5.2 m and 3.5 m away the hanging and the upright tail are both plain.
  - Frame rate was 60. The route check passed.
- Estimates: how often they trot, speed, stride and how long, the tail size and flicks. Running flat out (W1 gives bursts up to 55 km/h) is not modelled in a 15 m yard.
