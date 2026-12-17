# Outback: the wombats

Behaviour notes for the two wombats (`wombatHold`/`wombatLife` in `wild-walk/life.js`; yard, log and mound in `areas.js` `outbackYards`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| W1 | San Diego Zoo Wildlife Alliance Library fact sheet "Wombats", Behavior & Ecology. Burrowing: "Digs several strokes with one forefoot then switches sides"; "Backs up pushing loosened soil behind". Activity Cycle: "Generally nocturnal - little activity during day"; "May bask in sun at/near burrow entrance during cooler months". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/wombats/behavior |

## Changelog
### 2026-12-17: digging with one forefoot, then the other
- Before: when digging, the two front feet alternated on every stroke, about 2.2 strokes a second each.
- Change:
  - Four quick strokes with one front foot (about 2.5 a second) while the other stays planted, then four with the other (W1).
  - The body leans slightly (0.07 rad).
  - The dirt flies back on the digging side.
- Check:
  - Front-leg angles sampled every 0.1 s for 4 s: one foot struck four times while the other held at -0.1; then they swapped; then back again.
  - Frame rate was 60. The route check passed.
- Not verified at eye level: from the nearest path point (6 m) and another 8 m away, the yard's tall spiky plant clumps hide the digging wombats; only part of a brown back showed. Where those plants come from was not found. Not changed.
- Estimates:
  - Strokes per side, the stroke rate and the lean.
  - Wombats being active in the daytime at all (W1: "little activity during day") is unchanged.
