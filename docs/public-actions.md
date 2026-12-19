# EarthSkip interaction review · 19 December 2026

## Scope

The review covers the 70 commits and 44 files between `84b799f` and `0dddee7`. Git records one author across the range, so the review includes the full interval. It covers game behavior and integration. Real addresses, photo references, and the 30 habitat notes have not received an independent frame-by-frame survey in this pass.

| Area | What changed in this release | How to check |
| --- | --- | --- |
| Home and garage | Restore each key to its own slot. Replace handlers without retaining the old room's input listeners. Preserve the access check and relock on travel. | Key, garage, street, camera and action tests use fixtures. The real private interior stayed locked. |
| Places | Clear the previous sitting or sleeping pose, return loans, preserve the previous activity if loading fails, and choose a clear arrival near a map pin. | Travel from the zoo to the bike rental, the Marquis and a SoMa map pin. Reenter the zoo and return. |
| Downtown and Venice | Correct the mismatch between rendered roofs and walking heights, including the tower, its podium and the construction fence. | The facade suite measures the roof volumes and sloped perimeter. |
| Public entrances and rides | Framed walk-in doors respond from either side. Bike prompts work from behind. Shop glass blocks boarding. Car exits check clearance. | Walk through a framed Promenade or Kyoto doorway. Approach a registered bike and use **E**, or **F** at a drivable car. |
| Seats and shoes | Pick up loose chairs or stools with **U**, place with **G**, return with **U**. Sit with **G** or **R**. Use **U** for shoes when seated with free hands. Where **U** orders food, use **Bag → Footwear**. | Promenade, restaurant stools and village barstools. Placement is session-local, limited to nearby clear floor. Fixed benches remain fixed. |
| Rooms | **G** or a tap operates a nearby fixture. **Z** sleeps at a selected bed. Move to get up on the approach side. Look up or down to distinguish stacked fixtures. | Village trailers and bungalows, Fairmont room 501, Marquis guest room, FIG fireplace and two beach showers. |
| Music and plants | Play the guitar or keyboard up close. Tips remain available farther away. Use a café water cup on the patio and wharf planters. | Four street performers and 15 planters. Each pour uses one sip and each planter has its own 90-second wait. |
| Zoo shops | Try on a sun hat with **G** or a tap. Remove it the same way or walk outside. | Thirty shelf displays across five walk-in shops. The fitting creates no purchase or inventory item. |
| Zoo habitats | Scope herds, tree positions and effects to the active area. Use San Diego time for the embedded zoo. Replace common warthog behavior in the Visayan warty pig yard. | Repeated habitat loads, two simulated runs across 30 habitat builders, route and terrain checks. See the correction in [the habitat notes](../wild-walk/habitats/warthog.md). |

## Adding a place

- Register each actual interactive object with `api.publicActions`. Use world metres for the target and walkable floor. Convert local coordinates only after the parent has its final transform. Use an `enabled` check for walls and restricted sides of a room.
- The same selection handles the action prompt and a direct tap. It checks range, floor, player state and menu state again on use. Use `tickWith` for animated intervals, and `onLeave` for temporary effects. Keep moving meshes out of static batches.
- Use `js/fixture-kit.js` for doors, drawers, curtains, light circuits, stoves and hearths. Use `api.addSeat` for seats and `api.bindSeatObject` for movable furniture. The zoo frame uses its own actor and ray systems in `wild-walk/hands.js`.
- Keep access decisions in the owning place. A carried key is never a public entry credential. The Finisterra layout includes private coordinates, fitted appliances, toys, personal notes and special furniture controls. These stay with their modeled objects. A facade has no implied interior. Mounted public displays and decorative vehicles remain scenery unless their builder provides an action.

The north beach shower's source pin fell inside a solid map building. The pad is offset four metres to adjacent sand. Its position, the room layouts, fixture details and animal timing are approximations.
