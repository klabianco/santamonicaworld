# Grizzly bears

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| GZ1 | San Diego Zoo Animals & Plants "Grizzly Bear": "the Zoo is home to two grizzly bear brothers, Scout and Montana who arrived in 2007. The brothers play and enjoy each other's company, even sleeping together in a tangled heap. Montana is a bit heavier than his brother and likes to spend his time soaking in the pool while Scout is always eager to play." | page undated; read 2026-12-17 | https://zoo.sandiegozoo.org/animals/grizzly-bear |
| BB1 | SDZWA fact sheet "Brown Bear", Behavior & Ecology, Activity Cycle: "Often build day beds for resting in hidden places with good visibility near feeding locations (Pasitschniak-Arts 1993)". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/brownbear/behavior |

## Changes

### 2026-12-17: day beds
- Source: BB1.
- Before: about a third of their stops, grizzlies lay flat right where they stood, for as long as the stop lasted (6-20 s).
- Change:
  - About half the times a grizzly settles to lie down away from the pool, it first rakes the ground toward itself with its front paws for 5-8 s, head low.
  - A patch of bare dug soil, about 1.5 by 2.3 m, fades in under it as it rakes.
  - It then lies in the hollow for 2-5 minutes and gets up before walking off.
  - The last three beds stay visible in the yard.
  - Andean and sun bears are unchanged.
- Check:
  - Close views: raking from behind, then lying in the hollow with the dug soil showing around it.
  - From the path at 11.5 m, this bed lay partly behind a shrub (it happened to be a hidden spot).
  - A second path view at 23.6 m shows the bear small among the rocks.
  - Frame rate was 60. The route check passed.
- Estimates:
  - How often, how long it rakes and rests.
  - The size and colour of the hollow.
  - The raking motion.
  - Beds go wherever the bear happens to stop; the code doesn't seek out hidden places or feeding spots.

### 2026-12-17: the brothers play-wrestle
- Sources:
  - GZ1.
  - BB1's fact sheet, Social Interactions: "Bears of all ages play"; "Young bears wrestle, jump and tumble together".
- Before: the two grizzlies never interacted.
- Change:
  - The first grizzly ("Scout", GZ1 "always eager to play") counts down 20-50 s of standing about, then tries every 15 s.
  - A bout starts when the other bear is on land within 14 m, at least 5.5 m from the pool, and not lying, raking a bed, fishing, shaking or rubbing.
  - It ambles up face to face. Both rear onto their hind legs chest to chest and wrestle: forepaws pushing and swatting at shoulders, heads weaving and mouthing at the neck, swaying back and forth.
  - After 10-18 s they drop to all fours. The next bout comes 2-4 minutes later at the earliest.
- Check:
  - Natural runs: no bout within 8-9 minutes. A state log showed why: Montana lay in a day bed for minutes at a time, and Scout's countdown only runs while it stands still.
  - With the countdown forced to zero in the test, the bout began 38 s in.
  - Both reared face to face 1.28 m apart, facing exactly opposite (3.14 rad).
  - From the nearest clear path point (3.8 m, through the viewing glass) both bears fill the view, upright with forepaws reaching for each other.
  - 16 s later both were back on all fours, one walking off.
  - Frame rate was 60. The route check passed.
- Estimates:
  - How often. It's a rare sight in practice, since it needs both bears up and on land.
  - How long the bouts last and the motions.
  - Which bear is which (the first one built is "Scout"; both are the same size here).
  - No rolling or tumbling on the ground, no sound. The "tangled heap" sleeping is not done.

### 2026-12-17: sleeping together
- Source: GZ1, "even sleeping together in a tangled heap".
- Before: each bear lay down alone. The other carried on as it pleased.
- Change:
  - When one brother is settled in a day bed (more than 60 s left, lying fully), the other checks every 20 s.
  - If it is standing about on land within 16 m, half the time it ambles over to a spot pressed against the first one's side (0.72 m x scale off its centreline), turns to lie angled about 0.45 rad across it, and lies down.
  - It stays down for as long as the first one has left in its bed.
- Check:
  - In the test the first bear's bed was forced so it would lie. The second walked over and lay 0.8-0.85 m from it, at about 0.4 rad, and both were still down 3 s later with the same time left.
  - The close view (from above, with a clear line of sight) shows the two bears lying side by side, flanks touching, slightly angled.
  - The first close views were blocked by a boulder. This run's camera searched for a clear angle.
  - From the nearest clear path point (14.6 m) both backs show above a log.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how close, the angle. Not really "tangled": no limbs over each other, heads not resting on each other.

### 2026-12-17: Montana soaks; bears stay out of the gravel
- Source: GZ1, "Montana is a bit heavier than his brother and likes to spend his time soaking in the pool".
- Before:
  - The two grizzlies were identical and chose the pool equally (30% of goals).
  - The pool test was the whole outline ellipse. Near its north edge the bank lies higher than the water surface, so a bear standing there sank into the gravel. The probe found 53% of the ellipse is real water.
- Change:
  - Pool spots and sinking now use only real water: inside the outline and with the ground below the water surface (`grizzlyWet`). This applies to both bears.
  - The second grizzly ("Montana") is built 5% bigger.
  - Montana picks the pool for 45% of his goals and settles lower (to the shoulders) when stopped there.
  - Once stopped in the water, he stays 40-100 s.
- Check:
  - The state log shows him walk into real water, settle with the ground 0.03 m below the pool's centre level, and stay 47 s before climbing out.
  - Montana's share of time in water over 10-minute samples swung from 2% to 46% (Scout 0% in both). Keeper feeds draw both bears to scattered food, and day beds hold them for minutes.
  - The close view shows him low in the water, back and head showing.
  - From the nearest clear path point (9.5 m) his back shows above the water.
  - His depth was then eased from 0.86 m to about 0.75 m below the surface so the head shows better.
  - Frame rate was 60. The route check passed.
  - Several test runs failed on machine load (Spotlight indexing, load average 17) and one on "GONE_TREES is not defined" from other sessions' script load order.
- Estimates: how much heavier, how often, how deep, how long. Which bear is Montana. No lying or floating on his back in the water.
