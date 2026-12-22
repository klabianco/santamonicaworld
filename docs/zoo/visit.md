# Practice a San Diego Zoo visit

22 December 2026 · [Plan your walk](https://earthskip.com/zoo.html) · [Try a family visit](https://earthskip.com/sd-zoo/family/) · [Take the checklist](https://earthskip.com/zoo.html?walk=giraffes,koalas,lunch&time=120&group=family&break=10&start=11%3A00&view=visit)

## Before you go

Choose your must-see stops, how much time you have, who is going and how quickly you walk. Add a break or lunch. Try changing the order and compare the full walking distance, including your return to the entrance. The suggestion to group nearby stops only appears when it saves at least 20 metres without increasing estimated walking time.

**Walk in 3D** opens EarthSkip at the main entrance. Choose **Walk** for the entire path. Walk manually or press **Pause** to take over. For a short rehearsal, tap the stop name and choose **Preview turns**. Each jump shows a junction from the approach side. **Walk from here** continues along the public route. Previewing a turn or a stop does not count as walking the full leg.

In the game, open the zoo phone and choose **Plan visit**. In free exploration, **Next stop** jumps directly to a destination. Use the planner for walking directions and estimates. During a rehearsal, use **My walk** to edit later stops, view the map, preview a stop or open the visit itinerary. **Apply changes** keeps your position. **Start at gate** starts a new walk when the changes affect your current or earlier stops. Use **End guide** to return to free exploration. The checklist start time sets the planned schedule. The shared game clock and rides continue as usual.

## An example for a family

The sample starts at 11 AM, allows two hours at the zoo and uses a relaxed pace of one metre per second. Start and finish outside the main entrance. All times are planning estimates.

| Stop | Arrive | Leave | Activity |
| --- | --- | --- | --- |
| Giraffes | 11:10 AM | 11:20 AM | Compare the patch patterns along the rail. |
| Koalas | 11:23 AM | 11:43 AM | Look in the neighboring trees and take a ten-minute break. |
| Sydney’s Grill | 11:45 AM | 12:15 PM | Allow 30 minutes for lunch, including the line. |
| Entrance | 12:25 PM | — | The plan leaves 35 minutes for delays before 1 PM. |

The 1.33 km route includes about 25 minutes for walking, 50 minutes at stops and 10 minutes for a break. Time at the gate, crowds, weather, detours and additional queues can use up the spare time. Check [dining options](https://zoo.sandiegozoo.org/dining) and service times on the day. No meal times, animal sightings, reservations or openings are guaranteed.

For the return, follow Zoo Exit signs and turn at the macaw by the Kids Store. After the exit gates, bear left across the forecourt to meet outside the main entrance. The [return walk](path-continuity.md#the-kids-store-exit) covers a different distance from the arrival walk.

## Bringing the plan along

Open **At the zoo**. **Share plan** and **Show QR** pass along the itinerary without including any game save, checked stops or player details. **Save offline** downloads a small HTML file with the paths, directions and schedule. Open it before you travel. Checks made in the file last while it is open. **Print or PDF** makes a paper checklist.

The online checklist saves your checks in that browser. Reordering an existing visit keeps the checked destinations. You can clear them with **Reset checks**. A game preview never marks a real stop complete. To shorten the visit, open **Head back from here** at an intermediate stop. That shows the estimated time, directions and latest planned departure for a direct return along the modeled paths.

The green numbers on the planner map show the order of your stops. Red numbers in the directions refer to the zoo’s numbered signs. This is a schematic route map. It does not track you or know which paths are open. Follow signs and staff instructions at the zoo.

## Sources and limits

- The [November 2026 visitor map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) and [sign research](signs.md) inform the named areas and turns. Sign positions are reconstructed. See [walking surfaces](paths.md) for the map and terrain sources. The original path data is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
- Page two of the [January 2026 resource map](https://zoo.sandiegozoo.org/sites/default/files/2026-01/Zoo_ADA_Map_01-05-26_web.pdf) lists entrance walks of 15 minutes to gorillas and 20 minutes each to tigers and Africa Rocks. We use these as allowances for the full approaches. On the canyon branch we conservatively allow the full 15 minutes for Center Street and 10 minutes for Sun Bear Trail, including for the sun bear viewpoint before the end of the trail. Intermediate splits, slower pace adjustments and return times are estimates by EarthSkip.
- For other stretches we divide modeled horizontal distance by walking pace. The steady, relaxed and easy presets use 1.4, 1.0 and 0.8 metres per second. Each leg rounds up to a whole minute. Shared paths count each time you actually walk them. The 3D character walks at the chosen speed, so the time in the game can be shorter than a trail allowance.
- There are eleven curated destinations plus the gate. The selected routes form a tree to avoid connecting overpasses to paths below them or leading a visitor through service areas. Some other public routes may be shorter. This planner has no live closure feed or step-free guarantee. Check [visitor information](https://zoo.sandiegozoo.org/plan-your-visit) and the zoo’s resource map before you go.
- The Panda Ridge route ends at the public approach. Check [viewing arrangements](https://zoo.sandiegozoo.org/giant-pandas). The Skyfari East walk follows the shared approach to the station. A ride and its queue need extra time. If you ride to West, return to East to resume your planned walk. Check [current boarding rules](https://zoo.sandiegozoo.org/activities/skyfarir-aerial-tram).

## After the visit

If you’re an adult who used the 3D walk and then visited the real zoo, open **After your visit** on the planner. What did you do differently because you tried the walk? Which part differed from the preview? A response saying nothing changed or the preview was misleading is useful too.

Send one response per group. Feedback is optional. Only aggregate category counts are stored, including an optional first-family-visit choice and the stop where something differed. A submission is a self-report. It does not verify attendance or identify a unique group.

## Checking the implementation

Run these commands from the web repository root with Node 24.

```sh
node tests/zoo-trails.cjs
node tests/zoo-plan.mjs
node tests/phone.cjs
node tests/zoo-route.cjs
node tests/zoo-navigation.cjs --all-pairs
```

The trail check compares the 23 sections with the game path source. Review route and sign changes before running `node tests/zoo-trails.cjs --write`. The plan check covers 132 ordered pairs including the entrance. The navigation test checks sign positions and walking surfaces. It tracks the player across each scanner bank to verify entry and exit direction. With the all-pairs option, it drives the controller through all 132 directed walks, including all eleven exits. Both camera modes and all three walking paces are exercised across the set. These are simulation tests. They cannot validate barriers, animal availability, grades or walking times in the real zoo.

For a full physical traversal of all 132 directed legs in the simulation, run `node tests/zoo-navigation.cjs --all-pairs`. It adds trips for every remaining combination, varying camera, pace and frame rate.

To test the phone handoff, serve this directory locally and run the Chrome check from a second shell. The check uses Puppeteer Core and Chrome. Set `CHROME_PATH` if needed. It replaces sharing and feedback with local test responses and blocks unexpected database writes.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
node tests/browser/zoo-planner.cjs http://127.0.0.1:8000
```
