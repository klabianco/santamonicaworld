# Anna's hummingbirds at the winter aloes

Notes for the hummingbirds in `makeHummers` (`wild-walk/life.js`) visiting the aloe flowers from `aloeBloom` (`wild-walk/areas.js`, see aloes.md). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| H1 | San Diego County Bird Atlas, Anna's Hummingbird account (Unitt 2004): "Where feeders and ornamental plants fuel it year round, Anna's Hummingbird is a permanent resident". "From December through February Anna's Hummingbird is about as widespread in San Diego County as in spring and summer but even more concentrated in the coastal lowland." "The proliferation of exotic nectar-bearing plants like eucalyptus, tree tobacco, and Cape honeysuckle ... has allowed the population of Anna's Hummingbird to increase enormously". | 2004 | https://sdplantatlas.org/birdatlas/pdf/Anna's%20Hummingbird.pdf |
| H2 | San Diego Zoo "Botanical Tours: Aloes" brochure (Africa Rocks): Aloe marlothii's "orange-red to yellow or bright red flowers are a boon to birds and insects". | PDF created 2021-07-29 | https://zoo.sandiegozoo.org/sites/default/files/body_text_documents/Zoo_Botanical_Brochure_Aloe_WEB_0.pdf |
| H3 | San Diego Zoo hummingbird page: "a hummingbird also bathes several times a day, splashing in shallow water or sitting near a waterfall or a sprinkler and letting the spray fall on them"; some perch in the rain, "spreading their wings and tail"; "After each bath, the hummer spends its time arranging, oiling, and cleaning its feathers with its bill and claws." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/hummingbird |

Not found: a dated source showing an Anna's hummingbird at an aloe inside the Zoo itself. Neither source names aloes for Anna's, so the link between them is inferred from H1 (exotic nectar plants, winter in the coastal lowland) and H2 (aloe flowers feed birds).

## Changelog
### 2026-12-29: a bath at Rady Falls
- Source: H3.
- Before: the wild hummingbirds fed, perched and dived, but never bathed.
- Change (`bathingHummer`, `radyBather`): a male perches on a twig in the drifting spray of Rady Falls for 14-24 s, feathers fluffed, wings and tail let down, shivering the water off every few seconds. He then moves to a higher twig and preens breast, wings and tail for 16-26 s, and leaves for a while.
- Best view: the path on the west side of the pool, near (-108.5, 13), about two metres away. He is only 10 cm long, so look for the shiver.
- Check: `tests/zoo-hummer-bath.cjs` (20 simulated minutes, several seeds); about 60 frames per second before and after, no page errors.
- Estimates: that one bathes at these falls, the branch he uses, how often (far more often than "several times a day", so a visitor can catch it), and all timings.
- Not shown: cleaning with the claws.

### 2026-12-17: sipping at the aloe flowers
- Before: the four hummingbirds near the visitor hovered at random spots 1.6-5 m from the path, never at a flower.
- Change: in aloe season, when flowering aloes are within 30 m, about 6 in 10 moves go to an aloe flower head. The bird hovers 17 cm out, turns to face the head with the bill in the open yellow-orange flowers, stays 1.5-5.5 s, and often sidles to another head within 4 m. It doesn't perch in mid-air at a flower. Out of season nothing changes.
- Check:
  - Standing on the path beside the Africa Rocks kopje for 90 s, the birds spent about 20% of their time at aloe flowers and visited 20 of the 21 flower heads.
  - The closest sip was 3.5 m from the visitor.
  - A close view shows the bill touching the open flowers.
  - Frame rate was 60 and nothing new is drawn. The route check passed.
- Estimates: the 6-in-10 choice, the 30 m reach, hover distance and time per head. The birds stay 1.5x real size, as before.
