# Explorer Glasses

Open the phone and tap **Store**, then **Equip for free** under Lagoon. Tap **Look closer** to start. If you already picked a pair, the glasses button next to the phone opens the same view.

The EarthSkip Store is digital. Real shops keep their own menus. Lagoon, Sunset and Midnight all have the same lenses. The optional Sunset and Midnight frames cost $25 each in game money, or the local equivalent. A purchase adds a single clothing receipt to the existing save. Switch owned pairs or take them off in Store or under the clothes in Backpack. Swim gear shares the dive shop’s inventory and upgrades.

## Looking around

- On a phone, drag to aim and pinch to change zoom. On desktop, you can also hold the right mouse button and scroll. Releasing that button lowers the glasses.
- Pick **2×**, **4×** or **8×** directly. The keyboard also accepts plus and minus.
- Aim the centre ring at an animal, sign or landmark and tap the target icon. A recognised object shows its name and the approximate distance to the surface in game metres. For a moving animal, **Follow** keeps the view aimed at it. Drag to stop following.
- Tap the camera to capture the zoomed view. **Back to glasses** returns to looking around. The phone keeps the last twelve pictures until you leave the page.
- Use **×** or Escape to lower the glasses. Walking, rides and the original camera mode remain independent of zoom.

## Identification limits

Labels describe the models in the game. They do not establish that a species is a current zoo resident. The lens checks the first visible surface under the centre ring. Obstacles and fog still apply. A missing label, an unrecognised model or geometry unavailable on a small-memory device can produce “No label here.” Location names alone never identify a subject.

The glasses use the existing eyewear slot. Other players can see them on a human avatar. The camera, tracking, labels and pictures stay local unless a player uses the existing photo sharing control.

## Release checks

Run `node tests/explorer.mjs`, `node tests/phone.cjs` and `node tests/money.mjs` from the site root. Include the zoo route and tour suites in full regression. For Chrome checks, use isolated guest profiles with tracing disabled.

1. Start at the giraffes on desktop and touch. Equip the free pair, change zoom, aim at a visible giraffe, identify, follow, take a photo and lower the glasses. Walk and confirm the original camera still works.
2. Cancel a paid selection, confirm a purchase, switch frames and reload. Check the balance and receipt. Test a second player using a private relay and verify only the outfit is shared.
3. Return to the Promenade, reopen the glasses and travel back through Places. Look at the zoo entrance sign. Check that a new visit has a working right-click hold and release.
4. At Santa Monica Pier, use Backpack to remove and replace the glasses. Open Swim gear, buy fins, then take them off and put them back on. Check the wallet. Aim at the Route 66 sign after the scenery has loaded.
