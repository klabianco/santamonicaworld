# A day at the San Diego Zoo

Checked December 20, 2026. The [Zoo’s presentation listings](https://zoo.sandiegozoo.org/activities/wildlife-presentations) and [visitor map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) give these regular times. The game uses a local copy. Same-day changes, cancellations and availability are not synchronized.

| San Diego time | Real program | EarthSkip activity |
| --- | --- | --- |
| Noon | Africa Rocks Encounter | Shortcut to African penguins in Africa Rocks |
| 1 p.m. | Rady Ambassador Presentation Area | Shortcut to Wildlife Explorers Basecamp, near Spineless Marvels |
| 2 p.m. | Wildlife Wonders at Wegeforth Bowl | Pick a row, watch a one-minute interpreted performance and follow a flying macaw |

The two earlier listings are destinations. EarthSkip does not stage those presentations. The Zoo lists general entry to the Bowl at 1:50 p.m. and member access at 1:40 p.m. The virtual venue allows preview seating anytime. Phone → Shows and Map → Showtimes open the same schedule. Reminder badges and a brief notice appear in-game within ten minutes of a start. The on/off preference stays on this device. The game does not request system notification permission.

## Clock and travel

- Times use America/Los_Angeles, including daylight saving. The game's optional hour override also controls the schedule. Previews change the lighting for this scene without changing the real reminder clock. An override held at one exact hour does not advance the time of day.
- The [Guided Bus Tour](https://zoo.sandiegozoo.org/activities/guided-bus-tour) is a narrated 35-minute round trip. The game offers a shorter upper-deck excerpt on an existing mapped bus road, with four playable window seats and written guide cues. The excerpt uses quick transfers between Front Street and the canyon. It does not imply a transit stop at the theater. The player can get off at Front Street and walk or transfer to the Bowl.
- The stage is centered near the [mapped Wegeforth Bowl](https://mapcarta.com/W79135720). The fan, approach and slope use the game’s USGS/USDA aerial, terrain and mapped path 151. A [visitor photograph](https://www.cynic.org.uk/photos/USA201103/SanDiego/zoo/index2.html) informs bench and rail colors. The reconstruction estimates the row count, center aisle, signs, set, landscaping and audience. It omits some canopy and side access details.
- Flight cues and captions use the [San Diego Zoo Wildlife Alliance macaw account](https://animals.sandiegozoo.org/animals/macaw). The game reuses its own macaw and presenter models. The species, movements, written commentary and runtime are original illustrative choices. The real lineup varies. The camera pans and zooms from the selected seat. Dragging or choosing Free look releases it. Reduced-motion users start with automatic following off.

## Shared rides

December 21, 2026. Walk at 1.4 m/s or run at 3.35 m/s. Carrying a chair limits walking to 1.18 m/s. Quick travel remains a separate action. Only the isolated tile-loading benchmark can accelerate its test walk.

Board the same route during the same countdown to travel together. These are game estimates. The 20-second boarding intervals, number of playable seats and speeds do not describe a published Zoo timetable.

| Ride | Playable seats | Maximum speed | Approximate time after departure |
| --- | ---: | ---: | ---: |
| Guided Bus Tour excerpt | 4 | 2.5 m/s | 71 seconds |
| Expedition cart to koalas | 3 | 3 m/s | 119 seconds |
| Expedition cart to giraffes | 3 | 3 m/s | 46 seconds |
| Skyfari in either direction | 4 | 2.25 m/s | 235 seconds |

[Skyfari](https://zoo.sandiegozoo.org/activities/skyfari-aerial-tram) follows the existing cable. The previous ground-view speed gives a [several-minute crossing](https://www.citypass.com/articles/san-diego/skyfari-aerial-tram-exploring-san-diego-zoo-like-never-before). The passenger and ground views now use the same departure. The road rides accelerate and brake for two seconds each.

A device estimates clock offset from its own presence write. The shared presence field carries a route, UTC departure and seat. Clients resolve simultaneous seat choices in player ID order. Full vehicles send additional riders to the next boarding window. This depends on presence delivery. It is possible to see temporary disagreements after reconnecting. Exiting or skipping affects only the local visitor.

At Wegeforth Bowl the scheduled performance follows Pacific time. A seated player can start a preview or choose **Join show** to follow another visitor’s preview from its current point. Stopping leaves the other viewer watching.

## Verification

Run `node tests/zoo-rides.cjs` for independent clocks, competing claims, full vehicles, invalid tags, a ground observer and missed frames.

Use `node tests/zoo-day.cjs` for clock transitions, acknowledgement, reminder preference and summer/winter offsets. `node tests/zoo-tours.cjs` advances both upper-deck choices to the return transfer and covers the existing guided trips. `node tests/phone.cjs` checks icons, notification counts and scene selection.

In Chrome, use `?place=zoo&hour=13.83333` to test the 1:50 notice and `?place=zoo&hour=14` for the scheduled performance. Test the on-demand version from the normal clock too. Check all three seats, manual camera release, exit to the aisle, travel away, return to the city and the phone art during a ride.
