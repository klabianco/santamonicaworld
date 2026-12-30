# Galapagos tortoises

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| GT1 | SDZWA fact sheet "Galapagos Tortoises", Behavior & Ecology, Activity Cycle: "Rest about 16 hours per day"; "Rest in sun/shade for much of the day"; sleep-like behaviours: "Rest plastron on ground", "Relax limbs", "Rest head on plastron or on ground/object", "Close eyes"; "Warmer hours: head and limbs extended"; "Cooler hours: head and limbs withdrawn". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/galapagostortoises/behavior |
| GT2 | Same fact sheet, Social Behavior, Dominance behaviors: "Establish dominance ranks by stretching necks and comparing neck lengths (Schafer 1982; Orenstein 2012)"; "'He who can stretch his neck highest wins.'"; "Observed in both saddleback and domed GGTs"; "Compete for food, mates, and resting sites". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/galapagostortoises/behavior |
| GT3 | San Diego Zoo Animals & Plants "Galápagos Tortoise": "At the San Diego Zoo, Galápagos giant tortoises are offered Bermuda hay, cactus pads, and romaine lettuce"; they "use the bony outer edges of their mouth to bite off and mash food and then quickly swallow it"; "prickly pear cactus (a favorite)". | page undated; read 2026-12-29 | https://animals.sandiegozoo.org/animals/galapagos-tortoise |

## Changes

### 2026-12-17: long rests, pose by time of day
- Source: GT1.
- Before: the four tortoises walked almost constantly, with 6-20 s stops. They sometimes rose tall or tucked their heads in briefly.
- Change:
  - Half the time a tortoise stops, it settles its shell flat on the ground for 2-6 minutes.
  - In warm hours on the visitor's clock, its legs sprawl out sideways and its neck lies stretched along the ground. Warm hours are 11:00-16:00, or 10:00-17:00 from May to October.
  - At other times it pulls head and legs in.
  - The pose is chosen when it settles.
- Check:
  - Close views of the same resting tortoise in both poses: cool (forced by the test's 5 a.m. clock), and warm (forced in the test).
  - From a path point 8.6 m away, the resting tortoise reads plainly beside a standing one.
  - Frame rate was 60. The route check passed.
- Estimates: the warm hours, how often and how long they rest, the poses. Eyes aren't drawn, so "close eyes" isn't shown.

### 2026-12-18: neck contests
- Source: GT2.
- Before: a tortoise sometimes rose tall alone, but tortoises never faced each other.
- Change (`tortoiseFaceOff`, `TORTS`, and `rise:tortoiseRise` added to the yard's roam call in `areas.js`):
  - When a tortoise has been stopped for a while (1-3 minutes at first, then rechecking every 5 s), it looks for another stopped tortoise within 10 m. Either one gets up first if it was resting.
  - It plods over at walking pace (0.12 m/s) while the other turns to face it.
  - Head to head (centres about 1.5 m apart), both push up on straightened legs and stretch their necks high, heads swaying a little, for 8-14 s.
  - The loser (chosen by chance) drops its neck, pulls its head in and turns away. The winner sinks back down.
  - A tortoise waits 4-9 minutes before its next contest.
- Check:
  - Untouched: the first contest started 247 s into a run, and the two were face to face 54 s later.
  - The first two versions never started a contest in 4-10 minutes, because the timer only ran while a tortoise stood without resting.
  - Forced run (two tortoises placed 3 m apart): face to face at 15 s, both standing tall (`facing` on both), ended 11 s later.
  - From the nearest clear path point (15 m away), the two raised shells and the necks between them are visible across the yard.
  - Frame rate was 60. The route check passed.
- Estimates: how often, the reach, how long, the poses, who wins. Real contests are mostly between males; sexes aren't modelled.

### 2026-12-29: cactus pads and romaine
- Source: GT3.
- Before: the yard had no food in it, and the tortoises never ate.
- Change (`tortoiseFood`, `tortoiseSpot`, `tortoiseStop`, `tortoiseEat`):
  - Six cactus pads and four bunches of romaine lie on the ground about 6 m from the path.
  - A tortoise plods up to one, reaches down with its mouth open, clamps on, tugs a piece off, lifts its head, mashes it a few times and swallows. It takes 8-11 bites, one every 7 s or so, and the food shrinks to nothing.
  - The two tortoises nearest the food start hungry. After that, half of all walks go to food while any is left. No two share a piece.
  - Eaten food comes back when the yard is loaded again, or once it is all gone and the visitor is more than 70 m away.
- Also fixed:
  - A tortoise standing tall dropped up to 15 cm in one frame when it stopped to rest or was picked for a neck contest. It now sinks.
  - The loser of a contest popped up 11 cm when it ended. It now rises slowly out of its tuck. A tucked tortoise's shell now sits lower too.
  - The loser of a neck contest turned away at up to 1.6 rad/s. It now turns at 0.4 rad/s at most.
- Check:
  - From the path, 6.1 m away, both the food and the tortoises eating it are in clear view over the parapet.
  - 60 fps before and after, no page errors.
  - `tests/zoo-tortoise.cjs` follows the herd for 40 simulated minutes.
- Verified: the foods, and that they bite off, mash and quickly swallow.
- Estimates: where the food is put, how much, that it lies loose on the ground, the pace, the tug. Bermuda hay isn't shown.

### 2026-12-29: the mud wallow
- Sources: GT4 = the San Diego Zoo page in GT3: tortoises spend their time "eating, relaxing in the sun, or wallowing in puddles"; "At night, they may rest partially submerged in mud, water, or brush to keep warm during cool evenings. Mud wallows can also keep a tortoise cool during the day." GT5 = zoom-20 aerial imagery of the yard (date not shown, read 2026-12-29): two brown pans about 4 m across, ringed with pale stone, near the path, and a third toward the building.
- Before: a dry dish about 2.3 m across with a stone ring. Nothing ever used it.
- Change (`TORT_PAN`, `tortoiseWallow`, `tortoisePan`, `mudWallow`): a stone-ringed mud pan about 4 m long with a gap on the yard side. One tortoise at a time plods in facing the path, rocks itself down until the mud reaches the rim of its shell, and soaks 90-200 s by day or 5-7 minutes at night. It walks out with a tide line of mud on its shell, which dries off over about four minutes. One is already soaking when the yard loads.
- Best view: the rail near (59.4, 444.4), about 5.5 m away.
- Also fixed: every tortoise had a strip of green in its mouth all the time. The bite of lettuce was baked into the jaw, so it could not be hidden.
- Check: `tests/zoo-tortoise-mud.cjs` (one simulated hour, several seeds): turns are taken, only the gap is used, no overlaps or jumps. About 60 frames per second before and after, no page errors.
- Verified: wallowing by day and at night; that the real yard has stone-ringed pans here.
- Estimates: the pan sits about 1.2 m west of its place in the aerial, to clear a tree in our yard. That the brown in the aerial is mud, how deep it is, the gap, how often and how long they soak, and the rocking.
