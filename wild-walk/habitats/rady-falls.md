# Rady Falls: the mist and the turtles

Notes for `fallMist` in `wild-walk/areas.js`. The falls, the rocks and the path behind them are `radyFalls`, built from the walkthrough video named in the code. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| RF1 | San Diego Zoo Wildlife Alliance, ZOONOOZ, "Rock On": "You can walk behind Rady Falls, a 65-foot-tall waterfall, into a cavern-like grotto to get a one-of-a-kind view through a wall of tumbling water"; "A path behind Rady Falls leads to a refreshing, one-of-a-kind view through cascading water." | no date found, read 2026-12-29 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |
| RF2 | San Diego Zoo blog, "Chill Hidden Gems": the path behind the falls offers a cool mist, and you won't even get your hair wet. **Read only in a search summary.** The page itself now opens the home page, so the wording and date are not confirmed. | unknown | https://stories.sdzwa.org/?p=146853 |
| RF3 | SDZWA Story Hub, "Rock On": "Be sure to take the time to spot the Madagascar big-headed turtle and the West African mud turtle, two interesting species that share an impressive watery home in Rady Madagascar Habitat and Falls." The same page as RF1; its date line reads July 9, 2018. | 2018-07-09 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |
| RF4 | The Zoo's Africa Rocks page lists the West African dwarf crocodile, Gaboon forest turtle and cichlids for the West African Forest, near the falls. It does not say which pool holds them. | read 2026-12-29 | https://zoo.sandiegozoo.org/africa-rocks |
| RF5 | OpenStreetMap way 1126820250: the outline of the pool below the falls, with a notch on the rail side. | read 2026-12-29 | https://www.openstreetmap.org/way/1126820250 |

## Changelog
### 2026-12-29: mist where the falls land
- Before: the two lower falls had foam on the pool but nothing in the air.
- Change:
  - Soft puffs roll up from where the water lands. About two thirds drift out over the pool and the rest back towards the path (RF2). They rise to between one and two metres and thin out before they reach the railings.
  - Small drops splash up at the foot of each fall.
- Check:
  - Before and after from the rail in front (7.6 m away) and from the path behind the falls. The path and railings stay clear.
  - 60 fps in both places, no page or shader errors. The mist is one mesh and one draw.
  - It dims with the evening like the falls do.
- Estimates: how thick the mist is, how high and how far it drifts, and the splashes. No photo or footage was measured.
- Not shown: a rainbow (no source found), sound, and mist on the two upper falls.

### 2026-12-29: turtles in the pool
- Source: RF3, RF5.
- Before: the pool was empty. Its edge hung about 20 cm above bare ground on the rail side.
- Change (`riverTurtleActor`, `radyTurtles` in `life.js`; `radyBeach` in `areas.js`):
  - Two Madagascar big-headed turtles (about 45 cm long) and two smaller West African mud turtles.
  - They bask on a small beach with necks stretched and hind legs spread, plod to the water, swim with their backs awash, dive for 7 to 16 seconds and come up in a ring of ripples.
  - They take turns on the beach and go round each other.
  - The water now reaches the rail's kerb. A low beach, pebbles, a half-sunk log and a few grasses sit in the mapped notch.
- Check:
  - From the rail, about 4 m away, the turtles on the beach and the heads in the water both show, with the falls behind.
  - About 60 fps before and after, no page errors. `tests/zoo-turtles.cjs` follows all four for 25 simulated minutes.
  - The first version left one turtle waiting for ever at the water's edge, which kept the others ashore. Fixed before shipping.
- Verified: both species share the falls habitat (RF3, from 2018), and the pool's outline (RF5).
- Estimates: that they are still there today, how many there are, the beach and log, where they bask, their sizes, speeds and timings.
- The dwarf crocodile (RF4) now has a small swamp by the footbridges, not in this pool: see dwarf-crocodile.md. No source found says exactly where its real pool is.
