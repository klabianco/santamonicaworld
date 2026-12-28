/* Holey Moley Golf Club, 1315 3rd Street Promenade: the floor plan (from a walk-through on Dec 26, 2026).
   x: meters in from the shopfront (0 to 44.6, toward the alley). y: meters from the north side wall (0 to 15.6, toward Santa Monica Blvd). h: up from that floor.
   Order of rooms, what's next to what, and what's in them are from the walk; sizes are fitted to the real building's outline (45 x 16 m) and are a GUESS to about a meter.
   Level 0: the street entrance and the escalators. Level 1: the bar, the balcony and the first course (holes 1 to 9). The second course is up another floor (not built yet). */
export const W = 15.6, D = 44.6, UP = 5.8, CEIL = [5.5, 4.5];
export const WELL = [6.2, 15.4, .7, 4.3];                      // the open well over the escalators, in the upstairs floor
export const ESC = { x0: 6.2, x1: 15.6, up: [1.2, 2.4], down: [2.6, 3.8], flat: .09 };   // two lanes, both climbing inland; facing in, you ride up on the left, beside the big letters
export const levels = y => [{ y, ceil: CEIL[0], holes: [], has: (x, Y) => x < 16.2 && Y < 6.4 }, { y: y + UP, ceil: CEIL[1], holes: [WELL] }];
export const ramps = y => [{ x0: ESC.x0, x1: ESC.x1, y0: ESC.up[0], y1: ESC.up[1], ha: y, hb: y + UP, axis: 'x', move: .65, flat: ESC.flat }, { x0: ESC.x0, x1: ESC.x1, y0: ESC.down[0], y1: ESC.down[1], ha: y, hb: y + UP, axis: 'x', move: -.65, flat: ESC.flat }];
export const DOOR = 3.1;                                       // the street door's middle
// Where each set stands, [x0, x1, y0, y1]. A set keeps inside its box; what's left between them is the walkway.
export const BOX = {
  entry:    [0, 16.2, 0, 6.4],        // level 0, and up through the well to the skylight
  patio:    [.25, 5.6, .25, 15.35],   // level 1, the balcony over the Promenade: glass doors in the wall at x = 5.7, open at y 7.2 to 9.2
  booths:   [6, 15.4, 4.5, 7],        // the teal booths along the well's rail
  bar:      [6, 16, 11, 15.6],        // the bar along the south wall
  lobby:    [16, 24, 10, 15.6],       // the car, the HOLEY MOLEY marquee and the Pro Shop
  hole1:    [16.6, 23, .1, 4.9],      // Ferris Wheeler's Day Off (planters and picket fence at x 16.6 to 17.4, facing the escalators)
  hole2:    [23.1, 27.6, .1, 4.9],    // Art Tee Par Tee
  hole3:    [28.2, 36.4, .1, 3.7],    // Tee Fighter, its mural on the north wall
  hole4:    [37.4, 44.5, .1, 5.2],    // Bear Necessi-Tees, the back north corner
  hole5:    [37.4, 44.5, 5.3, 8.5],   // Scaring Is Caring: a dark hallway, way in at x 37.4, y 5.4 to 6.6
  hole6:    [37.4, 44.5, 8.6, 12.2],  // Par For The Corpse, gate at x 37.4, y 9.6 to 10.9
  hole7:    [36.2, 44.5, 12.3, 15.6], // Birdie Hunter: tee at the x 36.8 end, the puppet theatre at the far end, mural on the south wall
  hole8:    [30.4, 35.4, 8.9, 13.4],  // Mini Mini Golf
  hole9:    [24.4, 30.2, 8.9, 13.4],  // The Loop Hole
  hall:     [24, 36.2, 13.4, 15.6] }; // the passage along the south wall: GOLF CLUB mural, photo collage, restrooms, stairs up to the second course
