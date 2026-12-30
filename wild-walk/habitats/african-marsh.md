# African Marsh: the white-breasted cormorants

## Sources
| ID | What it says | Date | Link |
| --- | --- | --- | --- |
| AM1 | SDZWA Story Hub, "By Air and Sea". The colony "can be found in the African Marsh habitat below Eagle Trail" and grew "from 4 birds in 2016 to 35 individuals in 2024". "Zoo visitors can watch the entire process, from nest building to hatching". Bonded birds show "entwined necks, stick-waggling, wing-waving, and gargling calls". Pink "collects sticks and feathers (long, pink flamingo feathers in particular)"; Yellow spends his time "carefully arranging the materials and sitting on eggs". Keepers offer "sticks of freshly cut lavender". "We enclosed the habitat, which prevents wild herons and egrets from predating cormorant chicks." | 2025-03-17 | https://sandiegozoowildlifealliance.org/story-hub/2025/03/17/air-and-sea |
| AM2 | Photos in AM1: a bird sitting on a nest of bleached sticks with its mate standing behind, tall green reeds, pale dead branches over water; white neck and breast, tan cheeks, teal eye, scaly brown back; a nest with white feathers and green sprigs. | 2025-03 | as above |
| AM3 | Esri World Imagery, zoom 20, below the Eagle Trail boardwalk: a visitor path, a clipped hedge, a sunny lawn and a pale dead tree. A second lawn to the north has an oval pool with about two dozen pale birds. | undated, read 2026-12-29 | https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer |

## Changelog

### 2026-12-29: the colony on its nests
- Source: AM1, AM2, AM3.
- Before: plain woodland beside the path.
- Change (`africanMarsh` in `areas.js`; `cormorantActor`, `cormorantNest`, `cormorantColony` in `life.js`):
  - A clipped hedge, a pond with reeds on the far side, a bleached dead tree and a fine net.
  - Two nests of sticks, with lavender, white feathers and one pink feather. On each, one bird sits and its mate stands on the rim.
  - Every 12 to 35 seconds the mate moves and waggles a stick, the pair cross necks, or the mate waves its folded wings.
  - Two perched birds rest, preen and hold their wings open to dry. One swims low in the water, dives and comes up elsewhere.
  - Two mapped trees came off the lawn, which is open in AM3 (`GONE_TREES`).
- Check:
  - From the path the nearer nest is about 6 m away, over the hedge.
  - About 60 fps before and after, no page errors. `tests/zoo-cormorants.cjs` follows every bird for 10 simulated minutes.
- Verified: the colony, the habitat's name, that it is below Eagle Trail, enclosed and open to view, the nest behaviours, the nest materials and the birds' looks.
- Inferred: that this lawn is the African Marsh. It is the bird yard directly below the boardwalk in AM3, and no source found marks the name on a map.
- Estimates: the pond's shape and place (AM3 shows no clear water on this lawn), the reeds, the net's height, seven birds instead of 35, where the nests are, and every timing. Drying the wings is usual for cormorants, but AM1 does not mention it.
- Not shown: chicks, the gargling calls, and the pale birds on the northern lawn, whose species is not confirmed.

### 2026-12-30: Pink fetches a pink feather
- Source: AM1. Pink "collects sticks and feathers (long, pink flamingo feathers in particular), so she contributes most of the construction materials"; "Her mate, Yellow, spends more of his time carefully arranging the materials and sitting on eggs". No photo shows it.
- Before: one short pink feather sat in each nest, and no nesting bird ever left it.
- Change (`pinkErrand`, `pinkFeather` in `life.js`; the route in `africanMarsh`): the nest nearest the path is now Pink and Yellow's. Every minute or two Pink flies a loop over the pond to the lawn, walks to a long pink feather, picks it up and flies back with it streaming from her bill. She waggles it and hands it over. Yellow works it into the edge of the nest, where it stays. There are six feathers; after that she stays at the nest until the visitor comes back another time.
  - The cormorants can now fly: wings beating from the shoulder, neck out, feet trailing, banking in the turns.
- Best view: the path near (-253, 430), about 5 m from the nest, over the hedge.
- Check:
  - `tests/zoo-cormorant-feather.cjs`, 14 simulated minutes with four random sequences: four to six trips, clear of the dead branches, the net and the other birds; the feather goes from bill to bill within 5 cm; nothing jumps.
  - Before and after pictures from the path. 60.6 fps before and after, no page errors. Standalone preview, not the full game.
- Verified: that Pink collects long pink flamingo feathers for her nest and Yellow arranges what she brings.
- Estimates: that this is their nest, that she flies for them, where the feathers lie and how many, the route, handing over bill to bill, and every timing. The birds wear colored bands in AM1; ours don't.
