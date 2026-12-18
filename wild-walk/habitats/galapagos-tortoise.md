# Galapagos tortoises

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| GT1 | SDZWA fact sheet "Galapagos Tortoises", Behavior & Ecology, Activity Cycle: "Rest about 16 hours per day"; "Rest in sun/shade for much of the day"; sleep-like behaviours: "Rest plastron on ground", "Relax limbs", "Rest head on plastron or on ground/object", "Close eyes"; "Warmer hours: head and limbs extended"; "Cooler hours: head and limbs withdrawn". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/galapagostortoises/behavior |
| GT2 | Same fact sheet, Social Behavior, Dominance behaviors: "Establish dominance ranks by stretching necks and comparing neck lengths (Schafer 1982; Orenstein 2012)"; "'He who can stretch his neck highest wins.'"; "Observed in both saddleback and domed GGTs"; "Compete for food, mates, and resting sites". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/galapagostortoises/behavior |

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
