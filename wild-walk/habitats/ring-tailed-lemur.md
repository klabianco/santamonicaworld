# Ring-tailed lemurs

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| RL1 | SDZWA fact sheet "Ring-tailed Lemur", Behavior & Ecology. Affiliative behavior: "Huddle in groups"; "Possibly for warmth or to promote social contact (mutual grooming and purring often occur)"; "Mutual grooming is common"; "Tongue, dental comb, and specialized claw of the second toe clean the hair"; "Hands not used"; it "Occurs throughout the day but most prevalent during quiet periods". Typical daily pattern: "Around noon, troop moves to siesta spot (to sleep and allo- or self groom)"; "Siestas may last up to 4 hours in hot weather". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/ringtailedlemur/behavior |
| RL2 | Same fact sheet, Behavior & Ecology, Displays: "Tail-Waving: Male sits, marking his tail with secretions from his brachial and antebrachial glands"; "He then stands, arches tail over back and shakes or waves tail in the direction of another male, spreading his scent"; stink fights occur "most often during mating". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/ringtailedlemur/behavior |
| RL3 | ZOONOOZ, "Soaking Up the Sun": the ring-tailed lemur "sits upright on its haunches, with its legs and arms spread out and forearms resting on its knees, exposing the undersides of its limbs to the sun. They bask this way each morning". | 2019-06-25 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/soaking-up-the-sun |
| RL4 | San Diego Zoo Animals & Plants, "Lemur": "In between eating and resting, lemurs may spend their time sunbathing or grooming each other." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/lemur |
| RL5 | Wikimedia Commons photos of ring-tails sunbathing: Artis zoo (2008-06-15), two side by side (2011-03-08), a zoo lawn (2026-10-16). Rump on the ground, knees up, eyes half shut, grey crown, tail along the ground. | as given | "Funny Lemur", "Ring Tailed Lemurs Sunbathing (5512667912)", "Sunbathing lemurs" |

## Changes

### 2026-12-17: the huddle and midday siesta
- Source: RL1.
- Before: the four ground ring-tails only walked, looked about and sunbathed, each on its own.
- Change:
  - Every 3-7 minutes (first after 40-120 s), the four gather at one spot and sit pressed together in a tight clump.
  - They sit hunched, heads low, tails hanging.
  - Now and then one turns its face into a neighbour's fur and grooms it with quick little nods. The hands are not used.
  - The clump lasts 1-2 minutes. Between 11:30 and 14:00 on the visitor's clock it lasts 4-8 minutes, with short breaks (the siesta).
  - The spot is chosen once from up to 4 places that can be seen from the path. They're checked with a sight line from a point 1.6 m above the nearest path.
- Check:
  - The first try put the clump behind a rock and a crate. After the change, from a path point 7.8 m away, the clump reads plainly: white faces together, striped tails hanging out. A rock hides only its lower half.
  - A close view shows four hunched lemurs heads-in.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the clump's shape, the poses, the siesta window. The 11:30-14:00 siesta window uses the visitor's own clock, not San Diego time. Purring is not heard (the walk has no sound).

### 2026-12-18: males tail-waving at each other
- Source: RL2.
- Before: the ground ring-tails walked, sunbathed and huddled, but never displayed at each other.
- Change (`lemurTailWave`, in `lemurTroop`):
  - Two of the four ground ring-tails are taken to be males.
  - Every few minutes (1-4 minutes at first, then 3-6), when one male is stopped and the other is within 8 m, he turns to face him.
  - He sits up and draws his tail round in front through his forearms for about 3 s.
  - Then he drops to all fours with the tail arched forward over his back, quivering and waving it toward the other male for about 4 s.
  - The display gives way to the huddle if one starts.
- Check:
  - Untouched runs: one run of 10 minutes had none. The next had its first display at 771 s. It is rare because both males must be stopped close together.
  - Close views show both stages: the tail drawn round in front while sitting, then arched forward over the back while standing.
  - From the nearest clear path point (8.5 m, looking down into the yard), both stages are visible, the striped tail standing out.
  - Frame rate was 60. The route check passed.
- Estimates: which lemurs are male, how often, how long, the poses. The full stink fight and bared teeth are not shown.

### 2026-12-29: sunbathing in a row each morning
- Source: RL3, RL4, RL5.
- Before: a lone lemur sometimes sat with its arms flung straight out, its face to the sky and its rump off the ground. It faced any way at all, at any hour, even at night. The head was plain white.
- Change (`lemurSunPose`, `lemurZenLimbs`, `sunSpot`):
  - In the morning, until 11:30, the four ground ring-tails gather on a sunny patch and sit side by side facing the sun for 3 to 6 minutes. They break for 1 to 3 minutes, then gather again.
  - Each sits on its rump with knees up and out, forearms on its knees, hands hanging, white belly to the sun, eyes half shut and tail along the ground.
  - For the rest of the day single lemurs do the same now and then, facing the sun. None do at night.
  - The patch is chosen clear of tree crowns' shade, rocks and steep ground, clear of trunks' narrow shadows when it can be, with a clear view from the path, and with visitors in front of them where possible.
  - The head has a grey crown and a grey throat.
- Where to stand: the path near (-69, -8.5), about 3 to 4 m away, on a winter morning. The patch moves with the sun.
- Check:
  - `tests/zoo-lemur-sun.cjs` follows 30 simulated minutes at 9:00, 14:00 and 21:00 on four random sequences: rows only in the morning, facing the sun, clear of shade, a forearm at a knee, nothing below ground, nothing jumps.
  - Eight sun directions were tried in the preview. Six gave a front view from about 3 to 4 m and one from 9 m. In two of the seven, leaf or trunk shadow still fell on one or two of the four, and at 12 degrees up the light on them was dim. With the sun only 8 degrees up there was no sunny patch, and they huddled instead. The preview's own fixed sun shows them from behind.
  - About 60 frames per second before and after. While a patch is being searched for, a few single frames take 15 to 30 ms.
  - Checked in the standalone preview, not the full game.
- Estimates: that four gather in a row (RL3 gives the pose and the time of day, not the line-up), the spacing, how long and how often, the 11:30 end, the head turns.
