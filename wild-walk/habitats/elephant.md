# Elephant Odyssey: the elephants

Behaviour notes for the elephant herd (`elephantLife`, `elephantDoze` and the herd hook in `wild-walk/life.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| E1 | San Diego Zoo Wildlife Alliance Library fact sheet "African Elephant", Behavior & Ecology, Resting and sleeping: "Generally, rest for short periods several times a day"; "Commonly rest/sleep late at night, between midnight and dawn, and during the early afternoon (hottest time of day)"; "May sleep at night lying down, but usually rest standing up during the day"; "For groups, sleeping and waking often synchronized within the herd". | Last Updated 2026-11-17 | https://ielc.libguides.com/sdzg/factsheets/african_elephant/behavior |
| E2 | Same fact sheet, play: "Roll in mud", "Wrestle, shove, and spar", "Splash and spray water". | Last Updated 2026-11-17, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/african_elephant/behavior |
| E3 | San Diego Zoo Animals & Plants, "Elephant": elephants "roll in the mud or dust for protection from the sun and biting insects"; "powdering with dirt, is an important part of elephant skin care". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/elephant |

## Changelog
### 2026-12-17: the early-afternoon rest, standing, together
- Before: the herd walked, ate, waded, trumpeted and dust-bathed at any hour.
- Change:
  - Between 12:30 and 14:30 on the visitor's clock, the whole herd rests together in three spells of about 25 minutes (12:30, 13:10, 13:50) (E1).
  - Each elephant stops where it is and stands. The head is slightly lowered and the trunk hangs limp with the tip just curled.
  - The ears lie back against the body with a slow flap now and then, and the tail is still.
  - No trumpeting, greeting or dust bathing during a spell.
  - The calf stops beside its mother as usual. It can still nurse.
- Check:
  - Clock at 13:15: all three dozing, 0 m walked in 50 s.
  - Clock at 11:15: none dozing, 28-53 m walked in 50 s.
  - Side view at 9 m: the herd standing close, trunks down.
  - From the nearest clear path point (34 m): one dozing elephant shows beside the rockwork.
  - Frame rate was 60. The route check passed.
- Estimates: the hours, the spell lengths and gaps, the pose. Lying down to sleep (E1: at night) is not modelled.

### 2026-12-29: the calf rolls in the dust
- Before: the calf followed its mother, stood, ate, dusted itself and nursed.
- Change:
  - Every few minutes, when its mother is within 11 m, the calf trots out to a patch of bare dirt on the visitors' side of the yard and turns side on to the path.
  - It kneels with its trunk held out, flops on its side, rubs its back to and fro with its legs waving and dust coming up, then gets up and trots back (E2, E3). A roll takes 17 s.
  - It lies along the slope of the ground, and doesn't roll on food or during the herd's rest.
- Check:
  - 25 simulated minutes: 6-7 rolls, no jumps (largest move in a frame about 4 cm). It was never more than 12.4 m from its mother.
  - A new test in zoo-mammals checks that it rolls right over, gets up where it lay down and keeps its body, legs and trunk out of the ground (to 12 cm). The thin ear under its head does sink in, by up to 19 cm.
  - Seen from the path before and after, about 14 m away: the legs in the air read clearly; the dust is faint.
  - Frame rate was 60 before and after.
- Verified for the species: elephants roll in mud or dust, both as play and to protect the skin.
- Estimates: that it is the calf that does it here (neither page describes the zoo's own herd, and the calf itself is a guess), the place, how often, how long, the pose and the dust.
