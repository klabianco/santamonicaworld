# Meerkats

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| M1 | San Diego Zoo, "Meerkat": "real meerkats live in underground burrows in a group—up to 30 individuals—called a gang or a mob and spend much of their time grooming and playing together to keep the family as a tight unit." Gives "Location: Africa Rocks". | undated, read 2026-12-17 | https://zoo.sandiegozoo.org/animals/meerkat |
| M2 | SDZWA story "Social Science" (Lacy-Jean Pearson): the Africa Rocks mob; "These diurnal mammals spend most of their waking hours above ground sunning, foraging, grooming, and resting in the shade during the heat of the day." It also covers the sentry ("the watchman's song") and alarm calls. | 2025-03-17 | https://sandiegozoowildlifealliance.org/story-hub/2025/03/17/social-science |
| MK2 | San Diego Zoo Animals & Plants "Meerkat": "Sun seekers extraordinaire, you'll often find the meerkats basking in a sunny spot, bellies fully exposed to the warming rays"; also "spend much of their time grooming and playing together" | page undated; read 2026-12-17 | https://zoo.sandiegozoo.org/animals/meerkat |
| MK3 | Palagi, Marchi, Cavicchio and Bandoli, "Sharing playful mood: rapid facial mimicry in Suricata suricatta", Table 2 (play patterns). 1,035 play sessions among 12 adults and 3 young. "Grappling": "Both animals stand bipedally, clasping each other with their forelegs and attempting to push one another over". "Knock down": pushes the playmate to the ground. "Over": "One animal stands over a playmate who adopts a submissive posture lying on its back". "Throat play bite". "Push with paws ... (usually the first player is in a supine position)". "Play run": "To chase the playmate". | filmed April-June 2016 at Pistoia Zoo, Italy; read 2026-12-29 (authors' manuscript) | https://arpi.unipi.it/bitstream/11568/995744/1/RFM%20suricati.pdf |
| MK4 | San Diego Zoo Animals & Plants "Meerkat": the mob spends "a lot of their time grooming and playing together". Its "war dance" is aimed at rival mobs, so it isn't shown for this single mob. | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/meerkat |
| MK5 | SDZWA story "Social Science" (Lacy-Jean Pearson), about this mob: while two mobs were being rotated past each other, "an increase in explorative and scent marking behaviors was observed". When a new smell was put out, "Immediately all four female meerkats, with tails raised, began independently inspecting each pile". | 2025-03-17, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/2025/03/17/social-science |
| MK6 | San Diego Zoo Animals & Plants "Meerkat": "Meerkats have scent pouches below their tails and rub these pouches on rocks and plants to mark their territory." | undated, read 2026-12-30 | https://animals.sandiegozoo.org/animals/meerkat |

**Location verified 22 December 2026.** The five in-game meerkats now live beside the upper Kopje path at Africa Rocks. The [route and evidence notes](../../docs/zoo/path-kopje.md) cover the Zoo’s listing, the filmed sign and the named habitat on OpenStreetMap. The earlier behavior observations below used the former placement in Basecamp.

## Changes

### 2026-12-17: mutual grooming
- Source: M1, M2.
- Before: the mob only foraged, dug, stood sentry, popped up to look, and all stood up together at alarms. They never touched each other.
- Change:
  - Every 1-2.5 minutes (first after 30-70 s), the two closest foragers within 3 m pair off.
  - One sits half up with its head tipped aside.
  - The other trots over, rises against its shoulder with both forepaws on it, and nibbles through the fur of its neck for 8-16 s.
  - An alarm freezes them both upright like the rest of the mob. Then they carry on.
- Check:
  - In a 10-minute run, grooming was seen.
  - From a path point 4.2 m away, with a clear line of sight, the pair show pressed together with heads together.
  - A close view shows the groomer leaning into its partner.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, which pair, and the poses. Grooming isn't reciprocated (they don't swap roles). Belly-up sunbathing isn't added yet: the zoo's sunbathing story wouldn't load.

### 2026-12-17: basking, belly to the sun
- Source: MK2.
- Before: meerkats foraged in dashes, dug, stood up to look, took sentry turns and groomed each other. They never sunbathed.
- Change:
  - While the sun is well up (sun altitude above 0.2 rad from the game's sun; without it, 9:00-16:00 on the visitor's clock), about one stop in six ends in a bask.
  - The meerkat turns to face the sun and sits back on its rump leaning slightly back past upright. Hind legs splay forward, forepaws hang loose and a little out, tail props behind, head drooping.
  - It stays 30-80 s. An alarm still brings it bolt upright with the others.
- Check:
  - Clock set to 12:30 in the test (no game sun there, so the fallback faced them south). A meerkat began basking 2 s in, and two were basking at once by the end.
  - From the nearest clear path point (4 m, through the glass) the basking meerkat sits upright facing the sun.
  - Frame rate was 60. The route check passed.
  - The machine was heavily loaded (load average 21-24 from another tool's Chrome); the first runs timed out.
- Estimates: how often, how long, the pose.
  - The bask is only a little different from the sentry's upright stance: it leans back more, the paws are loose and the head droops instead of scanning.
  - No lying flat on the back.

### 2026-12-29: play-fighting
- Sources: MK3, MK4.
- Before: the mob groomed, basked, dug and kept watch, but never played. Going up or down the sentry's ledge, a meerkat jumped 60 cm in one frame.
- Change:
  - Every few minutes one of the mob runs up to another. Both rear up, clasp each other and shove.
  - One goes over onto its back, paddling its paws. The other stands over it and mouths its throat.
  - It rolls free and runs, with the other after it. Then they grapple again, two or three rounds in all.
  - An alarm stops the game at once.
  - Meerkats now scramble up and down the ledge's side.
- Check:
  - From the path, 4-5 m away, the pair are small but clear, upright together on the open sand.
  - 7 games in each of two 25-minute runs. A later run at 14:00, when many bask, had 4. After that the distance at which two will pair up was raised from 3.5 to 5 m. A game lasts 20-30 s.
  - 60 fps, no page errors.
  - `tests/zoo-path-kopje.cjs` checks every stage, that nobody jumps, leaves the yard or sinks into the sand, and that nobody is left lying askew.
- Verified for the species, in a zoo group of mostly adults: every move above.
- Estimates: how often, how long, the order of the moves, the speeds and poses. Not verified for San Diego's own mob beyond "playing together".
- Not shown: the open-mouthed play face, somersaults, games of three.

### 2026-12-30: scent-marking
- Sources: MK5, MK6.
- Before: the mob never marked anything, and the open sand had no small stones.
- Change:
  - Three small stones lie on the sand near the path.
  - About every two minutes a meerkat trots to one with its tail up and sniffs it. It turns about, backs up and rubs the pouch under its tail on the stone, stepping from side to side.
  - Up to two others may come and sniff the same stone afterwards, tails raised. Some of them mark it too.
  - An alarm stops it. The others run round the stones.
- Check:
  - From the path at (31.6, -197.7), 3 m away, the marking meerkat is small but clear in side view.
  - Six seeded runs of 40 minutes: 23-26 marks and 5-8 sniff-only visits each. Nobody jumps, sinks or walks through a stone (`tests/zoo-meerkat-mark.cjs`).
  - 60.6 fps before and after, no page errors. Checked in the standalone preview, not the full game.
- Verified: this mob scent-marks and inspects new smells with raised tails; meerkats rub the pouch on rocks and plants.
- Estimates: the stones' size and places, how often, how long, the backing-up and side-to-side steps, others following to sniff.
- Not shown: marking plants, the study's dung piles.
