# San Diego Zoo tour previews

Checked the [Zoo's upgraded experiences](https://zoo.sandiegozoo.org/upgraded-experiences) on December 20, 2026. These free EarthSkip activities are independent simulations of selected parts of the programs. Admission, pricing, availability, age restrictions and booking belong to the Zoo. No ticket or game currency is required. Safari Park vehicle safaris are a separate offering.

Open **Phone → Tours** in the Zoo, **Map → Guided tours** or press **T** in the walk. **Guide** opens the current observation and next stop. Walk around at stops, drag to look, or zoom to follow a nearby animal. **Phone → Camera** takes a picture of the rendered view. The gallery holds up to 12 pictures for this page session. Travel outside the tour ends it. The real Zoo may change routes, access and animals.

| Published experience | What the Zoo describes | What the game does |
| --- | --- | --- |
| [Exclusive VIP Experience](https://zoo.sandiegozoo.org/upgraded-experiences/vip-experiences/exclusive-vip-experience) | Private, personalized 5 or 7 hours, sit-down lunch, possible special access and animal interactions | Two to three or two to five stops in the player's chosen order. A seated meal and water at [Albert’s Restaurant](https://zoo.sandiegozoo.org/dining/alberts) midway. Restaurant, meal, limits and transfers are examples. |
| [Discovery Tour](https://zoo.sandiegozoo.org/upgraded-experiences/zoo-discoveries/discovery-tour) | 60 minutes by expedition cart with opportunities to get off | Two playable cart legs with stops on foot for koalas and giraffes |
| [Morning with Pandas](https://zoo.sandiegozoo.org/upgraded-experiences/wildlife-adventures/morning-pandas-walking-tour) | 60 minutes, ages 5+, Flamingo Viewing Deck meeting point, treetops and early Panda Ridge access | Flamingo Lagoon, Bashor Bridge and the panda viewing area in simulated morning light |
| [Inside Look](https://zoo.sandiegozoo.org/upgraded-experiences/wildlife-adventures/inside-look) | 90 minutes, two close habitat visits including restricted areas | Urban Jungle cart segment, giraffe and cheetah observation |
| [Inside Look Deluxe](https://zoo.sandiegozoo.org/upgraded-experiences/wildlife-adventures/inside-look-deluxe) | Two-hour themed cart and walking experience | Journey to Asia wildlife portion with tiger, sun bear and giant panda |
| [Animals in Action](https://zoo.sandiegozoo.org/upgraded-experiences/wildlife-adventures/animals-action) | One hour, ages 5+, with wildlife behavior specialists | Two guided behavior observations. No live specialist or staged handling. |
| [Bear Crawl](https://zoo.sandiegozoo.org/upgraded-experiences/wildlife-adventures/bear-crawl) | 90 minutes, ages 21+, evening walk, drinks and after-hours Panda Ridge | Flamingo Lagoon, sun bear and panda stops at dusk. Wildlife portion only. |
| [Elite Adventure](https://zoo.sandiegozoo.org/upgraded-experiences/vip-experiences/elite-adventure) | Semi-private 3½ hours, cart, walk, panda viewing, close encounter and refreshments | Cart ride to giraffes, elephant and panda stops. No VIP Garden recreation. |

## Evidence limits

The clock durations are for the real experiences. Game tours take minutes. The text guide and optical zoom work from existing visitor viewpoints. They do not reconstruct private service roads, back-of-house spaces or hands-on encounters. Sightings depend on the moving animals. Quiet lighting presets suppress simulated crowds while keeping other real players visible. Connecting walks are shortened with transfers. The nearest habitat stop stands in for the Flamingo Viewing Deck.

The cart follows the existing [Front Street and Urban Jungle route](accuracy.md) from beyond the ticket gates, breaking at the Sydney’s fork. The first segment runs about 351 m, the second about 132 m. The model, boarding point, turns, speed (up to 3 m/s) and driver are estimates. The cart stays on the mapped route, not the Skyfari cable. It follows the shared [departure clock](shows.md#shared-rides). Each leg is a separate boarding with three passenger seats. The tour does not add walking credit for these rides.

Animal observation notes draw on San Diego Zoo Wildlife Alliance species accounts for [giraffe](https://animals.sandiegozoo.org/animals/giraffe), [koala](https://animals.sandiegozoo.org/animals/koala), [tiger](https://animals.sandiegozoo.org/animals/tiger), [sun bear](https://animals.sandiegozoo.org/animals/sun-bear), [giant panda](https://animals.sandiegozoo.org/animals/giant-panda), [elephant](https://animals.sandiegozoo.org/animals/elephant) and [cheetah](https://animals.sandiegozoo.org/animals/cheetah).

Run `node tests/zoo-tours.cjs` and `node tests/phone.cjs` for route, selection, transfer, lunch, lens, phone and location checks. The tour test advances both cart journeys without skipping. It stubs rendering, meals and seating. Verify those separately in Chrome, including standing, changing screens, taking a photo and returning to the city.
