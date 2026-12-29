# Kangaroos (Outback)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| KG1 | SDZWA Library fact sheet "Western Gray Kangaroo", Behavior & Ecology: "Grooming: Head, ears, and back frequently nibbled or raked with paws (Coulson 1997)"; "Group members may help each other groom hard-to-reach places, although self-grooming also often reported"; "Generally active at dawn and dusk (crepuscular) ... but activity patterns variable". | last updated 2026-01-14, read 2026-12-17 | https://ielc.libguides.com/sdzg/factsheets/westerngraykangaroo/behavior |
| KG2 | San Diego Zoo kangaroo and wallaby page: "Joeys often peek their head out of the pouch to have a look around weeks before they head out on their own."; "From our earliest years, the San Diego Zoo has had red and gray kangaroos". | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby |
| KG3 | SDZWA Library fact sheet "Red Kangaroo", Reproduction: "By 190 days and 2 kg (4.4 lb) weight, young is furred and can exit pouch for short periods." | last updated 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/redkangaroo/reproduction |

The yard's species is still a guess (grey kangaroos). KG1 is the zoo library's sheet for the western gray.

## Changes

### 2026-12-29: a joey in the pouch
- Source: KG2 (the peeking), KG3 (a furred joey still living in the pouch).
- Before: five adults, no young.
- Change (`kangarooJoey`, `joeyPeek`):
  - One female has a full pouch. A furred joey looks out over the rim, turning its head and ears, for 25-70 s, then sinks out of sight for 12-32 s.
  - It ducks low while she hops, and keeps its head level while she grazes or lies down.
  - The mob now likes the open north-east corner, the mother most of all. Planting along the fence hides most of the rest of the yard.
- Best view: the path outside the north-east corner of the yard, near (57, 24).
- Check:
  - Close views standing, grazing, hopping and lying on either side.
  - About 60 frames per second before and after, no page errors.
  - `tests/zoo-kangaroo.cjs` follows mother and joey for 10 simulated minutes.
- Estimates: that this yard has a mother with a joey, its size and age, how often it looks out, ducking while she hops, and the favourite corner.

### 2026-12-17: self-grooming
- Source: KG1.
- Before: kangaroos stood, grazed and lounged but never groomed.
- Change:
  - While standing about (not lounging, grazing or hopping), every 25-60 s a kangaroo grooms for 4-8 s.
  - Raking (60% of the time): one forepaw raised to the head and ear, scratching fast, head tipped into it.
  - Nibbling: the head turned right round to nibble along its back.
- Check:
  - Close views of both.
  - From the nearest clear path views (15.7-15.8 m) the kangaroos are small; in one view the groomer was partly behind a rail post.
  - Frame rate was 60. The route check passed.
- Estimates:
  - How often and how long they groom.
  - The share of raking vs nibbling.
  - The poses.
- Not done:
  - Group members grooming each other.
  - The dawn-and-dusk activity pattern (KG1 calls it variable).

### 2026-12-17: the two males box
- Source: KG1 (same fact sheet), Agonistic Behavior:
  - "Ritualized fighting or 'boxing' exhibited by males"
  - "Rise high on hind legs and use sharp front claws to slash at opponent"
  - "Hold head away from opponent to avoid cuts"
  - "Groom and scratch themselves during breaks in the fights"
  - "Winner decided when one animal retreats"
  - "short 'play fights' between ... two young males"
- Before: the kangaroos never interacted.
- Change:
  - The two largest kangaroos are treated as the males.
  - Every 4-8 minutes at most, when both are idle within 6 m of each other, one shuffles up face to face.
  - Both rear up tall on hind legs and tail, heads drawn back and turning. For 8-14 s they paw and rake at each other's head and shoulders with alternating forepaws.
  - Then they part and go back to grazing or hopping. Their usual grooming often follows.
- Check:
  - The first bout came 463 s into the test, after they happened to come close.
  - They stood 0.89 m apart, facing exactly opposite (3.14 rad).
  - The close side view shows both reared up with forepaws raised to each other.
  - From the nearest clear path point (16.6 m) both are visible through the fence, top rail across their heads.
  - 16 s later both had separated.
  - Frame rate was 60. The route check passed.
- Estimates: which two are males, how often, how long, the pawing rate. No kicks, bites, coughs, or a chase by the winner.
