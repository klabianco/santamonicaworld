# The Asian leopards (kopje)

Behaviour notes for the two leopards at the granite kopje (`leopardKopje` in `areas.js`; `leapingCats`, `catLife`, `tigerMark` in `wild-walk/life.js`). Before this file one rested up on the kopje while the other prowled, and they swapped by leaping. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| L1 | San Diego Zoo Wildlife Alliance Library fact sheet "Leopard", Behavior & Ecology: "Rub cheeks against objects, often before spraying"; "Claw trees"; "Scraping ground with hind feet may accompany spraying"; "Rest on ground, under cover, or in trees during the day common". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/leopard/behavior |
| L2 | San Diego Zoo Animals & Plants, "Leopard". Family Life: marking their territory by "scraping at the ground or rolling on it". Conservation, on trail cameras: "the images uncover the secret lives of these cats walking, stalking, and rolling playfully on the ground"; "The Amur leopard, a subspecies living at the San Diego Zoo". | undated, © 2026; read 2026-12-29 | https://animals.sandiegozoo.org/animals/leopard |
| L3 | San Diego Zoo press release, "Amur Leopard Explores New Habitat at San Diego Zoo": "The habitat has four separate exhibits with enclosed, overhead passageways above the visitor walkway allowing the leopards to cross between exhibits. The ability to change the passageways and access for the cats is another element of enrichment"; "This feature allows the cats to get up high, which is a unique way for the visitor to observe the cat" (Todd Speis, senior keeper). | 2015-06-04 | https://sandiegozoowildlifealliance.org/story-hub/2015/06/04/amur-leopard-explores-new-habitat-at-san-diego-zoo-asian-leopard-exhibit-expands |
| L4 | Level 10 Construction, the builder: "four overhead transfer chutes provide a pathway for the leopards to move among four distinct habitat areas over a pedestrian viewing walkway". Its photo shows an Amur leopard walking in one: diamond mesh, dark steel posts, a round pipe rail at floor level. | undated, read 2026-12-30 | https://level10gc.com/projects/asian-leopard-exhibit |
| L5 | SDZWA timeline 2015, "Asian Leopards on the Prowl": photo of a snow leopard walking in a passageway, with the same mesh, posts and pipe rail. | 2015 | https://timeline.sdzwa.org/2015/2015-2-2/ |
| L6 | Karla Peterson, "Spotting leopards at the San Diego Zoo" (newspaper column reposted on a blog): a leopard "has taken to hanging out in the entrance to the overhead cat walkways, where he can survey the whole zoo and his human visitors"; "When in doubt, look up." | 2015-06-12 | https://throughgoldeneyes.blogspot.com/2015/06/spotting-leopards-at-san-diego-zoo.html |
| L7 | SDZWA timeline 2015, "Asian Leopards on the Prowl", photo caption: "Anna the snow leopard stalks through the new brush and grasses of the Asian Leopard habitat." The photo shows long green grass reaching the cat's chest, and a low shrub with small leaves and pale pink flowers. | 2015 | https://timeline.sdzwa.org/2015/2015-2-2/ |
| L8 | Level 10 Construction's project page, photo of an Amur leopard on the ground in the new yard: dark bare soil, thin arching grass, leafy shrubs, grey rock. | 2015-09-03 (date stored in the photo) | https://level10gc.com/projects/asian-leopard-exhibit |

## Changelog
### 2026-12-17: marking the dead tree
- Before: the leopard on the ground only walked and rested. The kopje's dead tree was scenery.
- Change:
  - About one walk in seven, the ground leopard goes to the dead tree from its open side (away from the boulders).
  - It rubs its cheek along the trunk for about 5 s (L1).
  - Six times in ten it then rears up, forepaws on the trunk, and rakes them down the bark ("Claw trees", L1). Then it walks on.
  - The motion is the tiger's (`tigerMark`). `leapingCats` now takes an optional `tree`/`treeAn`, used only by this kopje.
  - It won't leave for the shelf mid-mark.
- Check:
  - With random numbers biased in the test, a mark started.
  - The cat stood 0.97 m from the trunk centre while rubbing, then 0.73 m reared (body pitch -1.05 rad).
  - Side view shows the cheek at the bark, then paws on the trunk.
  - From path points 12.4-13.9 m away the rearing leopard is in view past the boulder.
  - Frame rate was 60. The route check passed.
- Estimates: how often, the rake share, the timing. Spraying and hind-foot ground scrapes (L1) are not modelled. The snow leopards have no tree option set and are unchanged.
### 2026-12-29: rolling on the ground
- Before: a leopard on the ground walked, rested, and marked one tree. It stood level on slopes.
- Change (`leopardRoll`, L2):
  - Every two to four minutes, a leopard lying on the ground rolls over onto its back. It rocks from one side to the other two or three times, paws loose in the air, head rubbing and tail swishing. Then it rolls back onto its belly. It lasts 8-13 s.
  - It travels sideways as it turns, as a rolling body does, and only rolls where there is about a metre of clear ground and the other cat won't land on it.
  - Leopards on the ground now lean with the hill.
- Check:
  - 12 simulated minutes at each exhibit: 4-5 rolls, 4-11 m from the path. On the final version the back stays within 3 cm of the ground; a paw can dip 6 cm into it and the head 9 cm.
  - At the Amur leopard's enclosure the roll shows clearly through the mesh from the path. At the Africa Rocks kopje a boulder can hide it.
  - 60 fps, no page errors. New test: `tests/zoo-leopard.cjs`.
- Verified for Amur leopards: they roll playfully on the ground (seen by trail cameras in the wild). Not verified: that this zoo's leopards do it in view.
- Estimates: how often, how long, the pose and the number of turns.
### 2026-12-30: walking over the visitors' heads
- Sources: L3-L6.
- Before: nothing crossed the path between the two leopard buildings, and no leopard ever left its yard.
- Change (`leopardChute` in `areas.js`, `chuteWalk` in `life.js`):
  - A mesh passageway runs from the Amur leopards' yard across and above the path to a shut gate at the snow leopards' fence. It is 8-9 m long, 1.7 m wide and 1.8 m high inside.
  - Every few minutes a leopard springs up to its timber landing and walks out over the path. It stops to look down, or lies there watching for 22-40 s. It goes on to the gate, turns about and comes back, sometimes stopping again. Both leopards use it, one at a time.
- Check:
  - From the path at (-201.6, 340.4) and (-193.5, 335.1) the leopard is in clear view overhead, and from straight below you see its belly and paws through the floor mesh.
  - The lowest steel is 3.2 m above the path. Nothing new stands on the path or its verge.
  - Six seeded runs of 25 minutes had 8-9 trips each, with a leopard up there about a third of the time. No jumps, its paws stay on the floor, and neither body nor tail goes through the mesh, even turning round (`tests/zoo-leopard-bridge.cjs`).
  - 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: enclosed passageways above the visitor walkway, used by Amur and snow leopards; the mesh, steel posts and pipe rail.
- Estimates: where it crosses, its size and height, the open mesh floor, the timber landing, how often and how long, the stops. The real habitat has four passageways between four exhibits; only this one is shown, and it leads to a shut gate because the two kinds "live separately" (L3). Whether they are still used the same way today was not checked.
- Not shown: the other three passageways; snow leopards crossing.
### 2026-12-30: grass, shrubs and soil in the leopards' yards
- Sources: L7, L8, and L3 ("slopes with felled trees").
- Before: the ground was the old aerial photograph, taken before the yards were built. A building's white roof lay across the Amur yard as a glaring white slab and the rest was blue-green. Three-spike tufts were the only plants besides the cone firs.
- Change (`leopardPlants` in `areas.js`, `paintRoute` in `visuals.js`):
  - Snow leopards: green ground, about 1,300 tufts of long grass, and three low shrubs with small leaves and pale pink flowers.
  - Amur leopards: dark soil, about 260 thin arching tufts, four plain leafy shrubs, and grey boulders instead of tan ones.
  - The strip between the fences and the path is olive and brown, not blue-green. The path is unchanged.
- Check:
  - Eye level from (-201.5, 340.5), (-193.5, 335.2) and (-208, 346), before and after. The white slab is gone.
  - Six seeded runs of 15 minutes per yard: all plants are inside the fences and at least 2.5 m from the path's centre line, the cats walk round the shrubs, and nothing is left behind when the area unloads (`tests/zoo-leopard-yards.cjs`).
  - 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: grass and brush in the snow leopards' yard, the pink-flowered shrub; soil, thin grass, leafy shrubs and grey rock in an Amur yard.
- Estimates: which plants they are (the pink one looks like glossy abelia, the zoo doesn't name it), how many, where they stand, colours, fewer flowers from December to April. The photos are from 2015; how the yards look now was not checked.
- Not shown: the layered rock wall behind the Amur leopard in L8; the grass does not bend as a cat passes.
