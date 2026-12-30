# Allen's swamp monkeys and spotted-necked otters

Two spotted-necked otters now share the swamp monkeys' yard, and now and then one goes to greet a monkey. They swim, dive, play tag in and out of the pool, and rest and groom on the bank. The pool is level and sits beside the path.

## Verified

- The zoo's [monkey page](https://zoo.sandiegozoo.org/animals/monkey) (undated, read 2026-12-29): "Red-tailed and Allen's swamp monkeys live with spotted-necked otters along Hippo Trail" and "There's never a dull moment in these mixed-species groups!"
- The zoo's [otter page](https://animals.sandiegozoo.org/animals/otter) (undated, read 2026-12-29), about otters in general: "They also play games of tag and chase each other, both in the water and on the ground" and "they spend a lot of time grooming."
- [Wikipedia, spotted-necked otter](https://en.wikipedia.org/wiki/Spotted-necked_otter): active by day; dives of less than 20 seconds; males 71–76 cm from nose to rump with a 39–44 cm tail; chocolate to reddish brown with cream blotches on the chest and throat. The model is 1.17 m long in all.
- SDZWA fact sheet, spotted-necked otter, [Managed Care](https://ielc.libguides.com/sdzg/factsheets/spot-neckedotter/managedcare) (updated 2026-01-14, read 2026-12-29): photo caption "A curious spot-necked otter greets a guenon at the San Diego Zoo", and in the Ituri Forest exhibit "other species such as the Allen's Swamp Monkey can interact with these often playful spot-necked Otters". The photo itself has no date.
- The same otter page: "They like to swim on their back and sides" and "Otters like to throw and bounce things, wrestle, twirl, and chase their tail."
- The fact sheet's [Play and Grooming](https://ielc.libguides.com/sdzg/factsheets/spot-neckedotter/behavior) (read 2026-12-29), on this species: "Young otters in managed care throw objects into water, attempting to catch them before they hit the bottom. (Rowe-Rowe 1978)".
- The same fact sheet, [Behavior](https://ielc.libguides.com/sdzg/factsheets/spot-neckedotter/behavior): "Can stand vertically on hind limbs"; "Walk, run, gallop on land, but appear awkward".
- The fact sheet's Play and Grooming again (read 2026-12-30), on this species: "Groom by rubbing and rolling against grass, rocks, logs to keep fur in good condition and dry. (Benza 2009)". The zoo's otter page says otters clean their fur by "rubbing and rolling against grass, rocks, or logs".

## Estimated

- That the pair are both male-sized, how many otters live there, and which individuals.
- The pool's place, size, shape and colour. No source describing the real one was found. The old pool was a flat sheet lying on a slope; the new one is on the flattest ground near the path.
- Swimming and running speeds, dives of 1–9 seconds, how long each activity lasts, and the poses.
- The monkeys usually walk round the pool, sometimes swim across it.
- The greeting (2026-12-29, `visit` in `otterPair`, `monkeyMeet`): that it is a swamp monkey (the caption says only "a guenon"), how often it happens, and every pose and timing. The otter lopes from the bank to a monkey resting on the ground, stands up tall for a look, leans in nose to nose while the monkey lowers its face and reaches out a hand, and goes back to the water, about 10 s in all.

- The stick game (2026-12-29, `o.toy` in `otterPair`): that these two do it (the fact sheet says young otters; no source shows it at this zoo), that the object is a stick, tossing it up from the back, and every timing. Every minute or two an otter surfaces on its back, tosses a stick 0.4-0.5 m up and catches it in its forepaws two to four times, then throws it into the pool and dives after it.
- The twirl (2026-12-29): a full roll while swimming, sometimes two, every 10-25 s of swimming.
- Drying off (2026-12-30, `otterDry`): the patch of short grass at (-192.38, 373.69) and its size, how often, every pose and timing. When the pair come out to rest, one of them, by turns, pushes its chin and neck along the grass, rolls onto its back and wriggles with its paws in the air, then does the same on the other side, 12-16 s in all. The other lies well clear.

## Not shown

- Rubbing on rocks or logs, and wet fur looking different from dry.

- The red-tailed monkeys that share the group.

## Checked

- Before and after from the path, 7.5 m from the pool. 60 fps in both.
- 15 simulated minutes: 138 dives, the longest 9.1 seconds; no jumps (largest step 5 cm in a frame), never outside the yard. The two were within 22 cm of each other, centre to centre, for 7 frames of 54,000.
- `tests/zoo-mammals.cjs` follows the pair for 10 simulated minutes.
- The greeting, 2026-12-29: 25 simulated minutes had 0 greetings before and 7 after. The path had a clear view of all 7, from 9-12 m; one filmed later was 5.5 m away. 60 fps before and after, no page errors, and the largest otter step is still 5 cm. The test checks that the noses come close without touching and that the otter stands and goes back.
- The stick game and twirl, 2026-12-29: 10 simulated minutes had none before and 6 games after, always in the water, with no jumps. The stick stays within 6 cm of both paws between throws and the face stays above water. From the path it was 5.7-6.4 m away and easy to see. 60 fps before and after, no page errors.
- Drying off, 2026-12-30: from the path at (-186.1, 372.4), 6.4 m away, it is in clear view under the rail. Six seeded runs of 20 minutes had 11-15 each; no jumps, no more than 4 cm into the ground, and the other otter never nearer than 1.5 m (`tests/zoo-otter-dry.cjs`). 60.6 fps before and after, no page errors. Standalone preview only.
