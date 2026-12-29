# Bonobos: carrying food upright

Notes for `bonoboCarry` and `climberApe` in `wild-walk/life.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| B1 | SDZWA bonobo fact sheet, Behavior & Ecology: "When carrying food or other objects, tripedal (one hand down on ground) and bipedal gaits are used." "Although the bonobos can walk bipedally, this behavior is not as specialized as it is in humans." "Most long-distance travel is done on the ground, using 'knuckle-walk'." Activity: "43% of day spent resting; 18% arboreal feeding; 20% terrestrial activities (travel and feeding)". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/bonobo/behavior |
| B2 | Same fact sheet, Managed Care: "San Diego Zoo's 6,000 sq ft exhibit 'Pygmy Chimps at Bonobo Road' opened 4/3/93." | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/bonobo/managedcare |
| B3 | San Diego Zoo Animals & Plants, "Bonobo": "another game where young bonobos cover their eyes with their hands and run around chasing each other!" | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/bonobo |
| B4 | Same sheet as B1, on play: "Play sessions typically begin with a signal"; lists play runs, tickling and rough and tumble. | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/bonobo/behavior |

## Changelog
### 2026-12-17: carrying food on two legs or three
- Before: on the ground the bonobos only knuckle-walked, sat, foraged and climbed the frame. Nothing was ever carried.
- Change: every 2-6 minutes a bonobo on the ground (first after 40-190 s) stoops and picks up a leafy sprig. It then carries it 3-7 m, either:
  - upright on two legs, with the free arm hanging and the food in one hand, or
  - on three, with one hand knuckling down and the food held up in front.

  It then sits and eats, hand to mouth, for 14-30 s. Carry targets keep 1.2 m inside the yard and 3.5 m clear of the climbing frame.
- Check:
  - In test runs both gaits and the eating were seen.
  - Side views show the upright stance with the sprig in hand, and the three-legged carry with the food held forward.
  - From the path 14.6 m away, the eating bonobo shows among the troop.
  - Frame rate was 60, and the food sprigs are hidden until used. The route check passed.
- Estimates: the food (a leafy sprig), how often, distance, walking speed, eating time, the 50/50 split between the two gaits. The ape model is blocky, so the legs are partly hidden by the body.

### 2026-12-29: chasing with a hand over the eyes
- Before: five bonobos of one size, and no play.
- Change:
  - Two of the five are now youngsters, about three quarters of adult size.
  - Every minute or two they meet on the open ground in front of the fallen log. One lays a hand over its eyes and gropes after the other on three limbs. The other scampers round it just out of reach, stopping to watch (B3).
  - After 9-19 s they swap, for two or three turns.
  - They find their way there on a distance map that goes round the climbing frame, the log, the boulders and the trunks.
- Check:
  - 15 simulated minutes: 12 games, every meeting reached, neither left the yard or crossed the log or boulders, at least 0.75 m apart, top speed 1.5 m/s.
  - Close views show the hand over the eyes. `tests/zoo-hoof-primates.cjs` checks its position.
  - From the path about 8 m away the chase reads, but the pair is small and dark in the tree shade.
  - Frame rate was 60 before and during the game. The roster, habitat and route tests passed.
- Verified: young bonobos play this game (B3).
- Estimates: which bonobos are young and how big, one hand rather than two, how often, turn length, speeds, taking turns, and the play spot. The number and ages of the zoo's present troop were not checked.
