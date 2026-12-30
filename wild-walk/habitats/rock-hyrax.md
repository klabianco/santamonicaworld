# Rock hyraxes (Africa Rocks kopje)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| RH1 | San Diego Zoo Animals & Plants "Rock Hyrax": "Each day starts with a group sunbathing session for several hours. Once warmed up, they head out for a short period of feeding"; rock and bush hyraxes "huddle together to warm up in the morning"; hyraxes "spend most of the time, however, doing nothing; only about five percent of their time is spent in active pursuits". | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/rock-hyrax |
| RH2 | The same page: "Rock hyraxes feed in a circle formation, with their head pointing to the outside of the circle to keep an eye out for predators"; "During each feeding period, the dominant male pauses between bites to watch for danger." | undated page, read 2026-12-29 | https://animals.sandiegozoo.org/animals/rock-hyrax |
| RH3 | The same page, on the male: "He sounds a shriek alarm if he sees anything of concern, which sends all of the hyraxes scrambling for cover", "where they remain absolutely still until they think the danger has passed." | undated page, read 2026-12-29 | https://animals.sandiegozoo.org/animals/rock-hyrax |
| RH4 | ZOONOOZ, "Little Rockers": two male rock hyraxes born at the Zoo on August 6, 2016. At four months, senior keeper Victoria Girdler says, "they love to lie on their parents, like 'Hop on Pop,' except it's more often 'Hop on Mom'." A lead keeper saw them 20 minutes after birth "already running around and trying to jump up on the rocks". | December 19, 2016 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/little-rockers |
| RH5 | "Soaking Up the Sun": "Later, as the day gets hotter, they cool off by resting inside the rock crevices. When it starts getting cool again before sunset, rock hyrax return to the top of those sunbaked rocks to absorb the remaining warmth. Then, they head back to a rock crevice until morning." | June 25, 2019 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/soaking-up-the-sun |

## Changes

### 2026-12-30: the last sun
- Source: RH5.
- Before: the five ground hyraxes nibbled and wandered on through dusk and all night.
- Change:
  - While the real San Diego sun is low in the west (below about 20 degrees, some 1.5 to 2 hours before sunset), the five trot one by one to a flat, knee-high rock near the path, hop up and lie close together, facing the sun. One keeps watch.
  - After sunset they hop down, last up first, and tuck in side by side under the foot of a big boulder until sunrise.
  - Someone who arrives late in the day finds them already settled.
  - The three hyraxes on the boulder tops were sunk about 10 cm into the rock. They now lie on it.
- Where to stand: the path at about (94.2, -181.3), 4 m from the rock.
- Check: `tests/zoo-hyrax-evening.cjs`, eight seeds: all five up 73 to 125 s after the sun gets low, all in bed about 20 s after it sets, nobody jumps, walks through the rock or leaves the yard.
- Verified: that rock hyraxes return to warm rock tops before sunset and spend the night in a crevice (RH5, about the species, not this yard).
- Estimates: the rock and its place, that they lie in a huddle, the order, all timings. The model has no crevices, so they sleep under a boulder's overhang.
- Not done: the hyraxes on the boulder tops, and the mother with her young, stay where they are at night.
- Older fault, seen before and after this change: in the morning one or two of the five sometimes fail to find their way to the heap.

### 2026-12-29: sunning with the klipspringer calf
- Source: RH4. Victoria Girdler: "We'll find the klipspringer baby lying in the sun with the baby hyraxes." The caption adds that they "get along well and can be found sunning themselves together".
- Before: the mother and her two young had the rock to themselves.
- Change:
  - A small, hornless klipspringer calf lies on the same rock behind the mother, legs folded. It looks about, chews, and nods off.
  - Every so often a young hyrax leaves its mother, hops over, and lies flat against the calf's side for 20-50 s. The calf turns and sniffs at it. Sometimes both young are there.
- Where to stand: the path at about (87.6, -184.9), 3 m from the rock.
- Check: `tests/zoo-hyrax-young.cjs`, six seeds, 15 simulated minutes each: 7 to 10 visits to the calf, with a youngster beside it 23 to 39% of the time.
- Verified: a klipspringer calf and two young hyraxes sunning together on this kopje, in 2016. Those animals are long grown.
- Estimates: that there is a calf now, its size (0.56 of an adult) and looks, the shared rock, the sniffing, and all timings.
- Not done: the calf never gets up, and its parents take no notice of it.

### 2026-12-29: Hop on Mom
- Source: RH4.
- Before: only adults, and the ones that bask on rocks lay high on the tall boulders.
- Change:
  - A mother suns herself flat on a low rock beside the path.
  - Two half-grown young run round her, stop to sniff, hop up onto her back and lie there for 22-62 s. She dips and looks round when one lands.
  - The other hyraxes, klipspringers and hornbills keep off the rock.
- Where to stand: the path at about (87.6, -184.9), 3 m from the rock.
- Check:
  - `tests/zoo-hyrax-young.cjs`, six seeds, 15 simulated minutes each: 26 to 30 hops up, both on her back 37 to 50% of the time, never closer than 0.18 m to each other (middle to middle), never off the rock, bellies 0 to 2.5 cm into her back.
  - Frame rate about 60 before and after, no page errors. Standalone preview only.
  - In all 21 other zoo tests run, one failed and showed an old fault in the fennec fox. See fennec-fox.md.
  - First tries: the two ran through each other, and one hopped across the other to reach the far place.
- Estimates: the rock and its place, their size (0.52 of the adult), the running and all timings. The two in the story were born in 2016, so this shows a remembered moment, not today's animals. No photo of it could be opened.
- The klipspringer calf from the same story came in the next change.

### 2026-12-29: the alarm
- Source: RH3.
- Before: the ring always broke up at its own pace.
- Change:
  - During about half the feeding rings the male stiffens and looks up, and about a second later all five dash to the foot of the nearest boulder.
  - They press low against the rock and don't move at all for about 20-35 s, then wander off.
  - A hyrax arriving late walks round the outside of the ring to its place. Before, it often got stuck behind a neighbour.
  - Hyraxes now keep out of the boulders and walk round them. Before, they could walk straight through.
- Check:
  - On three visits there were 5, 5 and 6 alarms in 30 simulated minutes, and 22 of 28 feeding rings had all five in place 50 s in.
  - Close views, and an eye-level view from the path 5.1 m away. The spot varies by visit.
  - Frame rate about 60, no page errors.
  - First try: two hyraxes hid behind a boulder just outside the yard and could never walk back. Hiding places are now inside the yard. The new test, `tests/zoo-hyrax.cjs`, then showed the same fault in the feeding ring, whose seats could fall outside the edge. That is fixed too.
- Estimates: how often, the dash (2.8 m/s at most), the second's delay, how long they stay hidden, and hiding at the foot of a boulder instead of in a gap (the model has no gaps).
- Not done: the shriek itself, because this world has no sound yet.

### 2026-12-29: feeding in a ring
- Source: RH2, and RH1 for the order of the day (sunbathing first, then feeding).
- Before: three ground hyraxes nibbled on their own all afternoon.
- Change:
  - Five ground hyraxes instead of three, so the ring reads as a ring.
  - After the morning's sunbathing they gather every few minutes at the open spot nearest the path, and feed for 80-120 s in a ring, rumps in and heads out.
  - They walk round tree trunks to reach their places.
  - One, the male, looks up longer and more often than the others.
  - In the morning the five sit in a tight heap, three in front and two behind.
  - The gathering spot now has to be clear and level for 0.6 m all round.
- Check:
  - On three visits a full ring formed 4, 5 and 6 times in 18 simulated minutes.
  - Close views and an eye-level view from the path, 5.1 m away. The spot is picked at random on each visit, so the best place to stand varies.
  - Frame rate about 60 before and after, no page errors.
  - `tests/zoo-hyrax.cjs` runs 15 simulated minutes of afternoon and of morning.
- Estimates: the number of hyraxes, how often and how long they feed (RH1 says only "a short period"), the spacing, and how long the male looks up.
- Not done: the pellets, produce and hay the Zoo feeds them.

### 2026-12-17: morning huddle in the sun, long rests later
- Source: RH1.
- Before: the three ground hyraxes scurried about all day, never together, with 6-25 s stops. The basking hyraxes on the boulder tops are unchanged.
- Change:
  - While the real San Diego sun is up in the eastern sky (sunrise to solar noon), the three ground hyraxes gather at one spot and sit pressed together, about 0.3 m apart, all facing the sun, bodies low, heads still.
  - The spot is chosen once per visit: open ground (not under a boulder), at least 4.5 m from the path, with a clear sight line from the nearest path point at eye height, as close to the path as possible.
  - A hyrax that makes no progress toward it for 15 s gives up for five minutes, for example when a trunk is in the way.
  - After noon, 70% of their stops become 30-90 s rests.
  - On the standalone test page, which has no sun, the morning is 7:30-11:30 on the visitor's clock.
- Check (3 ground hyraxes, maximum distance between any two, sampled every 10 s for 4 minutes):
  - 8:30: 10 m, then 2.8 m, then 0.3 m for the rest of the run.
  - 14:30 (earlier run): 10-24 m.
  - First tries: one hyrax stuck behind a trunk, fixed with the give-up rule. The huddle spot was inside a boulder, fixed with the open-ground and sight-line test.
  - Final path view at 4.2 m: three hyraxes bunched against the foot of a boulder.
  - Frame rate was 60. The route check passed.
- Estimates: the morning window, spacing, rest lengths, the low pose. Ground hyraxes can still walk through boulders on the way (this was already the case).
