# Elephant Odyssey: the jaguar

Behaviour notes for the jaguar in `wild-walk/life.js` (the jaguar hook after the lion code). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| J1 | San Diego Zoo Wildlife Alliance Library fact sheet "Jaguar", Behavior & Ecology. Olfaction/Scent Marking: "Scrape the ground with hind paws", "Claw and scrape trees (tree raking)", "Rub the head onto objects". Territory: "Spray urine (backwards), cheek-rub, and claw to claim territory". | undated page, read 2026-12-17 | https://ielc.libguides.com/sdzg/factsheets/jaguar/behavior |
| J2 | San Diego Zoo Animals & Plants "Jaguar": "The cats leave claw marks and scent marks with their urine and feces as they roam their territory". | undated page, read 2026-12-17 | https://animals.sandiegozoo.org/animals/jaguar |

## Changelog
### 2026-12-17: the jaguar marks its trees
- Before: the jaguar only walked the edge of its yard and rested.
- Change:
  - About one walk in seven, it goes to one of the five trees in its yard (OSM trees taller than 4 m).
  - It rubs its cheek along the bark for about 5 s, head turned and pushing (J1 "Rub the head onto objects").
  - About 60% of the time it then stands up with its forepaws on the trunk and rakes them down the bark a few times (J1 "tree raking").
  - This reuses the tiger's marking motion (`tigerMark`).
- Check:
  - With the test's random numbers biased toward trees, the jaguar walked to the tree at (-219,138) and marked it.
  - Reared, the forepaws reach about 1.7-1.8 m up and stop about 11 cm from the bark.
  - Close side shots show the cheek rub and the jaguar standing at the trunk.
  - From the nearest path point (10.5 m from the yard centre) the boulders hide that tree. From a path point 11 m away it shows: the jaguar standing upright at the trunk.
  - No new meshes. The route check passed.
- Also fixed: the tiger's tree pick used `pick()`, which draws from the shared seeded `R()`. Both cats now use `Math.random`.
- Estimates: how often, how long, how high it reaches, the share of rakes. Urine spraying and ground scrapes (J1) are not modelled.
