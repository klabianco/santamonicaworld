# Giant pandas (Panda Ridge)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| GP1 | San Diego Zoo Animals & Plants "Giant Panda": "At the San Diego Zoo, we offer several hundred pounds of fresh, homegrown bamboo to giant pandas every day"; "Pandas use their teeth to peel off the tough outer layers to reveal the soft inner tissue of the stalk"; they "spend at least 12 hours each day eating bamboo". | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/giant-panda |

## Changes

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
