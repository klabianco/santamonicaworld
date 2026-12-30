# Elephant Odyssey: the elephants

Behaviour notes for the elephant herd (`elephantLife`, `elephantDoze` and the herd hook in `wild-walk/life.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| E1 | San Diego Zoo Wildlife Alliance Library fact sheet "African Elephant", Behavior & Ecology, Resting and sleeping: "Generally, rest for short periods several times a day"; "Commonly rest/sleep late at night, between midnight and dawn, and during the early afternoon (hottest time of day)"; "May sleep at night lying down, but usually rest standing up during the day"; "For groups, sleeping and waking often synchronized within the herd". | Last Updated 2026-11-17 | https://ielc.libguides.com/sdzg/factsheets/african_elephant/behavior |
| E2 | Same fact sheet, play: "Roll in mud", "Wrestle, shove, and spar", "Splash and spray water". | Last Updated 2026-11-17, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/african_elephant/behavior |
| E3 | San Diego Zoo Animals & Plants, "Elephant": elephants "roll in the mud or dust for protection from the sun and biting insects"; "powdering with dirt, is an important part of elephant skin care". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/elephant |
| E4 | E3's page: "Trunks are used in greeting: a lower-ranking individual will insert its trunk tip into the other's mouth"; a trunk held out as a greeting "is also used in caressing". E1's page: "Sometimes insert trunk tip into another elephant's mouth"; "Mother often uses trunk to guide or communicate with calf". | read 2026-12-29 | as E1, E3 |
| E5 | E3's page: a trunk is "so agile that it can pick up a single piece of straw"; elephants use it "to grab, hold, pick up, reach, touch, pull, push, and throw"; they "spend an average of 16 hours per day eating". | undated, read 2026-12-29 | as E3 |
| E6 | SDZWA story "Understanding Elephant Behavior & Interactions", written for visitors to Elephant Odyssey and the Safari Park: "Look for elephants using sticks or branches to scratch themselves in places their trunks and tails can’t quite reach." "If you see an elephant stop what they are doing, raise their ears, and lift their trunks, something is going on!" "They will raise their trunk in the air and swivel it to smell in all directions." Photos T11_0054_026 and _036 show the trunk raised in an S with the tip hooked over, T11_0812_011 two elephants reaching their trunks out straight, T10_0551_014 the ears spread. "Elephants say hello by touching each other’s faces or intertwining trunks. This “trunkshake” communicates reassurance and affection." Photo T18_0544_008 shows two elephants head to head, trunks held out level, each wound once round the other with the tips hanging down. | 2026-03-17 | https://sandiegozoowildlifealliance.org/story-hub/2026/understanding-elephant-behavior-interactions |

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

### 2026-12-29: the calf greets its mother
- Source: E4. About elephants in general, not this herd.
- Before: elephants near each other sometimes held a trunk out toward the other's face, without touching. The calf and its mother never touched trunks.
- Change (`elephantHug`, `trunkReach`): every 2-4 minutes, when its mother has been standing still, the calf walks round to the side of her face. It lifts its trunk tip to her mouth, ears fluttering. She lowers her head and lays her trunk across its neck, stroking to and fro. It lasts 13 s and she stays put for it. It doesn't happen while the calf nurses or rolls, or during the herd's rest.
  - The trunks bend joint by joint to reach a real point, and stay out of their owner's head.
- Check:
  - 25 simulated minutes: 6-7 greetings, and all could be seen from the path, 18-29 m away. No jumps (largest move in a frame 4 cm, as before).
  - While they hold, the calf's trunk tip is within 1 cm of the mouth, and the mother's within 3 cm of the calf's neck.
  - First versions: her trunk curled back through her own head, then floated up to 59 cm off the calf.
  - From the path 24.6 m away the pair standing together reads well. The trunks need a zoom, and she can stand in the way.
  - 60 fps before and after, no page errors. `tests/zoo-mammals.cjs` checks the reach on level, higher and lower ground, on both sides.
- Estimates: that it is the calf and its mother, how often, how long, where it stands, the stroking.

### 2026-12-29: eating hay with the trunk
- Source: E5. About elephants in general, not this herd.
- Before: an elephant at a hay pile curled its trunk back and forth on a timer. The tip never met the hay, and nothing went to its mouth.
- Change (`elephantEat`): the trunk tip reaches into the pile in front, works from side to side, and closes on a bunch of hay. The trunk curls under and tucks the bunch into the mouth. Then it hangs while the elephant chews with small nods, and goes back for more from a different part of the pile. A bite takes about 5-7 s. Both adults do it. If there is no hay in front, or during the herd's rest, they don't.
- Check:
  - Simulated minutes on level, rising and falling ground, at two distances: every bunch was taken within 25 cm of the pile's surface and let go within 20 cm of the mouth. The trunk tip dips at most 7 cm into the ground, and the trunk stays out of the elephant's own head. `tests/zoo-mammals.cjs` checks this.
  - First version: the lift sometimes stuck in a tight fold short of the mouth. It now goes through one set curl.
  - Ten simulated minutes in the full scene: 80 bites by the mother.
  - From the nearest path point, (-222.5, 60.2), 19 m away: the trunk going down and curling up reads when she is side on. The hay itself needs a zoom, and often she has her back to the path.
  - 60 fps before and after, no page errors.
- Estimates: the size of a bunch, the pace, the chewing, and the pose. The pile doesn't shrink. The calf doesn't do it.

### 2026-12-29: showering and drinking in the pool
- Source: E3's page: "Elephants often spray themselves with water or roll in the mud or dust for protection from the sun and biting insects." To drink, "the elephant sucks water only part way up the trunk, curls it toward its mouth, tilts its head up, and lets the water from the trunk pour in". E2: "Splash and spray water". About elephants in general, not this herd.
- Before: the elephant standing in the pool only ever dozed, with its back to the nearest path. When another waded in to shower, its trunk curled under its chin while seven pale balls rose off its head. Its trunk hung about a metre under the water.
- Change (`trunkDip`, `trunkSpray`, `TRUNK_OVER`):
  - The pool elephant stands side on to the path. It drinks, and showers about once every 40 seconds, two or three sprays each time. It still dozes with the herd in the early afternoon.
  - The trunk tip dips just under the surface, swings up over the head, and blows fine drops back. They fall on its back, and some run down its sides into the pool.
  - Drinking now brings the trunk tip to the mouth.
  - On dry ground the same swing throws the dust, which leaves from the trunk tip and drifts back.
- Check:
  - From the path at (-199.5, 136.6), 10 m away, before and after: the dip, the swing and the spray read clearly. 13-15 showers in ten simulated minutes.
  - 60 fps before and after, no page errors.
  - `tests/zoo-mammals.cjs`: at four water depths the tip dips no deeper than 25 cm, and the raised trunk clears the head and points back.
  - First version: the drops were too few and too big, and looked like polka dots.
- Estimates: which way it faces, how often it showers and drinks, the number and speed of the drops, and the timing.
- Not shown: wet skin turning darker, ripples where the drops land, and water pouring into the mouth.

### 2026-12-30: scratching with a stick
- Source: E6. It tells visitors to look for this. It doesn't name an animal or show a photo of it.
- Before: no elephant used a stick, and there was none in the yard.
- Change (`elephantStick`): a loose branch 1.25 m long lies on the flat ground north of the pool, at (-198, 116.5). Every several minutes the independent adult walks over and picks it up by one end. It turns side on to the path and rubs behind its foreleg for about ten seconds, with that ear held back. Then it turns back and lays the branch down where it was. It doesn't start during the herd's early-afternoon rest.
- Best view: the rail by the elephant pool, near (-204, 130), about 15 m away. The stick shows without zooming.
- Check:
  - `tests/zoo-elephant-stick.cjs`, half an hour each with six random sequences: four or five scratches each time. The trunk holds the stick's end, the other end stays within 2 cm of its side, and the stick goes back exactly where it lay.
  - Before and after pictures from the path. 60 fps before and after, no page errors.
  - First versions: loose hay kept calling the elephant away before it reached the stick, the stick's shadow stayed on the ground, the trunk moved too fast as it lifted, and nearby scenery was drawn as part of the stick.
- Estimates: which elephant, the stick and where it lies, how often, how long, where it rubs, and that it turns side on to visitors and puts the stick back.

### 2026-12-30: something is going on
- Source: E6, words and photos. It tells visitors to look for this. The photos have no captions saying where they were taken.
- Before: elephants lifted their trunks only to trumpet, shower or toss dust.
- Change (`elephantScent`): every three to six minutes a grown elephant that is standing or eating stops, spreads both ears, lifts its trunk and swivels the tip from side to side for 12-20 seconds. The other joins a second or so later if it isn't busy or in the pool. Either the raised S with the hooked tip, or the trunk reaching out straight. If it has its back to the nearest path it turns while it smells, where head, body and rump have room.
- Also fixed: a trumpet cut short by walking off dropped the ears in one frame, and a rejected walking goal froze the tail and ears for up to a second. The adult could pick a place out of sight in this long, winding yard, walk into the fence and stay there for good; it now chooses places it can walk to in the open and finds its way back (`yardWay`).
- Check:
  - From the rail west of the yard, near (-222.5, 60), about 20 m from the family.
  - `tests/zoo-elephant-scent.cjs`, 40 minutes each with eight random sequences: 11 or more spells each, sometimes both at once, trunk clear of the head, no jumps, room to turn.
  - 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: that they stop, raise ears and trunk and swivel it, and both trunk shapes.
- Estimates: how often, how long, that the second one joins, the turn toward visitors, and the pace of the swivel. Nothing shows what they smelled.
- Not shown: the calf doesn't join in, and neither does the elephant that stands in the pool.

### 2026-12-30: the trunkshake
- Source: E6, words and photo. It tells visitors to look for this. The photo's caption doesn't say which elephants or where.
- Before: the grown elephants sometimes held a trunk out toward each other, but never touched.
- Change (`trunkShake`, `TWINE`): every several minutes the independent adult walks over to the mother and stops head to head with her. Both lift their trunks past each other, wind them round, hold for 8-13 seconds with small squeezes, and unwind. The adult then steps back and goes on its way. They stand side on to the nearest path when there is room. It waits for hay, the calf's greeting and the smelling, and stops for the herd's rest.
  - The poses were worked out from the real thickness of the trunks, heads and tusks. Face to face, both use the same pose, which makes a rope of two strands.
- Also fixed: tails, ears and heads jumped when the herd's early-afternoon rest began or ended, and the trunk whipped back in one frame after a dust toss.
- Best view: the rail west of the yard, near (-222, 62), about 24 m away. The two standing head to head read from there; the winding needs a zoom.
- Check:
  - `tests/zoo-elephant-trunkshake.cjs`, 40 minutes each with eight random sequences: three to six each time, wound about 290 degrees round each other, pressed together by at most 3 cm, clear of heads, and nothing jumps.
  - Before and after pictures from the path. 60.6 fps before and after, no page errors. Standalone preview, not the full game.
  - First versions: the trunks passed through each other on the way up, the adult's legs snapped as it stopped, and it often gave up because the fallen tree lay in its way.
- Verified: that elephants wind their trunks together to say hello, and the shape.
- Estimates: which two, how often, how long, the squeezes, the walk up and the step back.
