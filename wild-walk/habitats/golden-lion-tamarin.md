# Golden lion tamarins

A pair, Penny and Milo, lives in three small trees just inside Parker Aviary's south mesh. They run along the branches, leap between them, reach into bromeliads and eat what they find, and groom each other, changing places halfway. Before, three single tamarins slid along separate floating sticks 14–22 m from the nearest path.

## Verified

All from the [Smithsonian's National Zoo species page](https://nationalzoo.si.edu/animals/golden-lion-tamarin) (undated, read 2026-12-29). It is a different zoo, used for the species' behaviour and size.

- "Golden lion tamarins move quadrupedally through the trees and can spring and leap between branches and vines."
- "They use their long, slender fingers and hands to probe into crevices, bark, bromeliads and other hiding places for their prey."
- "Golden lion tamarins groom much like other primates."
- 15–25 cm long with a tail of 32–40 cm. The model was already that size.

From the San Diego Zoo's own story [Park It at Parker](https://sandiegozoowildlifealliance.org/story-hub/zoonooz/park-it-at-parker) (undated in the text, read in full 2026-12-29; an earlier pass could only see a search summary):

- "Last spring, a pair of golden lion tamarins, Penny and Milo, were added to the lushly forested aviary." Photo caption: "The darker-tailed tamarin is Penny. Milo's tail is more golden."
- They go "dashing through the treetops, scampering across vines over the walkway".
- "the tamarins have scent marked their nest box, and it's a cozy, safe place for them to sleep. But sometimes the monkeys like to dillydally and stay out 'late'".

### 2026-12-29: two faults that showed up now and then
- The pair could pass through each other (7 to 8 cm apart, middle to middle): one crouched to leap, and the other walked into its path. Now the other waits.
- The pair could stay out all night, each in the other's way on one branch. Now one close behind doesn't hold a leap back, and after a few tries one backs up to make room.
- Why it went unnoticed: `tests/zoo-display.cjs` seeded the wrong random numbers, so no failure could be repeated. It now seeds the right ones.
- Check: 4 of 96 random sequences failed before. None of 129 fail now, and the closest approach is 16.7 cm. The three worst sequences are part of the test.

### 2026-12-29: tails, a vine and the nest box

- Before: both tails were the same colour, there was no vine, and the pair stayed out all night.
- Now Penny's tail is dark and Milo's golden. A sagging vine joins two of the trees and they dash along it. At dusk each goes in through the round door of a nest box, and on about six evenings in ten one of them stays out a few minutes longer. In the morning each looks out of the door before it comes out.
- Checked with `tests/zoo-display.cjs`: three days for each of three random sequences.

## Estimated

- That Penny and Milo are still there. The story is several years old.
- The nest box in the visible trees. The story says they are called in, so the real one is probably in a holding area behind the scenes.
- The hour they turn in, how often one is late and by how much, the look out of the door, and the exact tail colours.
- Where in the aviary they live, and the trees, branches and bromeliads. They are by the south mesh because no path in the walk goes inside the aviary.
- Speeds, leap heights, how long each activity lasts, and the poses.

## Not shown

- Keepers calling them in with grapes, blueberries and worms.
- Scent-marking the box.
- Vines over the walkway: no path in our map goes inside the aviary.
- The midday nap and the calls the Smithsonian page describes.

## Checked

- Before and after from the south path, 7.1 m away. About 60 fps in both.
- `tests/zoo-display.cjs` follows the pair for a simulated hour: never closer than 12 cm centre to centre, no jumps between frames, and leaps, foraging and grooming all happen.
