# Condor Ridge: the California condors

Behaviour notes for the two California condors (`kind 'cal'`, `perchFlier` in `wild-walk/life.js`; the aviary and perches are set up in `areas.js` `eagleTrail`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| C1 | San Diego Zoo Wildlife Alliance Library fact sheet "California Condor", Behavior & Ecology. Gathering the Sun: "During the morning hours, California Condors are often observed with their wings open, oriented towards the sun. This is thought to help dry their feathers and warm their bodies after cool nights." Activity Cycle: "Before flying ... Preen; Extend wings in the morning sun; Dry feathers"; "Begin foraging by mid-morning". | Last Updated 2026-05-01 | https://ielc.libguides.com/sdzg/factsheets/californiacondor/behavior |
| C2 | C1's page, Social Interactions: "Adult breeding pair members engage in mutual preening (Finkelstein et al. 2015a)"; "Intertwine necks, rub heads, nipping"; "Condors commonly interact at close range (often without aggression)". | Last Updated 2026-05-01, read 2026-12-29 | as C1 |
| C3 | San Diego Zoo page: condors eat "with two or more birds often grasping the same piece of meat, rocking back and forth and using each other's weight to rip it apart"; "After eating, they clean their head and neck by rubbing them on grass, rocks, or branches." | undated, read 2026-12-30 | https://animals.sandiegozoo.org/animals/california-condor |
| C4 | C1's page, Self-cleaning: "Rub head/neck on surfaces after feeding". | Last Updated 2026-05-01, read 2026-12-30 | as C1 |
| C5 | "Wide-Winged Wonders": a San Diego Zoo condor keeper "laid out some tasty rat treats for the condors to simulate real rodent carcasses in the wild". | 2019-03-15, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/2019/03/15/wide-winged-wonders |
| C6 | "Started From the Bottom, Now We're Here": the work of a San Diego Zoo condor keeper includes maintaining the exhibit, which takes "an enormous amount of patience since California condors really enjoy tearing up the plants in their exhibit". | 2019-03-15, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/2019/03/15/started-from-the-bottom-now-were-here |
| C7 | San Diego Zoo Wildlife Alliance, "Native Plant Gardens": in Elephant Odyssey "the condor habitat is filled with local cactus, agave, and Tecate cypress". | undated, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/native-plant-gardens |
| C8 | iNaturalist photos of Tecate cypress, Shaw's agave and coast prickly pear, for how the plants look. | read 2026-12-30 | https://www.inaturalist.org |

## Changelog
### 2026-12-17: wings open to the morning sun
- Before: a condor spread its wings for 5-15 s now and then at any hour, facing its usual direction.
- Change:
  - Morning means the sun is low in the east: altitude 0.03-0.6 rad, east of north-south. Without a sun position it falls back to 7:30-10:30.
  - In the morning, most rests (80%) end with the condor turning on its perch to face the sun and holding its wings open for 40-120 s (C1).
  - It flies between perches less then.
  - Afternoons are unchanged.
- Check:
  - Clock set to 8:30: the two condors had their wings open 68% and 80% of a 2-minute sample, turned toward the morning-sun direction.
  - Clock set to 13:30: 0% and 0%.
  - Eye level from a path point 15.7 m away: the condor on the low rock perch shows with its wings spread, partly behind a building edge. The nearest path point (10.5 m) looks into a rock wall.
  - Frame rate was 60. The route check passed.
- Estimates:
  - The hours and how long a spread lasts.
  - How much less they fly.
  - Facing the sun with the chest rather than the back: C1 says only "oriented towards the sun".
  - The Andean condors and eagles (same code) are unchanged.

### 2026-12-29: the two condors preen each other
- Source: C2. About condors in general; nothing found says these two are a pair.
- Before: they always sat on separate perches and never met. The head sat straight on the body, with no neck to move.
- Change (`condorPose`, `condorNeck`): every 2.5-5 minutes, when neither is sunning or flying, one flies in beside the other on the low rock nearer the path. They turn to face each other. One nibbles through the other's neck while it bows its head, they rub heads with necks crossed, then they swap. After 27 s the guest flies off. The bare neck shows only while it is stretched out.
- Check:
  - 50 simulated minutes at 13:00: 13 meetings. Before: none.
  - From the path 10.5 m away the heads together can be seen between the aviary posts. The first version used the other rock, where a building hid one bird.
  - 60 fps before and after, no page errors. `tests/zoo-birds.cjs` checks that the bill reaches the neck, that they keep apart, and that nothing jumps.
- Estimates: that these two are a pair, how often, how long, the order, the neck's length and colour.
- Not shown: nipping. In the morning they mostly sun themselves instead, so they meet less.

### 2026-12-30: two condors pull a piece of meat apart
- Source: C3, C4, C5. About condors in general, except C5, which shows keepers here lay food out for them.
- Before: they never ate.
- Change (`condorMeal`): a piece of meat lies on the side of the low rock that faces the path. The pair meet there, both grip it, lift it and rock back and forth for 7 s until it tears. Each throws its head back and swallows its half. Then both bow down and rub their heads on the rock for 6 s. 24 s in all.
- Meals take turns with the preening visits. New meat turns up at least 5 minutes later, and only while the visitor is looking away or more than 45 m off.
- Where to stand: the path at about (-54.2, -175.8), 11.7 m away and clear of the aviary posts. The nearest point (8.5 m) has a post in front of one bird.
- Check: `tests/zoo-condor-meal.cjs`, six seeds, 50 minutes each, run at 13:00 with the real aviary set-up.
- Estimates: the place, size and look of the meat, that it is served on the rock, how often, all timings, that both get half. The zoo's own condors are fed whole small animals (C5); a plain piece of meat stands in for that.

### 2026-12-30: a planted habitat, and condors that tear it up
- Source: C6, C7, C8.
- Before: grass, three boulders and a dead tree. The birds never touched a plant.
- Change (`condorGarden` in `areas.js`; `condorTear`, `condorLitter` in `life.js`):
  - Seven Tecate cypresses, eight agaves, five prickly pears and six barrel cacti.
  - One condor flies down beside a young cypress near the visitors, takes a sprig in its bill, tugs until it snaps, shakes it and drops it. Four sprigs a visit, about 30 s. The bush leans with each tug and springs back.
  - The sprigs stay on the ground. After two visits the bush is made good and the litter cleared, only while the visitor looks away or is more than 45 m off, as if a keeper had been by.
  - Preening and shared meals still happen between visits.
- Where to stand: the path at about (-54.2, -175.8), 13 m away.
- Check: `tests/zoo-condor-garden.cjs`, four seeds, 40 minutes each. 60 fps before and after, no page errors, in the standalone preview.
- Verified: that the zoo's condors tear up their plants, and the three kinds of plant.
- Estimates: which plant they tear and how, how often, all timings, where each plant stands, how many, and the kinds of agave (Shaw's) and cactus (prickly pear, coast barrel).
