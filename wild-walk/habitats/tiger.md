# Tiger Trail: the Sumatran tiger

Behaviour notes for the tiger in `wild-walk/life.js` (Tiger Trail hook, `tigerMark`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| T1 | SDZWA fact sheet "Tiger", Behavior, Olfactory signals: "Spray strong-smelling urine on prominent sites, such as base of trees"; "Scrape the ground with feet, roll around in grass, rub cheeks on bark of trees". Visual signals: "Stand on hind legs to scratch high on trees"; "Use paws to leave scrape marks on ground". "Larger subspecies often regulate body temperature by lying partially submerged in shaded pools". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/tiger/behavior |

## Changelog
### 2026-12-16: the tiger marks its trees
- Before: the tiger patrolled the edge, rested, soaked in the pool and drank.
- Change: about one walk in eight it goes to one of the 23 trees in its yard. It approaches from its own side, then rubs the side of its face along the bark, head turned and pushing, for about 5 s (T1). About half the time it then rears up on its hind legs with its forepaws against the trunk and rakes them down the bark a few times. After about 4-6 s it drops back down (T1).
- Check:
  - First try: the tiger walked to trees but never marked. Its goal was on a random side of the trunk, so the walker's trunk avoidance dropped it. The goal is now on the side facing the tiger.
  - With the test's random numbers biased toward trees, a mark began. A ray from the tiger found the bark at the recorded trunk radius (0.24 m vs 0.26).
  - Reared, the forepaws reach about 2.3 m up and stop about 16 cm from the bark.
  - Side views show the cheek rub against the trunk and the tiger standing up at it.
  - From the Tiger stop the upright tiger reads clearly against the trees, about 15 m away. No new meshes. The route check passed.
- Estimates: how often, how long, how high it reaches, the pose. Urine spraying and ground scrapes (T1) are not modelled.

### 2026-12-17: rolling in the grass
- Source: T1, Olfactory signals: "Scrape the ground with feet, roll around in grass, rub cheeks on bark of trees".
- Before: lying down, the tiger only rested, yawned and licked a paw.
- Change: every 3-7 minutes (first after 1-3), while lying on the grass at least 3 m from the pool, the tiger rolls onto its back over about a second. It stays there 4-8 s, legs loose and pawing at the air, head turned and rubbing, shoulders wriggling into the ground, then rolls back onto its belly. The roamer holds it in place until it has rolled back (a stretch then follows if it gets up).
- Check:
  - In a 10-minute run it rolled.
  - A side close-up shows it on its back with all four paws up.
  - From a path point 7.4 m away at eye level, with a clear line of sight, the tiger on its back reads plainly.
  - The first path point tried (6 m) faces a rock, so whether a visitor sees it depends on where they stand.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the pose, the side it rolls to. Scrapes and spraying are still not modelled.

### 2026-12-17: ground scrapes
- Source: T1, Olfactory signals: "Scrape the ground with feet".
- Before: the tiger only rolled and marked trees. It never scraped the ground.
- Change:
  - About 1 in 4 times the tiger stops after a walk away from the pool, it scrapes, at most once every 2.5-5 minutes (first after 20-80 s).
  - It stands, sniffs the ground, and rakes backward with one hind foot and then the other, about 3 kicks in 2.8 s. It then sniffs again and settles.
  - A dark, oval patch of scuffed earth (about 0.3 × 0.6 m) is left behind its heels. It stays until the next scrape moves it.
- Check:
  - A side view during a scrape shows a hind leg kicked back, with the patch behind it.
  - From a path point 5.2 m away, with a clear line of sight, the kick and the patch both show.
  - Frame rate was 60, and the route check passed.
- Estimates: how often, the kick count and pace, the patch's size and colour, how long it lasts. Real scrapes are also marked with urine. That isn't shown.

### 2026-12-29: the grass roll plays again
- Before: the roll added on 2026-12-17 had stopped. It waited for the tiger's body to be lower than -.27, but a later change that keeps resting cats out of the ground stops them at -.268. A 20-minute simulated run had 0 rolls.
- Change: the limit is -.26. The same 20-minute run now has 3 rolls. `tests/zoo-mammals.cjs` checks that a settled cat gets below that limit.
