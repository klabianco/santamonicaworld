# Vervet monkeys, Africa Rocks

The troop lives in the dell between the two footbridges below the Acacia Woodland aviary. Before 2026-12-29 this spot was empty.

## Sources
| ID | What it shows | Date | Link |
|---|---|---|---|
| V1 | San Diego Zoo, Africa Rocks page: "An active and playful troop of South African vervets thrives in a habitat nearby" (next to the African Aviary). | undated, read 2026-12-29 | https://zoo.sandiegozoo.org/africa-rocks |
| V2 | OpenStreetMap node 5633335036 "Verbet Monkey". It falls at (-42, -16). | read 2026-12-29 | https://www.openstreetmap.org/node/5633335036 |
| V3 | ZOONOOZ, "Action in the Acacias": two troops; one is an adult male, an adult female and "four male offspring". "They just have to see everything that's going on"; as they romp "they tend to interact with people. 'They want to see your reaction'". | 2017-10-30 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/action-in-the-acacias |
| V4 | ZOONOOZ, "Rock On": the vervets engage "in grooming, pole climbing, spirited games of chase", and the young wrestle. | 2018-07-09 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |
| V5 | San Diego Zoo vervet page: yellow to greenish-brown coat, white belly, brows and cheeks, black face, hands and feet; cheek pouches; grooming. | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/vervet-monkey |
| V6 | SDZWA Library fact sheet, Physical Characteristics: head and body 490 mm (male) and 446 mm (female), tail 600-750 mm and 485-653 mm, black tail tip. Behavior: they sit "thighs often pressed against the chest", hands "rest on the feet". | read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/vervet/characteristics |

## Changelog
### 2026-12-29: a troop of five
- Change (`vervetActor` in `life.js`, `vervetYard` in `areas.js`): five vervets in a netted yard with three climbing poles and slack ropes.
  - On the ground they walk, pick up food, fill their cheek pouches and groom each other.
  - They climb a pole hand over hand, walk along the beam and sit on a seat with the tail hanging down.
  - If a visitor stands within 9 m, a sitting monkey turns and watches them. Otherwise it looks about, chews or scratches.
  - They use the climbing, foraging and grooming code of the lion-tailed macaques.
- Best view: the footbridge at (-48, -13.6), about 5 m away. The seats are level with the bridge. The bridge on the other side, near (-37.7, -14), also looks in.
- One tree at (-43, -12) was taken out. It came from a 2014 tree list, older than the exhibit.
- Verified: that vervets live here, their place, coat and size, a male with a female and sons, pole climbing, grooming, foraging, cheek pouches, and that they watch people.
- Estimates: the yard's outline and netting, the poles, ropes and seats, showing one troop of five, the sons' sizes, how close you must be, and all timings. V3 and V4 are from 2017 and 2018, so today's troop may differ. No photo of the real yard could be opened.
- Checks: `tests/zoo-vervet.cjs` (15 simulated minutes, five seeds): 40 to 42 climbs, never two on one seat, sitting 2 to 3 cm above the seat, never through the net, no jumps. About 60 fps before and after, no page errors. Checked in the standalone preview, not the full game.
- Not shown: wrestling, chasing, the second troop, babies, enrichment toys, a species sign. Tails can pass through the net or a pole.
