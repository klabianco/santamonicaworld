# Dwarf mongooses (Africa Rocks kopje)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| DM1 | San Diego Zoo Africa Rocks page, "Life on the Rocks": on the kopje "look for sturdy and round rock hyraxes, sleek dwarf mongooses, the magnificent bateleur eagle, and a colony of busy meerkats". | undated page, read 2026-12-29 | https://zoo.sandiegozoo.org/africa-rocks |
| DM2 | San Diego Zoo Animals & Plants, dwarf mongoose page: the alpha male "typically stands atop a termite mound to watch over the territory"; "This species can sometimes be seen doing handstands, in order to mark their territory through scent marking"; packs of 8 to 30; body 7 to 11 inches, tail 5.5 to 7.5 inches; "scuttling about in search of food". | undated page, (c) 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/dwarf-mongoose |
| DM3 | A field researcher's blog on wild dwarf mongooses: they stand on their hind legs to sniff the rock, turn away, back up against it and go into a handstand, "his hind claws scratch for a toehold high on the granite" while he smears the scent; two others join and jostle. | August 2010 | https://mainlymongoose.blogspot.com/2010/08/young-mongooses-fancy.html |
| DM5 | ZOONOOZ, "Rock On": "the Kopje's granite boulder habitat is shared by chubby little rock hyraxes, sleek dwarf mongooses, and nimble-footed klipspringers". | July 9, 2018 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/rock-on |
| DM4 | Wikimedia Commons photo of a wild dwarf mongoose, Kruger National Park: grizzled grey-brown coat, greyer head and shoulders, dark feet, pink nose, amber eye, tapered tail. | November 2024 file | Commons, "Dwarf Mongoose (Helogale parvula).jpg" |

| DM6 | ZOONOOZ, "Little Rockers": a trio of dwarf mongoose pups born on the Zoo's kopje on August 10, "the first dwarf mongoose birth at the Zoo in a decade"; at about four months "They are so busy all the time... They're running around, wrestling with each other"; they were "spending more time away from the grownups". | December 19, 2016 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/little-rockers |

## Changes

### 2026-12-29: three pups wrestle
- Source: DM6.
- Before: seven adults, no pups.
- Change:
  - Three half-grown pups scamper about the ground in front of the mound.
  - Every 10 s or so two of them meet nose to nose, rear up and box, topple over, and roll about, changing places on top.
  - Then they part, and one chases the other. The third keeps clear, and takes its turn another time.
- Where to stand: the path at about (83.2, -185.7), under 3 m from the pups.
- Verified: three pups on this kopje that ran around and wrestled (DM6, a 2016 litter; those pups are long grown).
- Estimated: that there is a litter now, the pups' size (0.6 of a full adult), every pose and timing, and where they play.
- Not shown: the keepers' keys jingling for worms, pups riding or sleeping with the adults, chirping.
- Test: `tests/zoo-mongoose-pups.cjs`.

### 2026-12-29: the pack, the lookout and the handstand
- Before: the zoo names dwarf mongooses on its kopje, but this one had none. The corner was bare ground.
- Change:
  - Seven dwarf mongooses live in the corner west of the big boulders, by the path.
  - A lookout stands upright on a termite mound, turning its head in quick jerks.
  - The others dash, dig, or stand up for a look.
  - About every 45 to 85 s one runs to an upright stone, sniffs it standing up, turns its back, and marks it in a handstand with its hind paws scrabbling on the face. Often a second joins it.
  - Hyraxes, klipspringers and hornbills keep clear of the mound and the stone.
- Where to stand: the path at about (83.2, -185.7), about 3 m from the pack.

## Verified and estimated
- Verified: dwarf mongooses on the kopje (DM1), the lookout on a mound, foraging and handstand marking for the species (DM2), the order of the marking (DM3), size (DM2) and colouring (DM4).
- Not verified: that visitors at this zoo have been seen watching a handstand. No photo or film of the zoo's own mongooses was found.
- Estimated: where on the kopje they live (OpenStreetMap has no point), the mound, the stone, seven animals (the page gives 8 to 30 for a pack), no barrier, how often and how long they mark (2 to 3.4 s), and all speeds.
- Not done: their calls (this world has no sound yet), grooming, the bateleur eagle, and a species sign.

## Checks
- `tests/zoo-mongoose.cjs`, seven seeds, 15 simulated minutes each: 16 to 26 handstands, forepaws within 1 mm of the ground, hind paws 0 to 2 cm from the stone, never outside the corner, in the mound or in the stone.
- In the page, 10 simulated minutes: no hyrax, klipspringer or hornbill entered the mound or the stone.
- Frame rate from the path: 60.6 fps before and after (47 and 105 draw calls), no page errors. Standalone preview only.
- First tries: the head dipped 2.6 cm into the ground during the handstand, and two animals could get stuck on one spot. Both fixed and tested.
