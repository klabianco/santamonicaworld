# Floss silk trees (across from the Zoo exit)

New on 2026-12-30. Before, the ground across the road from the exit was bare.

## What you see

Two trees with fat, greenish bottle trunks covered in stout prickles. The crown follows the visitor's real calendar:

| Months | Crown |
|---|---|
| September to November | Pink flowers, most leaves dropped; fading in November as pods form |
| December to February | Green pods hanging from nearly bare branches |
| March to May | Pods split into balls of white floss; new leaves come in |
| June to August | Green leaves |

Best view: the edge of the forecourt near (214, 274), about 20 m away. Walk up to see the prickles.

## Verified

- [San Diego Zoo, Floss Silk Tree](https://animals.sandiegozoo.org/plants/floss-silk-tree) (undated, read 2026-12-30): "The green canopy across from the Zoo exit turns pink when these floss silk trees bloom, usually in September. In winter you can see the hanging seedpods, and in spring you can see bursts of fluff as seedpods split. Visit any time of year to see this tree's surprisingly prickly trunk." Also: it drops its leaves when it blooms, pods are eight inches and "dangle from bare branches", young bark is green and older bark grayish.
- [San Diego Zoo Wildlife Alliance, "Red (and Pink) Alert"](https://sandiegozoowildlifealliance.org/story-hub/2025/02/10/red-and-pink-alert) (2025-02-10): "sharp, stout thorns stud its trunk".
- Place of the nearer tree, about (232, 284): the game's own aerial ground photo shows a pink crown about 12 m wide there. Esri World Imagery, taken at another time, shows the same crown in pale green. Neither image's date is known.
- Prickles and flowers follow photos: the zoo's own close-up, and Wikimedia Commons [trunk in Balboa Park](https://commons.wikimedia.org/wiki/File:Balboa_park_thorny_trunk.JPG) and [flower](https://commons.wikimedia.org/wiki/File:Balboa_park_flower_closeup.JPG).

## Estimated

- The second tree, at (249, 289.5). The zoo says "trees"; a similar pale crown stands there in one aerial, but it is not pink in the other.
- Heights (12.5 and 10.5 m), branch layout, numbers of flowers and pods, and how each month blends into the next.
- Flowers are drawn a little larger than life so the crown fills with fewer of them.
- The other planting and the road there are still missing. The pink stain on the ground is part of the old aerial photo.

## Checks

- `tests/zoo-floss-silk.cjs` builds all twelve months: pink only in autumn, bare branches with pods in winter, floss in spring; branches stay over 2.3 m up; trunks stand clear of paths.
- About 60 frames per second before and after, no page errors.
- Checked in the standalone preview, not the full game.
