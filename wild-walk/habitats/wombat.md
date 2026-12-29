# Outback: the wombats

Behaviour notes for the two wombats (`wombatHold`/`wombatLife` in `wild-walk/life.js`; yard, log and mound in `areas.js` `outbackYards`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| W1 | San Diego Zoo Wildlife Alliance Library fact sheet "Wombats", Behavior & Ecology. Burrowing: "Digs several strokes with one forefoot then switches sides"; "Backs up pushing loosened soil behind". Activity Cycle: "Generally nocturnal - little activity during day"; "May bask in sun at/near burrow entrance during cooler months". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/wombats/behavior |
| W2 | The same fact sheet, Play. Play initiation: "stand completely still on stiff front legs, then jerk head/shoulders up (may lift front feet off ground)"; "Toss head from side to side"; "Jump in air with all four feet off ground"; "Gallop off then comes to sudden stop, reverse direction". Of southern hairy-nosed wombats in a zoo: "Leaping into air with all legs off ground, chasing tail in circles, rolling on ground". | Last Updated 2026-01-14 | As W1 |
| W3 | San Diego Zoo timeline, 1998, on Kindilan, the first southern hairy-nosed wombat joey born at the zoo: "zooming around the exhibit at speed, apparently just for the "joy" of it". She lived in the Children's Zoo, not this yard. | 1998 | https://timeline.sdzwa.org/1998/1998-1-2/ |
| W4 | San Diego Zoo, "Wombat": "Wombats walk with a waddle"; "can run up to 25 miles per hour (40 kilometers per hour) when needed!" | undated, © 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/wombat |

## Changelog
### 2026-12-29: a burst of play, and a waddle
- Before: the wombats only strolled, dug and dozed, and walked with a level back. They spent about 6% of their time walking through their log.
- Change:
  - Every minute and a quarter to three minutes, one of the two bursts into play for about 14 seconds: it freezes on stiff front legs, jerks its head and shoulders up, tosses its head, bounces off all four feet, gallops across the yard, stops dead and races back. Some bursts include a tail chase (W2, W3).
  - Both wombats roll from side to side as they walk (W4).
  - Both now go round the log and the mound.
- Check:
  - 25 simulated minutes in the real page: 13 bursts, never outside the yard, no time in the log (before: about 6% of the time), largest step 0.05 m in a frame.
  - 60 fps before and after, no page errors. `tests/zoo-wombat.cjs` checks that all four feet leave the ground, the speed, the paws, the yard edge and the log.
  - Seen from the path, about 6 m away over the low wall. The play keeps to the open end of the yard, because ferns hide the end with the mound. A few thin plants still cross the view.
- Estimates: that this yard's wombats play at all, how often and how long, that only one does, the order, a top speed of about 2.8 m/s (far below W4's limit, to suit the small yard), the hop height and the size of the waddle. Real wombats mostly sleep by day (W1), so this is far more often than a visitor would see it.
- Not shown: rolling on the ground, and a joey.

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
