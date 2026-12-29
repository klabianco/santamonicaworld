# Soft shade under the animals

What is on the ground beneath each animal, all over the zoo. The code is `makeShades` in life.js. The hoofed herds of Urban Jungle have their own version (`yardContacts` in visuals.js).

## Evidence
No zoo source is needed or used for this: outdoors, a body close to the ground blocks light from the sky and darkens the ground below it. The look is an approximation made by eye, not measured from a photo.

## Changelog

### 2026-12-29: shade under every animal
- Before: animals cast no shadow (the sun's shadow map is only redrawn when the view moves), so most of them seemed to float.
- Change:
  - One mesh draws up to 64 soft patches, for animals within 50 m of the visitor. Each patch lies on the terrain, and takes its size and direction from the animal's body.
  - It is darkest when the belly is near the ground, and fades as the animal climbs, leaps or flies.
  - The shade made a fault easy to see: sitting baboons and geladas hovered 9-11 cm above the ground. Their hips now come down until the rump rests on it, and they lean with the hill. See `hamadryas-baboon.md`.
- Check: 60 fps before and after at Polar Bear Plunge, the wombat yard, the Madagascar forest and the baboon yard. It takes about 0.02 ms a frame and one draw call. No page errors.
- Estimates: the darkness, size and softness.
- Limits: it lies only on the terrain, so there is none on rocks, logs, branches or platforms. It doesn't follow the sun and doesn't show legs.
