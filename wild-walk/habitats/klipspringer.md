# Klipspringers (Africa Rocks kopje)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| KS1 | San Diego Zoo Animals & Plants "Klipspringer": "Klipspringers are active mostly during the early morning and late afternoon hours, resting during the hottest part of the day." | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/klipspringer |
| KS2 | The same page: "Sometimes a klipspringer pair takes turns eating so the other can 'watch their back' as they browse"; "They stand still and erect for long periods of time, presumably watching out for predators"; "At the Zoo they receive browse and a tasty ungulate pellet with vitamins and minerals." | undated page, read 2026-12-29 | https://animals.sandiegozoo.org/animals/klipspringer |

## Changes

### 2026-12-29: a calf
- A calf lies in the sun with the young hyraxes on their low rock. See rock-hyrax.md.

### 2026-12-29: taking turns to eat
- Source: KS2.
- Before: the two stood on boulders about 15 m apart and only hopped between tops. Neither ever ate.
- Change:
  - The pair now lives on two neighbouring boulders by the path.
  - Outside the 11:00-15:00 rest, one hops down over the rock's shoulder to cut branches at its foot and nibbles for 45-80 s, lifting its head to chew. The other stays on its boulder top and looks around.
  - It hops back up, and after 8-22 s the other takes its turn.
- Check:
  - In 20 simulated minutes in the real yard each took 8 turns, never both at once.
  - From the path both are in one view, the eater 5.1 m away and the guard 6.4 m.
  - Frame rate about 60, no page errors.
  - First try: only one ever ate, and they were still about 15 m apart, because the other boulder had no room at its foot.
  - `tests/zoo-klipspringer.cjs` covers the turns and the midday rest.
- Estimates: the timing, the spacing, the route down, the branches' look and place. KS2 says "sometimes"; here it's every time.
- Lost: with both boulders taken, the pair no longer hops from top to top.
- Not done: the alarm whistle (no sound here yet), the pellets.

### 2026-12-17: lying down through the middle of the day
- Source: KS1.
- Before: the two klipspringers stood on tiptoe on their boulder tops all day and hopped between boulders every 20-60 s.
- Change:
  - From 11:00 to 15:00 on the visitor's clock each klipspringer stays on its boulder and lies down: body lowered, legs folded under, head up and turning.
  - It doesn't hop then.
  - After 15:00 it stands up over about 1.5 s before it hops again.
  - The ibex on Elephant Odyssey's rocks, which use the same code, are unchanged.
- Check (same page with the test clock at 12:30 and at 9:30):
  - At 12:30 both klipspringers were lying (body down 0.33 m).
  - At 9:30 both were standing.
  - Path view at 6.1 m shows the lying klipspringer on its boulder top.
  - The first try had the legs sticking straight out front and back. Fixed so they fold under.
  - Frame rate was 60. The route check passed.
- Estimates: the 11:00-15:00 window, and the pose.
