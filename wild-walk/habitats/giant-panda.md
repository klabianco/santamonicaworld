# Giant pandas (Panda Ridge)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| GP1 | San Diego Zoo Animals & Plants "Giant Panda": "At the San Diego Zoo, we offer several hundred pounds of fresh, homegrown bamboo to giant pandas every day"; "Pandas use their teeth to peel off the tough outer layers to reveal the soft inner tissue of the stalk"; they "spend at least 12 hours each day eating bamboo". | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/giant-panda |
| GP2 | Same page: "Male pandas often perform “handstands” to leave scent marks. A handstand gets a panda's rear end higher up the tree, so the scent mark will be higher, too." Also: Yun Chuan and Xin Bao "now live in the Zoo's Panda Ridge". | undated page, read 2026-12-29 | https://animals.sandiegozoo.org/animals/giant-panda |
| GP3 | SDZWA Library fact sheet "Giant Panda", marking postures: "Raise hindquarters, or “headstand position” (adult males only, urine only)"; "Thought to convey information about a male's competitive ability". | updated 2026-11-11, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/giantpanda/behavior |
| GP4 | GP1's page: "Bamboo leaves are also on the menu, as pandas strip them off the stalks, wad them up, and eat them." | undated page, read 2026-12-30 | https://animals.sandiegozoo.org/animals/giant-panda |
| GP5 | "Wildlife-Style Feasts": Xin Bao and Yun Chuan "browse through about 100 pounds a day and individually select their favorite leaves, culms, and shoots". | November 6, 2024 | https://sandiegozoowildlifealliance.org/story-hub/2024/11/06/wildlife-style-feasts |

## Changes

### 2026-12-30: leaves by the wad
- Source: GP4, GP5.
- Before: a sitting panda bit the end of its stalk or peeled it. The leaves were never eaten.
- Change: in most sitting meals the panda now and then reaches down for a fresh leafy stalk and sniffs it. About one time in three it puts it back and takes another. It draws the stalk through its teeth in three pulls, the leaves bunching at its mouth, takes the bunch in its right paw and eats it down over about 13 seconds, holding the bare stalk in the other paw.
- Where to stand: the path in front of either bamboo heap. In the view checked, the panda sat about 4.5 m away.
- Check: `tests/zoo-panda-wad.cjs`, six seeds, 15 minutes of eating each. Close views of each stage from the path.
- Verified: stripping leaves, wadding them and eating them (GP4); choosing among the bamboo (GP5).
- Estimates: sniffing as the way of choosing, how often one is refused, which paw, three pulls, all timings.
- Not done: it only does this sitting up, not lying back. The heap doesn't shrink.

### 2026-12-17: fresh bamboo heaps, and peeling the stalk
- Source: GP1.
- Before:
  - The eating panda usually sat somewhere among the yard's rocks and bamboo planting.
  - From the nearest path spot (8.1 m) it was mostly hidden.
  - It only bit the end of its stalk.
- Change:
  - **Bamboo heaps:** two heaps of cut stalks with leaves lie on open ground in the yard. Each was placed at the spot nearest the path where a sight line from eye height on the path is clear of rocks and leaf patches. In this build they land about 5-6 m from the path.
  - **Eating at the heaps:** a panda often (60% of its walks) heads for a free heap and sits beside it, facing it, to eat for 40-90 s.
  - **Peeling:** in every sitting meal except the reclining ones, the panda alternates between biting the stalk end-on and holding it sideways in both forepaws across its mouth, head working along it to peel.
  - **Pandas stay off the path:** OpenStreetMap's outline also takes in a corner on the far side of the visitor path, and pandas could walk across the path to get there. They now keep to the main yard. The fence is unchanged.
- Check:
  - After the change a panda was found peeling at a heap 4.4 m from the nearest path spot, in clear view.
  - Before: mostly hidden at 8.1 m.
  - Tracking over 2 minutes: both pandas reached a heap within 30 s and ate there.
  - Frame rate was 60. The route check passed.
- Estimates:
  - Where the heaps lie, their size and look.
  - How often pandas go to them, and how long they eat.
  - The peeling pose and its timing.
  - Two pandas in one yard (the real pair may be kept apart).
- Mistakes on the way, fixed before shipping:
  - The heaps were first "actors", and the pandas' "something in my way" check stopped them short of the heaps.
  - The first peeling pose put the paws over the face.

### 2026-12-17: rump-rubbing a tree (scent marking)
- Source: SDZWA Library fact sheet "Giant Panda", Behavior & Ecology (last updated 2026-11-11):
  - "Mark trees, rocks, logs, stumps, etc."
  - Postures include "Back up to a surface"
  - "Also rub cheeks, neck and shoulders, and haunches on rocks and other firm surfaces"
  - "Males scent mark year-round"
- Before: pandas walked, sat at the bamboo heaps, and lay down. They never touched the trees.
- Change:
  - About one walk in eight, a panda walks to a tree in the yard (any trunk over 3 m, at least 1.5 m inside the outline) and turns its back to it.
  - It backs its rump against the trunk and rubs up and down and side to side for 8-12 s, hind legs flexing, glancing back over each shoulder.
  - Then it walks on.
- Check:
  - First test run: no marking within 15 min, so it's a rare sight. Second run: marking started 164 s in.
  - The panda faced exactly away from the trunk (heading error 0), body origin 0.43 m from the bark, rump against the trunk.
  - From the nearest clear path point (6.9 m) the whole panda and the tree are visible.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the rub motion and rate, which trees. Urine marking, the leg-raise and the handstand posture are not shown.

### 2026-12-29: the male's handstand
- Sources: GP2, GP3.
- Before: the male only rubbed his rump on trees with all four feet down.
- Change:
  - Every 6-10 minutes the male walks to one of two trees, turns his back to it and steps backwards up to the trunk.
  - He plants his forepaws, walks his hind feet up the bark and holds his rump about 1.2 m up for 6-10 s, looking about. Then he comes down.
  - Only the male does it (GP3).
  - Both pandas now turn on the spot before setting off, and pick walks with a clear way. Before, a goal behind a trunk or behind the other panda could hold one up for minutes.
- Check:
  - Both trees were chosen because the path sees them side-on with nothing in between: (-131, 276) from 5.9 m and (-134, 281) from 6 m.
  - 80 simulated minutes, four visits: 8 to 15 handstands each. Some tries are given up when the other panda or a trunk is in the way.
  - Spells of over 4 minutes without moving: 5 in 100 simulated minutes before, none in 200 after. A coarser count in three more visits (240 minutes) found one spell of five minutes.
  - About 60 fps, no page errors.
  - `tests/zoo-mammals.cjs` checks that the forepaws stay on the ground, the hind feet stay on the bark, the head stays clear, and nothing jumps.
- Verified for the species: the handstand, that it's the male, and why. The zoo says males do it "often".
- Estimates: how often and how long, which trees, the climb and the pose. No dated footage of Yun Chuan doing this was checked. The urine is not shown.
