/* Racket games, everything you see move: the racket and paddle, the swings, the ball with its shadow, trail, ring and puff, and the sounds.
   three.js is passed in, never imported. Used by tennis at Reed Park and pickleball at PicklePop.

   How the swings work. A swing is a short list of key poses, each saying where things are on the court, not which way joints bend:
   where the hips are, which way the chest faces, where the racket hand is, which way the racket points, where each foot stands.
   In between, everything glides along a smooth curve; then simple two-bone maths bends the arms and legs to fit. So the racket really
   is where the ball is at contact, and the feet stay on the ground while the body turns.
   Directions here are [f, r, h] in meters from the ground under the player: f forward (to the net), r to the player's own right, h up.
   Everyone is right-handed.

   Each frame:  p = look.poseSwing(m, {...}); humanSync(m); look.placeRacket(rk, m, p);
   (placeRacket comes AFTER humanSync: it closes the real person's fingers on the grip and turns the head to the ball.)
   When the person stops playing: look.relax(m), once. */

export const HIT_T = { forehand: .16, backhand: .16, volley: .16, lob: .16, drop: .16, serve: .22, smash: .22 };
// where the ball is at contact if you don't say: f in front of the feet, r to the side, h up
export const HIT_AT = { forehand: [.36, .75, .9], backhand: [.36, -.75, .9], volley: [.46, .66, 1.15], lob: [.34, .72, .75], drop: [.4, .7, .85], serve: [.35, .25, 2.6], serveUnder: [.35, .3, .8], smash: [.34, .16, 2.45] };
export const SWING_LEN = { forehand: .85, backhand: .85, volley: .6, lob: .9, drop: .75, serve: 1, smash: .95, toss: .6 };
const SWEET = { tennis: .443, pickle: .235 };   // from the middle of the hand to the middle of the strings / paddle face

/* ---------- key poses ----------
   hip [f, r, how far they sink], turn (chest to the right +), bend (forward +), tilt (to the right +),
   g grip, T the way the racket points, N the way the palm side of its face looks, on (1: left hand on the racket, 0: free), at (how far up it holds),
   lh free left hand, ep / lp which way each elbow points, lf / rf feet [f, r, lift, toes turned out to the right, heel up], look [turn, up] of the eyes */
const FIELDS = [['hip', 3], ['turn', 1], ['bend', 1], ['tilt', 1], ['g', 3], ['T', 3], ['N', 3], ['on', 1], ['at', 1], ['lh', 3], ['ep', 3], ['lp', 3], ['lf', 5], ['rf', 5], ['look', 2]];
const I = {}; let LEN = 0; for (const [k, n] of FIELDS){ I[k] = LEN; LEN += n; }
const READY = { hip: [0, 0, .1], turn: 0, bend: .2, tilt: 0, g: [.4, .1, 1.0], T: [.7, -.3, .62], N: [-.2, -.95, 0], on: 1, at: .24, lh: [.4, -.12, 1.15], ep: [-.4, .7, -.8], lp: [-.4, -.7, -.8],
  lf: [0, -.27, 0, -.25, 0], rf: [0, .27, 0, .25, 0], look: [0, 0] };
function keys(list, base = READY){ const out = []; let p = base; for (const [t, q] of list){ p = { ...p, ...q }; const a = new Float32Array(LEN); for (const [k, n] of FIELDS) for (let i = 0; i < n; i++) a[I[k] + i] = n === 1 ? p[k] : p[k][i]; out.push({ t, a }); } return out; }
const back2 = (o = {}) => ({ ...READY, ...o });
const TROPHY = { hip: [.1, -.02, .13], turn: 1.2, bend: -.12, tilt: -.1, g: [-.26, .3, 1.68], T: [.12, .12, .98], N: [.6, -.8, 0], on: 0, at: .24, lh: [.3, -.02, 1.98], ep: [-.7, .5, -.35], lp: [.2, -.8, -.3],
  lf: [.26, -.06, 0, .7, 0], rf: [-.2, .16, 0, 1.35, .25], look: [0, .75] };
const SERVE_HIT = [
  [.10, { hip: [.16, -.02, .08], turn: .85, bend: -.06, tilt: -.18, g: [-.2, .2, 1.72], T: [-.35, .18, -.92], N: [-.3, .95, .2], lh: [.36, -.4, 1.5], ep: [.1, .6, .75], lp: [.3, -.8, -.5], rf: [-.18, .16, .02, 1.2, .5], look: [0, .75] }],
  [.165, { hip: [.2, -.03, .0], turn: .4, bend: .02, tilt: -.28, g: [.08, .24, 1.96], T: [-.72, .5, .25], N: [.3, .85, -.1], lh: [.48, -.32, 1.25], ep: [.4, .6, .3], look: [0, .7] }],
  [.22, { hip: [.22, -.04, -.06], turn: .05, bend: .08, tilt: -.3, g: [.29, .16, 2.06], T: [.1, -.04, .99], N: [1, 0, -.1], lh: [.5, -.24, 1.16], ep: [.4, .6, .0], lf: [.28, -.06, .04, .4, .6], rf: [-.12, .16, .08, .8, .7], look: [0, .55] }],
  [.29, { hip: [.26, -.04, .02], turn: -.35, bend: .3, tilt: -.14, g: [.66, .08, 1.5], T: [.72, -.12, -.6], N: [-.5, -.45, -.65], lh: [.42, -.46, 1.08], ep: [.0, .8, .2], lf: [.36, -.08, 0, .2, .1], rf: [-.12, .2, .1, .4, .6], look: [0, .1] }],
  [.40, { hip: [.28, -.04, .1], turn: -.75, bend: .42, tilt: .05, g: [.4, -.36, .84], T: [-.3, -.65, -.6], N: [-.75, .5, -.1], lh: [-.02, -.34, 1.08], ep: [.5, .5, -.2], lp: [-.8, -.6, 0], lf: [.36, -.08, 0, .1, 0], rf: [-.05, .24, .12, .3, .5], look: [0, 0] }],
  [.56, { hip: [.2, 0, .12], turn: -.55, bend: .36, g: [.36, -.34, .82], T: [-.2, -.75, -.5], rf: [.12, .28, 0, .3, 0] }]];
const STAND = { ...READY, hip: [0, 0, .015], bend: .0, lf: [0, -.13, 0, -.15, 0], rf: [0, .13, 0, .15, 0] };
const K = {
  forehand: keys([[0, {}],
    [.032, { turn: .6, g: [.2, .44, 1.14], T: [.2, .12, .97], N: [.8, -.5, 0], on: 0, lh: [.44, .06, 1.2], ep: [-.5, .7, -.5], lp: [0, -.6, -.8] }],
    [.065, { hip: [-.08, .06, .13], turn: 1.2, bend: .08, tilt: .03, g: [-.3, .5, 1.2], T: [-.5, .2, .84], N: [.55, .75, .2], on: 0, lh: [.38, .36, 1.22], ep: [-.7, .5, -.2], lp: [.3, -.5, -.8], lf: [.2, -.2, 0, .5, 0], rf: [-.14, .32, 0, 1.05, 0] }],
    [.115, { hip: [-.03, .05, .17], turn: .85, bend: .08, g: [-.2, .56, .84], T: [-.88, .3, -.28], N: [.3, .92, -.15], lh: [.36, .1, 1.18], ep: [-.7, .4, -.4] }],
    [.16, { hip: [.05, .02, .12], turn: .2, bend: .1, g: [.4, .31, .95], T: [-.1, .98, -.12], N: [1, .1, -.08], lh: [.26, -.26, 1.18], ep: [-.5, .4, -.8], lp: [-.5, -.7, -.5], rf: [-.12, .32, 0, .7, .3], look: [.45, -.25] }],
    [.225, { hip: [.08, .0, .08], turn: -.35, bend: .1, g: [.6, .02, 1.26], T: [.68, .4, .6], N: [.5, -.85, -.1], lh: [.18, -.4, 1.24], ep: [.1, .7, -.6], rf: [-.08, .31, .01, .4, .55], look: [.15, 0] }],
    [.34, { hip: [.08, -.02, .07], turn: -.95, bend: .08, tilt: -.04, g: [.32, -.32, 1.5], T: [-.42, -.72, .3], N: [-.8, .5, .2], lh: [.02, -.52, 1.28], ep: [.8, .3, -.1], lp: [-.5, -.5, -.7], rf: [-.03, .3, .01, .2, .6], look: [0, 0] }],
    [.5, { turn: -.9, g: [.3, -.32, 1.46], T: [-.5, -.72, .2] }],
    [.85, READY]]),
  backhand: keys([[0, {}],
    [.032, { turn: -.6, g: [.24, -.24, 1.12], T: [.05, -.3, .95], N: [-.95, 0, .05], at: .16, ep: [.1, .5, -.9], lp: [-.6, -.6, -.6] }],
    [.065, { hip: [-.08, -.06, .13], turn: -1.2, bend: .1, g: [-.12, -.42, 1.06], T: [-.62, -.25, .74], N: [-.3, .93, .1], at: .1, ep: [.6, .3, -.8], lp: [-.8, -.4, -.4], lf: [-.14, -.32, 0, -1.0, 0], rf: [.24, .12, 0, -.45, 0] }],
    [.115, { hip: [-.02, -.05, .17], turn: -1.0, g: [-.12, -.46, .82], T: [-.9, -.3, -.25], N: [-.3, .93, 0] }],
    [.16, { hip: [.06, -.02, .12], turn: -.5, bend: .12, g: [.37, -.31, .95], T: [-.02, -.98, -.12], N: [-1, 0, .06], lf: [-.12, -.32, 0, -.7, .3], look: [-.45, -.25] }],
    [.225, { hip: [.08, 0, .08], turn: .05, bend: .08, g: [.56, .04, 1.24], T: [.74, -.35, .58], N: [-.4, -.9, 0], lp: [-.2, -.8, -.4], lf: [-.08, -.31, .01, -.4, .55], look: [-.15, 0] }],
    [.34, { hip: [.08, .02, .07], turn: .72, bend: .06, g: [.24, .38, 1.44], T: [-.46, .7, .42], N: [.8, .55, .1], at: .09, ep: [-.4, .8, -.5], lp: [.8, -.3, 0], lf: [-.03, -.3, .01, -.2, .6], look: [0, 0] }],
    [.5, { turn: .68, g: [.24, .37, 1.42] }],
    [.85, READY]]),
  volley: keys([[0, {}],
    [.075, { hip: [.0, .03, .16], turn: .6, bend: .16, g: [.22, .36, 1.05], T: [-.12, .55, .82], N: [.95, .2, .1], on: 0, lh: [.42, .02, 1.2], lf: [.2, -.12, .05, .2, 0], rf: [-.08, .3, 0, .6, 0] }],
    [.16, { hip: [.12, .04, .17], turn: .3, bend: .18, g: [.46, .31, .93], T: [0, .8, .5], N: [1, 0, .12], lh: [.34, -.24, 1.15], lf: [.4, -.04, 0, .15, 0], rf: [-.1, .3, 0, .6, .4], look: [.35, -.1] }],
    [.24, { hip: [.15, .03, .16], turn: .15, g: [.6, .22, .94], T: [.2, .75, .55], N: [.95, -.2, .2], look: [.2, 0] }],
    [.6, READY]]),
  volleyB: keys([[0, {}],
    [.075, { hip: [.0, -.03, .16], turn: -.75, bend: .16, g: [.2, -.26, 1.05], T: [-.12, -.55, .82], N: [-.95, .2, -.1], on: 1, at: .25, ep: [.4, .5, -.7], lf: [-.08, -.3, 0, -.6, 0], rf: [.2, .12, .05, -.2, 0] }],
    [.16, { hip: [.12, -.04, .17], turn: -.45, bend: .18, g: [.46, -.31, .93], T: [0, -.8, .5], N: [-1, 0, -.12], on: 0, lh: [-.08, -.5, 1.1], ep: [.2, .7, -.6], lp: [-.7, -.4, -.5], lf: [-.1, -.3, 0, -.6, .4], rf: [.4, .04, 0, -.15, 0], look: [-.35, -.1] }],
    [.24, { hip: [.15, -.03, .16], turn: -.25, g: [.6, -.2, .95], T: [.2, -.72, .58], N: [-.95, -.2, -.2], lh: [-.12, -.52, 1.1], look: [-.2, 0] }],
    [.6, READY]]),
  lob: keys([[0, {}],
    [.032, { turn: .6, g: [.2, .44, 1.14], T: [.2, .12, .97], N: [.8, -.5, 0], on: 0, lh: [.44, .06, 1.2], ep: [-.5, .7, -.5], lp: [0, -.6, -.8] }],
    [.065, { hip: [-.08, .06, .17], turn: 1.1, bend: .12, g: [-.24, .5, .95], T: [-.75, .25, .5], N: [.45, .85, .2], on: 0, lh: [.4, .32, 1.15], ep: [-.7, .5, -.2], lp: [.3, -.5, -.8], lf: [.22, -.18, 0, .5, 0], rf: [-.14, .32, 0, 1.0, 0] }],
    [.115, { hip: [0, .05, .24], turn: .8, bend: .14, g: [-.08, .5, .72], T: [-.75, .45, -.5], N: [.45, .8, .2], lh: [.38, .08, 1.12] }],
    [.16, { hip: [.08, .03, .2], turn: .3, bend: .14, g: [.38, .29, .83], T: [-.05, .97, -.2], N: [.8, .1, .58], lh: [.3, -.24, 1.2], ep: [-.5, .4, -.8], lp: [-.5, -.7, -.5], look: [.45, -.3] }],
    [.25, { hip: [.1, 0, .06], turn: -.1, bend: 0, g: [.56, .16, 1.5], T: [.4, .3, .85], N: [.3, -.85, .3], lh: [.16, -.4, 1.2], ep: [.2, .7, -.6], rf: [-.08, .31, .01, .5, .5], look: [.1, .45] }],
    [.38, { hip: [.08, 0, .02], turn: -.35, bend: -.06, g: [.38, .1, 1.86], T: [-.35, -.35, .86], N: [-.45, .85, .1], ep: [.5, .7, 0], look: [0, .6] }],
    [.55, { g: [.38, .1, 1.82] }],
    [.9, READY]]),
  lobB: keys([[0, {}],
    [.032, { turn: -.6, g: [.24, -.24, 1.12], T: [.05, -.3, .95], N: [-.95, 0, .05], at: .16, ep: [.1, .5, -.9], lp: [-.6, -.6, -.6] }],
    [.065, { hip: [-.08, -.06, .17], turn: -1.15, bend: .12, g: [-.12, -.42, .92], T: [-.8, -.25, .45], N: [-.3, .93, .1], at: .1, ep: [.6, .3, -.8], lp: [-.8, -.4, -.4], lf: [-.14, -.32, 0, -1.0, 0], rf: [.24, .12, 0, -.45, 0] }],
    [.115, { hip: [0, -.05, .24], turn: -.95, bend: .14, g: [-.04, -.44, .74], T: [-.78, -.42, -.46], N: [-.4, .85, -.2] }],
    [.16, { hip: [.08, -.03, .2], turn: -.55, g: [.38, -.29, .83], T: [-.05, -.97, -.2], N: [-.8, .1, -.58], look: [-.45, -.3] }],
    [.25, { hip: [.1, 0, .06], turn: -.05, bend: 0, g: [.52, -.02, 1.46], T: [.45, -.25, .85], N: [-.4, -.9, 0], lp: [-.2, -.8, -.4], lf: [-.08, -.31, .01, -.4, .5], look: [-.1, .45] }],
    [.38, { hip: [.08, 0, .02], turn: .4, bend: -.05, g: [.34, .18, 1.72], T: [-.3, .35, .88], N: [.75, .55, .1], at: .09, ep: [.1, .9, -.3], lp: [.6, -.7, 0], look: [0, .6] }],
    [.55, { g: [.34, .18, 1.68] }],
    [.9, READY]]),
  drop: keys([[0, {}],
    [.032, { turn: .6, g: [.2, .44, 1.14], T: [.2, .12, .97], N: [.8, -.5, 0], on: 0, lh: [.44, .06, 1.2], ep: [-.5, .7, -.5], lp: [0, -.6, -.8] }],
    [.07, { hip: [-.04, .05, .14], turn: .95, bend: .12, g: [-.06, .46, 1.24], T: [-.35, .35, .86], N: [.7, .65, .1], on: 0, lh: [.4, .22, 1.2], ep: [-.6, .6, -.3], lp: [.2, -.6, -.7], lf: [.24, -.15, 0, .35, 0], rf: [-.12, .32, 0, .9, 0] }],
    [.16, { hip: [.08, .04, .17], turn: .4, bend: .18, g: [.42, .27, .92], T: [-.05, .97, .15], N: [.82, .0, .55], lh: [.32, -.22, 1.15], ep: [-.4, .5, -.8], look: [.45, -.25] }],
    [.26, { hip: [.13, .02, .19], turn: .2, bend: .24, g: [.6, .16, .84], T: [.35, .88, .3], N: [.6, -.35, .7], look: [.25, -.15] }],
    [.42, { g: [.62, .12, .9], T: [.45, .75, .45], look: [0, 0] }],
    [.75, READY]]),
  dropB: keys([[0, {}],
    [.032, { turn: -.6, g: [.24, -.24, 1.12], T: [.05, -.3, .95], N: [-.95, 0, .05], at: .16, ep: [.1, .5, -.9], lp: [-.6, -.6, -.6] }],
    [.07, { hip: [-.04, -.05, .14], turn: -1.1, bend: .12, g: [-.02, -.34, 1.22], T: [-.4, -.35, .84], N: [-.6, .75, 0], at: .25, ep: [.6, .4, -.6], lp: [-.8, -.4, -.3], lf: [-.12, -.32, 0, -.9, 0], rf: [.26, .1, 0, -.35, 0] }],
    [.16, { hip: [.08, -.04, .17], turn: -.65, bend: .18, g: [.42, -.27, .92], T: [-.05, -.97, .15], N: [-.82, 0, -.55], on: 0, lh: [-.16, -.52, 1.1], ep: [.2, .7, -.6], lp: [-.7, -.4, -.5], look: [-.45, -.25] }],
    [.26, { hip: [.13, -.02, .19], turn: -.4, bend: .24, g: [.62, -.12, .86], T: [.35, -.85, .35], N: [-.6, -.35, -.7], lh: [-.24, -.48, 1.12], look: [-.25, -.15] }],
    [.42, { g: [.62, -.08, .92], T: [.45, -.72, .5], look: [0, 0] }],
    [.75, READY]]),
  // (the ball leaves the left hand as this begins, .35 m in front and .25 to the right: the hand follows it up)
  toss: keys([[0, { hip: [-.02, 0, .08], turn: .85, bend: .1, g: [.02, .46, .9], T: [.55, .2, -.75], N: [-.3, -.9, -.3], on: 0, lh: [.38, .16, 1.06], ep: [-.5, .7, -.6], lp: [-.2, -.6, -.8], lf: [.26, -.06, 0, .7, 0], rf: [-.2, .16, 0, 1.35, 0], look: [0, .1] }],
    [.13, { hip: [.02, 0, .08], turn: .95, bend: .04, g: [-.14, .5, .86], T: [-.3, .3, -.88], N: [0, -.85, -.35], lh: [.46, .06, 1.5], lp: [.3, -.7, -.6], look: [0, .4] }],
    [.27, { hip: [.06, -.01, .08], turn: 1.1, bend: -.04, g: [-.32, .5, 1.18], T: [-.75, .35, -.1], N: [.1, -.5, -.85], lh: [.38, .02, 1.88], ep: [-.7, .5, -.2], lp: [.2, -.8, -.4], look: [0, .65] }],
    [.46, TROPHY], [1.3, { ...TROPHY, hip: [.12, -.02, .17] }]]),
  // pickleball serves underhand, below the waist
  serveUnder: keys([[0, { hip: [-.04, .03, .12], turn: .75, bend: .16, g: [-.3, .42, .82], T: [-.75, .2, -.6], N: [.55, .5, -.5], on: 0, lh: [.42, .1, 1.0], ep: [-.7, .5, -.4], lf: [.24, -.14, 0, .3, 0], rf: [-.16, .24, 0, .8, 0] }],
    [.22, { hip: [.06, .02, .13], turn: .2, bend: .2, g: [.33, .26, .84], T: [.05, .62, -.78], N: [1, .1, .1], lh: [.24, -.3, 1.0], lp: [-.5, -.7, -.5], look: [0, -.2] }],
    [.36, { hip: [.12, 0, .07], turn: -.1, bend: .1, g: [.6, .08, 1.2], T: [.75, .15, .6], N: [-.1, -.95, .1], rf: [-.1, .24, 0, .6, .4], look: [0, 0] }],
    [.5, { g: [.58, .06, 1.22] }], [.9, READY]]),
  serve: keys([[0, TROPHY], ...SERVE_HIT, [1, READY]]),
  smash: keys([[0, {}], [.055, { ...TROPHY, hip: [0, .02, .1], bend: -.05, tilt: -.05, lh: [.34, .02, 1.86] }], ...SERVE_HIT, [.95, READY]]),
  // turned and waiting for the ball, racket already back
  prepF: keys([[0, { hip: [-.05, .05, .13], turn: 1.05, bend: .1, g: [-.18, .46, 1.22], T: [-.35, .2, .9], N: [.65, .7, .1], on: 0, lh: [.4, .33, 1.24], ep: [-.7, .5, -.2], lp: [.3, -.5, -.8], lf: [.18, -.2, 0, .45, 0], rf: [-.12, .32, 0, .95, 0] }]]),
  prepB: keys([[0, { hip: [-.05, -.05, .13], turn: -1.05, bend: .1, g: [-.04, -.38, 1.1], T: [-.5, -.25, .82], N: [-.35, .9, .1], at: .1, ep: [.6, .3, -.8], lp: [-.8, -.4, -.4], lf: [-.12, -.32, 0, -.9, 0], rf: [.2, .16, 0, -.4, 0] }]]),
  ready: keys([[0, {}]]),
  cheer: keys([[0, { ...STAND, bend: -.08, turn: 0, g: [.12, .42, 1.98], T: [.1, .25, .96], N: [.9, -.3, 0], on: 0, lh: [.14, -.42, 1.98], ep: [.1, 1, .0], lp: [.1, -1, .0], look: [0, .3] }]]),
  sad: keys([[0, { ...STAND, bend: .3, g: [.18, .27, .72], T: [.3, .1, -.95], N: [-.1, -1, 0], on: 0, lh: [.18, -.26, .72], ep: [-1, .3, 0], lp: [-1, -.3, 0], look: [0, -.55] }]]),
};
const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
const lim = (x, a, b) => x < a ? a : x > b ? b : x;
// a smooth curve through the key poses (the speed carries on through each one, so the racket whips through the ball instead of stopping at it)
function sample(ks, t, out){
  const n = ks.length; if (n === 1 || t <= ks[0].t){ out.set(ks[0].a); return; } if (t >= ks[n - 1].t){ out.set(ks[n - 1].a); return; }
  let i = 0; while (t >= ks[i + 1].t) i++;
  const A = ks[i], B = ks[i + 1], P = ks[i - 1], Q = ks[i + 2], d = B.t - A.t, x = (t - A.t)/d, x2 = x*x, x3 = x2*x, h0 = 2*x3 - 3*x2 + 1, h1 = x3 - 2*x2 + x, h2 = 3*x2 - 2*x3, h3 = x3 - x2;
  for (let j = 0; j < LEN; j++){ const a = A.a[j], b = B.a[j], s = (b - a)/d;
    let ma = 0, mb = 0;
    if (P){ const s0 = (a - P.a[j])/(A.t - P.t); ma = s0*s <= 0 ? 0 : (s0*d + s*(A.t - P.t))/(d + A.t - P.t); const c = 3*Math.min(Math.abs(s0), Math.abs(s)); ma = lim(ma, -c, c); }
    if (Q){ const s1 = (Q.a[j] - b)/(Q.t - B.t); mb = s1*s <= 0 ? 0 : (s1*d + s*(Q.t - B.t))/(d + Q.t - B.t); const c = 3*Math.min(Math.abs(s1), Math.abs(s)); mb = lim(mb, -c, c); }
    out[j] = h0*a + h1*d*ma + h2*b + h3*d*mb; }
}

export function makeLook({ THREE, U = 1/40, canvasTex, std }){
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clock = () => performance.now()/1000;
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

  /* ---------- the racket and the paddle ----------
     Both: the middle of the hand is at the origin, +y runs up to the head, the face looks along z. One mesh for the solid parts, one for the strings. */
  // gather simple shapes into one mesh, each with its own color
  function merge(parts){ let n = 0, ni = 0; for (const [g] of parts){ n += g.attributes.position.count; ni += g.index.count; }
    const p = new Float32Array(n*3), nm = new Float32Array(n*3), c = new Float32Array(n*3), ix = new Uint16Array(ni), col = new THREE.Color(); let o = 0, k = 0;
    for (const [g, color] of parts){ const A = g.attributes, m = A.position.count; p.set(A.position.array, o*3); nm.set(A.normal.array, o*3); for (let i = 0; i < m; i++){ col.set(typeof color === 'function' ? color(A.position.getX(i), A.position.getY(i), A.position.getZ(i)) : color); c.set([col.r, col.g, col.b], (o + i)*3); }
      for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.getX(i) + o; o += m; g.dispose(); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nm, 3)); G.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.setIndex(new THREE.BufferAttribute(ix, 1)); return G; }
  // a tube along points; w: half as wide across the face, d: half as deep
  function tube(pts, w, d, closed, sides = 8){ const n = pts.length, p = [], ix = [], a = V(), b = V();
    for (let i = 0; i < n; i++){ const [x, y] = pts[i], [x0, y0] = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], [x1, y1] = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; a.set(x1 - x0, y1 - y0, 0).normalize(); b.set(a.y, -a.x, 0);
      for (let k = 0; k < sides; k++){ const q = k/sides*Math.PI*2; p.push(x + b.x*Math.cos(q)*w, y + b.y*Math.cos(q)*w, Math.sin(q)*d); } }
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < sides; k++){ const j = (i + 1) % n, l = (k + 1) % sides; ix.push(i*sides + k, i*sides + l, j*sides + k, j*sides + k, i*sides + l, j*sides + l); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  const HEAD = { y: .443, a: .124, b: .164 };   // (a 98 sq in head: 25 x 33 cm to the middle of the frame; the whole racket is 68.5 cm)
  const egg = q => { const s = Math.sin(q), c = Math.cos(q); return [c*HEAD.a*(1 - .05*s*(s < 0 ? -1.6 : 1)*(s < 0 ? 1 : .6)), HEAD.y + s*HEAD.b]; };   // (a little narrower toward the throat)
  let paint, stringMat; const made = new Map();
  function racket(sport = 'tennis', color = 0xe0402f){
    const key = sport + color; let G = made.get(key);
    if (!paint){ paint = std(0xffffff, .34, .1); paint.vertexColors = true; }
    if (!G){ const c = new THREE.Color(color), hsl = {}; c.getHSL(hsl); const dark = new THREE.Color().setHSL(hsl.h, hsl.s*.9, hsl.l*.35), white = new THREE.Color(0xf6f6f2), grip = new THREE.Color(0x20242a), wrap = new THREE.Color(0x3a4048), parts = [];
      const handle = (y0, y1, r) => { const g = new THREE.CylinderGeometry(r*.96, r, y1 - y0, 8, 14); g.rotateY(Math.PI/8); g.scale(1.06, 1, .9); g.translate(0, (y0 + y1)/2, 0); parts.push([g, (x, y, z) => ((y*42 + Math.atan2(z, x)/6.283) % 1 + 1) % 1 < .16 ? wrap : grip]);
        const cap = new THREE.CylinderGeometry(r*1.02, r*1.2, .02, 8); cap.rotateY(Math.PI/8); cap.scale(1.06, 1, .9); cap.translate(0, y0 + .008, 0); parts.push([cap, white]); };
      if (sport === 'pickle'){ handle(-.065, .075, .016);   // a paddle: 40 x 19.5 cm, a round-cornered face with an edge guard
        const w = .0975, y0 = .07, y1 = .335, r = .05, S = new THREE.Shape(); S.moveTo(-.02, y0 - .015); S.lineTo(.02, y0 - .015); S.quadraticCurveTo(w*.9, y0, w, y0 + .06); S.lineTo(w, y1 - r); S.quadraticCurveTo(w, y1, w - r, y1); S.lineTo(-w + r, y1); S.quadraticCurveTo(-w, y1, -w, y1 - r); S.lineTo(-w, y0 + .06); S.quadraticCurveTo(-w*.9, y0, -.02, y0 - .015);
        const pts = S.getPoints(8).map(v => [v.x, v.y]); pts.pop(); parts.push([tube(pts, .004, .0085, true, 6), dark]);
        for (const s of [-1, 1]){ const f = new THREE.ShapeGeometry(S, 8); if (s < 0){ const a = f.index.array; for (let i = 0; i < a.length; i += 3){ const q = a[i]; a[i] = a[i + 1]; a[i + 1] = q; } f.computeVertexNormals(); } f.translate(0, 0, s*.0065); parts.push([f, c]);
          const ring = new THREE.RingGeometry(.038, .046, 28); if (s < 0) ring.rotateY(Math.PI); ring.translate(0, SWEET.pickle, s*.0072); parts.push([ring, white]); }
        G = { solid: merge(parts) };
      } else { handle(-.075, .115, .0165);
        const oval = []; for (let i = 0; i < 56; i++) oval.push(egg(i/56*Math.PI*2)); parts.push([tube(oval, .0058, .0108, true), (x, y) => y > HEAD.y + .088 ? dark : y < HEAD.y - .136 ? white : Math.abs(y - HEAD.y - .02) < .03 ? white : c]);
        for (const s of [-1, 1]){ const [ex, ey] = egg(-Math.PI/2 + s*.62), arm = []; for (let i = 0; i <= 12; i++){ const t = i/12, u = 1 - t; arm.push([s*.0075*u*u*u + s*.012*3*u*u*t + 3*u*t*t*(ex - s*.012) + t*t*t*ex, .108*u*u*u + 3*u*u*t*.165 + 3*u*t*t*(ey - .045) + t*t*t*ey]); } parts.push([tube(arm, .0068, .0105, false), (x, y) => y > .15 && y < .19 ? white : c]); }   // (the open throat)
        const band = new THREE.CylinderGeometry(.0172, .0172, .014, 8); band.rotateY(Math.PI/8); band.translate(0, .112, 0); parts.push([band, dark]);
        const face = new THREE.PlaneGeometry(HEAD.a*2, HEAD.b*2); face.translate(0, HEAD.y, 0); G = { solid: merge(parts), face }; }
      made.set(key, G); }
    const g = new THREE.Group(), m = new THREE.Mesh(G.solid, paint); m.castShadow = true; m.userData.noBatch = true; g.add(m); g.userData.noBatch = true; g.userData.sport = sport;
    if (G.face){ if (!stringMat) stringMat = new THREE.MeshStandardMaterial({ map: stringTex(), transparent: true, side: THREE.DoubleSide, roughness: .5, depthWrite: false });
      const s = new THREE.Mesh(G.face, stringMat); s.userData.noBatch = true; g.add(s); }
    return g; }
  function stringTex(){ return canvasTex(256, 340, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.beginPath(); for (let i = 0; i <= 60; i++){ const [a, b] = egg(i/60*Math.PI*2); x.lineTo(w/2 + a/HEAD.a*w/2, h/2 - (b - HEAD.y)/HEAD.b*h/2); } x.clip();
      x.fillStyle = 'rgba(245,245,235,.10)'; x.fillRect(0, 0, w, h);   // (from far away the thin strings still read as a face)
      x.strokeStyle = 'rgba(250,250,240,.95)'; x.lineWidth = 2.3; const gap = q => Math.sign(q)*Math.pow(Math.abs(q), 1.12);   // 16 mains, 19 crosses, closer together in the middle
      for (let i = 0; i < 16; i++){ const p = w/2 + gap((i - 7.5)/8.3)*w/2; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke(); }
      for (let i = 0; i < 19; i++){ const p = h/2 + gap((i - 9)/10)*h/2; x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); } x.restore(); }, false); }

  /* ---------- the person ---------- */
  /* sizes of the two bodies, in the person's own frame (x up, -y forward, z right; the origin 1.2 m above the ground). The realistic body was
     measured in the game Dec 28 2026; the simple figure is the numbers in buildSwimmer. */
  const BODY = { real: { sh: [.229, .015, .21], ua: .285, fa: .2714, hp: [-.304, 0, .088], th: .399, ca: .3965, an: .101, pad: .078 }, plain: { sh: [.4, .02, .2], ua: .31, fa: .36, hp: [-.3, -.01, .09], th: .44, ca: .43, an: .05, pad: 0 } };
  const HIP = -.304, GROUND = -1.2, states = new WeakMap();
  const v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4();
  const cur = new Float32Array(LEN), alt = new Float32Array(LEN);
  const F = (a, i, o) => o.set(a[i + 2], -a[i], a[i + 1]);   // [f, r, h] -> a direction in the person's frame
  function stateOf(m){ let s = states.get(m); if (!s){ s = { kind: '', t: 0, side: 0, from: new Float32Array(LEN), last: new Float32Array(LEN), mix: 0, at: 0, has: false, grip: V(), T: V(), N: V(), hd: V(), look: new Float32Array(2), wr: V(), pn: V(), lwr: V(), lgrip: V(), lhd: V(), lN: V(), on: 0, sport: 'tennis', want: null, short: 0, m }; states.set(m, s); } return s; }
  // which way the hand itself points when it holds the racket (the handle lies slantwise across the palm)
  const handDir = (T, N, right, o) => { o.crossVectors(right ? N : T, right ? T : N).multiplyScalar(.82).addScaledVector(T, .57); return o.normalize(); };
  function wristLimit(d, fore){ const a = Math.acos(lim(d.dot(fore), -1, 1)), A = 1.05; if (a > A) d.lerp(fore, lim((a - A)/a, 0, .9)).normalize(); }
  // which way the palm faces, when the hand points along d and the thumb is toward the racket's head
  const pv = V(); function palm(T, d, right, o){ pv.copy(T).addScaledVector(d, -T.dot(d)).normalize(); return right ? o.crossVectors(pv, d) : o.crossVectors(d, pv); }
  // two bones from a to b (lengths l1, l2), the middle joint pushed toward `pole`: gives the directions of both bones
  function twoBone(a, b, l1, l2, pole, d1, d2, n){ d2.subVectors(b, a); let L = d2.length(); if (L < 1e-5){ d2.set(-1, 0, 0); L = 1e-5; } else d2.multiplyScalar(1/L); const D = lim(L, Math.abs(l1 - l2) + .02, (l1 + l2)*.999), c = lim((l1*l1 + D*D - l2*l2)/(2*l1*D), -1, 1), s = Math.sqrt(1 - c*c);
    n.copy(pole).addScaledVector(d2, -pole.dot(d2)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(d2, -d2.z); n.normalize();
    d1.copy(d2).multiplyScalar(c).addScaledVector(n, s); d2.multiplyScalar(D).addScaledVector(d1, -l1).normalize(); return Math.max(0, L - D); }
  const basis = (x, y, o) => { v5.crossVectors(x, y); if (v5.lengthSq() < 1e-8) v5.crossVectors(x, Math.abs(x.y) < .9 ? Y : Z); v5.normalize(); v4.crossVectors(v5, x); return o.setFromRotationMatrix(m0.makeBasis(x, v4, v5)); };   // x along the bone, y toward `y`

  /* Pose the person m (already placed: m.position.y = ground + 1.2, facing the net). Options:
       kind  ready | toss | serve | forehand | backhand | volley | smash | lob | drop | cheer | sad (backhand is told from the side for volley, lob and drop)
       t     seconds since this kind began (contact at HIT_T[kind])
       side  how far to the player's own right the ball is at contact, meters (- = left). Optional. (Not the side
             of the court: a bare 0 or 1 is taken for that by mistake and ignored)
       h     how high the ball is at contact, meters. Optional.   front: how far in front. Optional
       run   0..1 or true: legs run; ph: the run's phase (like poseWalk); mv: [f, r] which way (default forward)
       prep  0..1 with kind 'ready': already turned with the racket back, on the side given by `side`
       sport tennis | pickle;  now: a clock in seconds, for tests
     Gives back the pose to hand to placeRacket. */
  function poseSwing(m, o){
    const u = m.userData, S = stateOf(m), now = o.now ?? clock(), t = Math.max(0, o.t || 0), side = Number.isInteger(o.side) ? null : o.side, bh = (side ?? 0) < 0, sport = o.sport || 'tennis', kind = K[o.kind] ? o.kind : 'ready';
    const under = kind === 'serve' && sport === 'pickle', set = under ? K.serveUnder : kind === 'volley' || kind === 'lob' || kind === 'drop' ? K[bh ? kind + 'B' : kind] : K[kind], hit = HIT_T[kind];
    sample(set, t, cur);
    if (kind === 'ready'){ if (o.prep > 0){ sample(bh ? K.prepB : K.prepF, 0, alt); const k = smooth(o.prep); for (let i = 0; i < LEN; i++) cur[i] += (alt[i] - cur[i])*k; }
      const b = Math.sin(now*5.2)*.5 + .5; cur[I.hip + 2] += b*.022; cur[I.g + 2] -= b*.016; cur[I.hip + 1] += Math.sin(now*2.6)*.018; }   // (light on the feet)
    if (kind === 'toss' && t > .46){ cur[I.lh + 2] += Math.sin(now*2)*.006; }
    if (kind === 'cheer'){ const a = Math.abs(Math.sin(t*6.2)), w = Math.sin(t*12.4); cur[I.hip + 2] -= a*.17 - .05*(1 - a); cur[I.lf + 2] = cur[I.rf + 2] = Math.max(0, a - .22)*.2; cur[I.lf + 4] = cur[I.rf + 4] = a*.7; cur[I.g + 2] += a*.17 - .04; cur[I.lh + 2] += a*.17 - .04; cur[I.T + 1] += w*.28; cur[I.lh + 1] += w*.05; }
    if (kind === 'sad'){ const s = Math.sin(t*3.4)*Math.exp(-t*.5); cur[I.look] += s*.45; cur[I.g] += Math.sin(t*1.7)*.02; cur[I.bend] += Math.sin(t*1.6)*.015; }
    // move the swing to where the ball really is: all of it at contact, fading away before and after
    if (hit){ const at = HIT_AT[under ? 'serveUnder' : kind], sd = bh && kind !== 'forehand' || kind === 'backhand' ? -1 : 1, reach = SWEET[sport] ?? SWEET.tennis, d = t - hit, w = d < 0 ? smooth(1 + d/.11) : smooth(1 - d/.2), key = set.find(k => k.t === hit).a;
      // (what the key pose says, as a point on the strings, and what's asked for)
      F(key, I.T, v0).normalize(); const kf = key[I.g] - v0.y*reach, kr = key[I.g + 1] + v0.z*reach, kh = key[I.g + 2] + v0.x*reach;
      const over = kind === 'serve' && !under || kind === 'smash', wf = lim(o.front ?? at[0], .1, .8), wh = over ? lim(o.h ?? at[2], 1.9, 2.85) : lim(o.h ?? at[2], .25, 1.75),
        wr = over || under ? (Math.abs(side ?? 9) < .6 ? side : at[1]) : sd*lim(Math.abs(side ?? at[1]), .42, 1.25);
      const dh = wh - kh, dr = wr - kr; cur[I.g] += (wf - kf)*w; cur[I.g + 1] += dr*w; cur[I.g + 2] += dh*w;
      const near = smooth(d < 0 ? 1 + d/.125 : 1 - d/.3);   // (bend down for a low ball, stand tall for a high one, lean to a wide one)
      cur[I.hip + 2] += (over ? -lim(dh, -.3, .3) : -lim(dh, -.55, .22)*.42)*near; cur[I.hip + 1] += lim(dr, -.4, .4)*.5*near; if (!over){ cur[I.bend] += lim(-dh, 0, .5)*.35*near; cur[I.look + 1] += lim(dh, -.5, .5)*.6*near; cur[I.lh + 2] += lim(dh, -.55, .22)*.5*near; if (dr*sd > 0) cur[(sd > 0 ? I.rf : I.lf) + 1] += dr*.9*near; } }
    // legs that run
    const run = o.run === true ? 1 : lim(+o.run || 0, 0, 1);
    if (run){ const ph = o.ph || 0, mf = o.mv ? o.mv[0] : 1, mr = o.mv ? o.mv[1] : 0, L = Math.hypot(mf, mr) || 1, df = mf/L, dr = mr/L, go = Math.atan2(dr, Math.max(.15, df) || .15)*(df < -.3 ? 0 : 1), str = .34*run*(df < -.3 ? .7 : 1);
      for (const [i, s] of [[I.lf, 1], [I.rf, -1]]){ const c = Math.sin(ph)*s, up = Math.max(0, Math.cos(ph)*s), b = i === I.lf ? -.1 : .1, tw = lim(go, -1.1, 1.1);
        const f = c*str*df - Math.sin(tw)*b, r = c*str*dr + Math.cos(tw)*b;
        cur[i] += (f + cur[I.hip] - cur[i])*run; cur[i + 1] += (r + cur[I.hip + 1] - cur[i + 1])*run; cur[i + 2] += (up*.2 - cur[i + 2])*run; cur[i + 3] += (tw - cur[i + 3])*run; cur[i + 4] += ((c < 0 ? -c*.8 : 0) - cur[i + 4])*run; }
      cur[I.hip + 2] += (.075 + Math.abs(Math.sin(ph))*.035 - cur[I.hip + 2]*.6)*run; const calm = hit && t < SWING_LEN[kind]*.7 ? .15 : .6; cur[I.turn] += lim(go, -1, 1)*calm*run; cur[I.bend] += .07*run; }
    // from one kind to the next without a jump: remember how the body was and melt into the new swing
    if (S.has){ if (S.kind !== kind || S.bh !== bh && hit || t < S.t - .05 || now - S.at > .5){ if (now - S.at > .5) S.mix = 0; else { S.from.set(S.last); S.mix = hit ? .075 : .2; S.t0 = now; S.mix0 = S.mix; } }
      if (S.mix > 0){ const k = smooth((now - S.t0)/S.mix0); if (k >= 1) S.mix = 0; else for (let i = 0; i < LEN; i++) cur[i] = S.from[i] + (cur[i] - S.from[i])*k; } }
    S.has = true; S.kind = kind; S.bh = bh; S.t = t; S.at = now; S.last.set(cur); S.sport = sport;
    F(cur, I.T, S.T).normalize(); F(cur, I.N, S.N); S.N.addScaledVector(S.T, -S.N.dot(S.T)); if (S.N.lengthSq() < 1e-4) S.N.set(0, 0, -1).addScaledVector(S.T, S.T.z); S.N.normalize();
    S.grip.set(cur[I.g + 2] + GROUND, -cur[I.g], cur[I.g + 1]); S.look[0] = cur[I.look] - cur[I.turn]; S.look[1] = cur[I.look + 1]; S.on = cur[I.on]; S.human = u.kind === 'swimmer' && !!u.arms;
    if (!S.human) return S;
    const real = !!(u.real && u.real.layered), B = real ? BODY.real : BODY.plain, body = u.body;
    // the body: hips, and the chest turned, bent and tilted over them
    q0.setFromAxisAngle(Z, -cur[I.bend]).multiply(q1.setFromAxisAngle(Y, -cur[I.tilt])).multiply(q1.setFromAxisAngle(X, -cur[I.turn]));
    const hip = v3.set(HIP - cur[I.hip + 2], -cur[I.hip], cur[I.hip + 1]);
    // the right hand: where the wrist has to be. If the arm can't get there, the hips go a little that way
    handDir(S.T, S.N, true, S.hd); if (real) palm(S.T, S.hd, true, S.pn); else S.pn.set(0, 0, 0); S.wr.copy(S.grip).addScaledVector(S.hd, -B.pad).addScaledVector(S.pn, -.026);
    v0.set(...B.sh); v0.x -= HIP; v0.applyQuaternion(q0).add(hip); v1.subVectors(S.wr, v0); const L = v1.length(), max = (B.ua + B.fa)*.985; if (L > max){ v1.multiplyScalar(Math.min(.4, L - max)/L); hip.add(v1); v0.add(v1); }
    body.quaternion.copy(q0); v1.set(HIP, 0, 0).applyQuaternion(q0); body.position.copy(hip).sub(v1); q3.copy(q0).invert();
    F(cur, I.ep, pole); if (real) for (let i = 0; i < 8; i++){ twoBone(v0, S.wr, B.ua, B.fa, pole, d1, d2, nn); handDir(S.T, S.N, true, S.hd); wristLimit(S.hd, d2); palm(S.T, S.hd, true, S.pn); S.wr.copy(S.grip).addScaledVector(S.hd, -B.pad).addScaledVector(S.pn, -.026); }   // (the wrist only bends so far, which moves it a little: settle on a spot where both agree)
    limb(u.arms.ra.sh, u.arms.ra.el, v0, S.wr, B, I.ep, S, true);
    // the left hand: on the racket, or free
    S.lgrip.copy(S.grip).addScaledVector(S.T, cur[I.at]); S.lN.copy(S.N).negate(); handDir(S.T, S.lN, false, S.lhd); v2.copy(S.lgrip).addScaledVector(S.lhd, -B.pad).addScaledVector(S.lN, real ? -.026 : 0);
    S.lwr.set(cur[I.lh + 2] + GROUND, -cur[I.lh], cur[I.lh + 1]).lerp(v2, smooth(S.on));
    v0.set(B.sh[0] - HIP, B.sh[1], -B.sh[2]).applyQuaternion(q0).add(hip); limb(u.arms.la.sh, u.arms.la.el, v0, S.lwr, B, I.lp, S, false);
    // the legs: feet stay where the pose puts them, knees point over the toes
    if (!u.footOn){ u.footOn = true; for (const id of ['ll', 'rl']) for (const f of [u.legs[id].ft, u.legs[id].sh]) if (f) f.position.set(-.43, -.05, 0); }
    leg(u.legs.ll, -1, I.lf, B, hip); leg(u.legs.rl, 1, I.rf, B, hip);
    return S; }
  const d1 = V(), d2 = V(), nn = V(), pole = V(), foot = V(), w1 = V(), w2 = V();
  function limb(sh, el, from, to, B, pi, S, right){ F(cur, pi, pole); const miss = twoBone(from, to, B.ua, B.fa, pole, d1, d2, nn); if (right) S.short = miss;
    w1.copy(d1).applyQuaternion(q3); w2.copy(nn).applyQuaternion(q3); basis(w1, w2, sh.quaternion); q1.copy(q0).multiply(sh.quaternion).invert(); w1.copy(d2).applyQuaternion(q1); w2.copy(nn).applyQuaternion(q1); basis(w1, w2, el.quaternion); }
  function leg(L, s, i, B, hip){ const yaw = cur[i + 3], heel = cur[i + 4], cy = Math.cos(yaw), sy = Math.sin(yaw);
    // the ankle: over the foot, a little higher and further forward when the heel comes up
    foot.set(GROUND + B.an + cur[i + 2] + Math.sin(heel)*.13, -cur[i] - cy*(1 - Math.cos(heel))*.13, cur[i + 1] + sy*(1 - Math.cos(heel))*.13);
    v0.set(B.hp[0] - HIP, B.hp[1], s*B.hp[2]).applyQuaternion(q0).add(hip); pole.set(.15, -cy, sy); twoBone(v0, foot, B.th, B.ca, pole, d1, d2, nn);
    // (legs hang along -x)
    w1.copy(d1).negate().applyQuaternion(q3); w2.set(-Math.sin(heel), -cy, sy).negate(); v1.copy(nn).negate().applyQuaternion(q3); basis(w1, v1, L.hp.quaternion); q1.copy(q0).multiply(L.hp.quaternion); q2.copy(q1).invert();
    w1.copy(d2).negate().applyQuaternion(q2); v1.copy(nn).negate().applyQuaternion(q2); basis(w1, v1, L.kn.quaternion); q1.multiply(L.kn.quaternion).invert();
    // the foot flat on the ground, toes the way the pose says, the heel up if it says so
    q2.setFromAxisAngle(X, -yaw).multiply(q3b.setFromAxisAngle(Z, -heel)).multiply(q3c.setFromAxisAngle(Z, Math.PI/2)); q1.multiply(q2); L.ft.quaternion.copy(q1); if (L.sh) L.sh.quaternion.copy(q1); }
  const q3b = Q(), q3c = Q();

  /* The racket into the hand. After humanSync: on the realistic body it also closes the fingers and turns the head to the ball. */
  const sw = V(), sq = Q(), ss = V(), wT = V(), wN = V(), wd = V(), gp = V(), hq = Q();
  function placeRacket(rk, m, pose){
    const S = pose && pose.grip ? pose : stateOf(m), u = m.userData; m.updateMatrixWorld(true); m.matrixWorld.decompose(sw, sq, ss);
    if (!S.human){ const k = .62; gp.set(S.grip.x + 1.2, 0, 0); wT.set(-S.T.y, S.T.x, S.T.z); wN.set(-S.N.y, S.N.x, S.N.z);   // (animals: the racket floats at their side, and swings)
      gp.set(-S.grip.y*k, (S.grip.x + 1.2)*k, S.grip.z*k + (S.grip.z < 0 ? -.2 : .2)); wT.applyQuaternion(sq); wN.applyQuaternion(sq); gp.applyQuaternion(sq).add(sw); }
    else { wT.copy(S.T).applyQuaternion(sq); wN.copy(S.N).applyQuaternion(sq); const R = u.real;
      if (R && R.layered && R.s.visible){ const H = R.look || (R.look = rig(R)); if (H){ turnHead(R, S); grab(H.r, R.B.rh, R.B.rfa, wT, wN, true, 1); gp.copy(handAt).addScaledVector(handD, BODY.real.pad).addScaledVector(handN, .026);
          const on = smooth(S.on); if (on > .02){ v0.copy(wN).negate(); grab(H.l, R.B.lh, R.B.lfa, wT, v0, false, on); } else curl(H.l, false, .35); }
        else gp.set(.36, 0, 0).applyMatrix4(u.arms.ra.el.matrixWorld); }
      else gp.set(.36, 0, 0).applyMatrix4(u.arms.ra.el.matrixWorld); }
    if (!rk) return S; v1.crossVectors(wT, wN).normalize(); m0.makeBasis(v1, wT, wN); m0.setPosition(gp);
    if (rk.parent){ rk.parent.updateWorldMatrix(true, false); m0.premultiply(m1.copy(rk.parent.matrixWorld).invert()); } m0.decompose(rk.position, rk.quaternion, v2); return S; }
  // where the middle of the strings is, in the world (after placeRacket)
  function sweetSpot(rk, out = V()){ rk.updateWorldMatrix(true, false); return out.set(0, SWEET[rk.userData.sport] ?? SWEET.tennis, 0).applyMatrix4(rk.matrixWorld); }
  const handAt = V(), handD = V(), handN = V();
  // the hand's own directions, and its fingers, once per person
  function rig(R){ const get = (h, s) => { const F = []; h.traverse(b => { const q = /Finger(\d)(\d?)$/.exec(b.name); if (q) (F[+q[1]] ||= [])[+(q[2] || 0)] = b; }); if (!F[1] || !F[2] || !F[4]) return null;
      const d = F[2][0].position.clone().normalize(), t = F[1][0].position.clone().sub(F[4][0].position); t.addScaledVector(d, -t.dot(d)).normalize(); const n = s > 0 ? V().crossVectors(t, d) : V().crossVectors(d, t); return { F, d, t, n, q: Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, t, V().crossVectors(d, t))).invert() }; };
    const r = get(R.B.rh, 1), l = get(R.B.lh, -1); return r && l ? { r, l } : null; }
  function grab(H, hand, fore, T, N, right, k){
    fore.updateMatrixWorld(true); handAt.setFromMatrixPosition(hand.matrixWorld); wd.setFromMatrixPosition(fore.matrixWorld).subVectors(handAt, wd).normalize();   // the way the forearm points
    handDir(T, N, right, handD); wristLimit(handD, wd);
    // thumb side toward the racket's head
    v1.copy(T).addScaledVector(handD, -T.dot(handD)); if (v1.lengthSq() < .02) v1.crossVectors(right ? handD : N, right ? N : handD); v1.normalize(); handN.crossVectors(right ? v1 : handD, right ? handD : v1);
    v2.crossVectors(handD, v1); hq.setFromRotationMatrix(m0.makeBasis(handD, v1, v2)).multiply(H.q); fore.getWorldQuaternion(q1).invert(); hq.premultiply(q1); hand.quaternion.slerp(hq, k); hand.updateMatrixWorld(true); curl(H, right, k); }
  const CURL = [[.25, .3, .3], [.75, 1.05, .7], [.85, 1.15, .75], [.95, 1.15, .75], [1.0, 1.15, .75]], cq = Q(), cx = V();
  function curl(H, right, k){ // each finger bends toward the palm, about the line across the knuckles
    cx.copy(H.t); if (!right) cx.negate(); for (let f = 0; f < 5; f++){ const L = H.F[f]; if (!L) continue; cq.identity(); q1.identity();
      for (let j = 0; j < L.length; j++){ const b = L[j]; if (!b) continue; // q1: this bone's parent, seen from the hand
        cq.copy(q1).invert(); v1.copy(cx).applyQuaternion(cq); q2.setFromAxisAngle(v1, CURL[f][j]*k); b.quaternion.premultiply(q2); q1.multiply(b.quaternion); } L[0].updateMatrixWorld(true); } }
  // (only the head bone: on this person the collarbones hang from the neck, so turning the neck would move the arms)
  function turnHead(R, S){ const yaw = lim(S.look[0], -1.05, 1.05), up = lim(S.look[1], -.55, .7), b = R.B.head; if (Math.abs(yaw) + Math.abs(up) < .01) return; S.m.userData.body.getWorldQuaternion(q0); b.parent.getWorldQuaternion(q1); q2.copy(q1).invert();
    v0.copy(X).applyQuaternion(q0); v1.copy(Z).applyQuaternion(q0).applyAxisAngle(v0, -yaw); q3.setFromAxisAngle(v1, up).multiply(cq.setFromAxisAngle(v0, -yaw)); b.quaternion.premultiply(q1).premultiply(q3).premultiply(q2); b.updateMatrixWorld(true); }
  // done playing: puts back what poseWalk doesn't
  function relax(m){ states.delete(m); const u = m.userData; if (!u.legs || !u.arms) return; u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0); for (const id of ['ll', 'rl']){ const L = u.legs[id]; L.hp.rotation.set(0, 0, 0); L.kn.rotation.set(0, 0, 0); for (const f of [L.ft, L.sh]) if (f){ f.rotation.set(0, 0, Math.PI/2); f.position.set(-.43, -.05, 0); } } u.footOn = true; }

  /* ---------- the ball ---------- */
  const spot = (() => { let t; return () => t ||= canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(w/2, w/2, 0, w/2, w/2, w/2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.72)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.clearRect(0, 0, w, w); x.fillStyle = g; x.fillRect(0, 0, w, w); }, false); })();
  const ringTex = (() => { let t; return () => t ||= canvasTex(256, 256, (x, w) => { x.clearRect(0, 0, w, w); x.translate(w/2, w/2); x.lineCap = 'round'; const g = x.createRadialGradient(0, 0, 0, 0, 0, w*.4); g.addColorStop(0, 'rgba(255,255,255,.02)'); g.addColorStop(1, 'rgba(255,255,255,.26)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w*.4, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = w*.075; for (let i = 0; i < 4; i++){ x.beginPath(); x.arc(0, 0, w*.42, i*Math.PI/2 + .22, i*Math.PI/2 + Math.PI/2 - .22); x.stroke(); } }, false); })();
  function ballTex(sport){ return canvasTex(128, 64, (x, w, h) => { const im = x.createImageData(w, h), D = im.data, C = []; let r = 7; const rnd = () => (r = (r*16807) % 2147483647)/2147483647;
      for (let i = 0; i < 120; i++){ const q = i/120*Math.PI*2, a = .75, b = .25; const X = a*Math.cos(q) + b*Math.cos(3*q), Y = a*Math.sin(q) - b*Math.sin(3*q), Z = 2*Math.sqrt(a*b)*Math.sin(2*q); C.push([X, Y, Z]); }   // the seam of a tennis ball
      const H = []; for (let i = 0; i < 26; i++){ const y = 1 - 2*(i + .5)/26, q = i*2.39996, s = Math.sqrt(1 - y*y); H.push([s*Math.cos(q), y, s*Math.sin(q)]); }   // the holes of a pickleball
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const p = (j + .5)/h*Math.PI, q = (i + .5)/w*Math.PI*2, X = -Math.cos(q)*Math.sin(p), Y = Math.cos(p), Z = Math.sin(q)*Math.sin(p); let best = -1; for (const c of sport === 'pickle' ? H : C) best = Math.max(best, c[0]*X + c[1]*Y + c[2]*Z);
        const a = Math.acos(Math.min(1, best)), f = .93 + rnd()*.07, k = sport === 'pickle' ? 1 - smooth((a - .1)/.07) : 1 - smooth((a - .06)/.06), B = sport === 'pickle' ? [70, 84, 16] : [250, 252, 240], A = sport === 'pickle' ? [226, 240, 60] : [214, 240, 52], n = (j*w + i)*4;
        for (let c = 0; c < 3; c++) D[n + c] = (A[c] + (B[c] - A[c])*k)*f; D[n + 3] = 255; } x.putImageData(im, 0, 0); }, false); }
  const ballMats = {};
  /* ball(sport, { flip }): a group to put at the middle of the court, on the ground: +x = +u; +z = +v, or -v with flip. */
  function ball(sport = 'tennis', { flip = false } = {}){
    const g = new THREE.Group(), zs = flip ? -1 : 1, R = sport === 'pickle' ? .058 : .055, flat = (w, tex, color, op) => { const m = new THREE.Mesh(PLANE(), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI/2; m.scale.set(w, w, 1); m.userData.noBatch = true; g.add(m); return m; };
    const mat = ballMats[sport] ||= Object.assign(std(0xffffff, .85), { map: ballTex(sport), emissive: new THREE.Color(0xc8e030), emissiveIntensity: .22 }), b = new THREE.Mesh(BALL(), mat); b.scale.setScalar(R); b.castShadow = false; b.userData.noBatch = true; g.add(b); g.userData.noBatch = true;
    const shadow = flat(.2, spot(), 0x000000, .4), ring = flat(1, ringTex(), 0xffe14a, 0), mark = flat(.3, spot(), 0xffffff, 0); shadow.position.y = .014; ring.position.y = .018; mark.position.y = .016; shadow.renderOrder = 1; mark.renderOrder = 1; ring.renderOrder = 2;
    // the trail: two thin ribbons, crossed, through where the ball just was
    const N = 14, tp = new Float32Array(N*4*3), tc = new Float32Array(N*4*4), tg = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < N - 1; i++) for (const k of [0, 2]){ const a = i*4 + k; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); }
    tg.setAttribute('position', new THREE.BufferAttribute(tp, 3).setUsage(THREE.DynamicDrawUsage)); tg.setAttribute('color', new THREE.BufferAttribute(tc, 4).setUsage(THREE.DynamicDrawUsage)); tg.setIndex(ix);
    const trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); trail.frustumCulled = false; trail.userData.noBatch = true; g.add(trail);
    const hist = new Float32Array(N*4); let hn = 0, last = null;   // x, y, z, when
    // puffs: a few soft dots each, all in one set of points
    const PN = 24, pp = new Float32Array(PN*3), pc = new Float32Array(PN*4), pv = new Float32Array(PN*4), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 4).setUsage(THREE.DynamicDrawUsage));
    const puffs = new THREE.Points(pg, new THREE.PointsMaterial({ size: .17, map: spot(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true })); puffs.frustumCulled = false; puffs.visible = false; puffs.userData.noBatch = true; g.add(puffs); let pi = 0, pT = -9, now0 = 0, low = 9, falling = false, alive = 0;
    const lastP = V(), axis = V(), step = V(); let have = false; const COL = new THREE.Color(0xeef79a);
    function puff(u, v, k = 1){ if (Array.isArray(u)) [u, v, k = 1] = [u[0], u[1]]; if (now0 - pT < .12) return; pT = now0; alive = 8; for (let i = 0; i < 8; i++){ const j = pi++ % PN, a = i/8*Math.PI*2 + u, s = (.45 + .3*((i*7) % 3)/2)*k; pp[j*3] = u; pp[j*3 + 1] = .03; pp[j*3 + 2] = v*zs; pv[j*4] = Math.cos(a)*s; pv[j*4 + 1] = .35*k + .1*(i % 3); pv[j*4 + 2] = Math.sin(a)*s; pv[j*4 + 3] = now0; pc[j*4] = .95; pc[j*4 + 1] = .95; pc[j*4 + 2] = .85; } }
    /* set({ u, v, h, speed (m/s), land: [u, v, t] | null, meet: [u, v, h, t] | null, hint: 0..1 or true (show me where to run), time }). set(null) hides it. */
    function set(s){ if (!s){ g.visible = false; have = false; hn = 0; return; } g.visible = true; const now = s.time ?? clock(), dt = lim(now - now0, 0, .1); now0 = now; const x = s.u, y = Math.max(R*.9, s.h), z = s.v*zs;
      step.set(x, y, z).sub(lastP); const jump = !have || step.length() > 4; lastP.set(x, y, z); b.position.set(x, y, z);
      if (jump){ hn = 0; falling = false; } else { if (step.length() > 1e-4){ axis.set(step.z, 0, -step.x); const L = axis.length(); if (L > 1e-5){ axis.multiplyScalar(1/L); q1.setFromAxisAngle(axis, Math.min(.9, step.length()*5)); b.quaternion.premultiply(q1).normalize(); } }
        if (falling && step.y > 0 && Math.min(low, y) < .45) puff(s.u, s.v, lim((s.speed || 8)/14, .5, 1.3)); if (Math.abs(step.y) > 1e-5){ falling = step.y < 0; low = y; } } have = true;
      const hh = Math.max(0, s.h); shadow.position.x = x; shadow.position.z = z; const sc = R*(3 + hh*1.1); shadow.scale.set(sc, sc, 1); shadow.material.opacity = .55/(1 + hh*.55);
      // the trail
      if (!hn || now - hist[3] > .011){ hist.copyWithin(4, 0, (N - 1)*4); hn = Math.min(N, hn + 1); } hist[0] = x; hist[1] = y; hist[2] = z; hist[3] = now; const fast = smooth(((s.speed || 0) - 9)/16); trail.visible = fast > .02 && hn > 2;
      if (trail.visible){ for (let i = 0; i < N; i++){ const j = Math.min(i, hn - 1)*4, k = Math.min(i + 1, hn - 1)*4, l = Math.max(0, Math.min(i, hn - 1) - 1)*4, age = (now - hist[j + 3])/.2, w = R*.85*Math.max(0, 1 - age*.85), a = i >= hn - 1 ? 0 : fast*.5*Math.max(0, 1 - age); let dx = hist[l] - hist[k], dz = hist[l + 2] - hist[k + 2]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
          for (let q = 0; q < 4; q++){ const n = (i*4 + q)*3, c = (i*4 + q)*4, sg = q & 1 ? 1 : -1; tp[n] = hist[j] + (q < 2 ? -dz*w*sg : 0); tp[n + 1] = hist[j + 1] + (q < 2 ? 0 : w*sg); tp[n + 2] = hist[j + 2] + (q < 2 ? dx*w*sg : 0); tc[c] = COL.r; tc[c + 1] = COL.g; tc[c + 2] = COL.b; tc[c + 3] = a; } }
        tg.attributes.position.needsUpdate = tg.attributes.color.needsUpdate = true; }
      // the ring closes in as the ball comes: stand here
      const hint = s.hint === true ? 1 : +s.hint || 0, M = s.meet, W = s.land; ring.visible = hint > 0 && !!M; if (ring.visible){ const left = lim(M[3] ?? .5, 0, 1.6), w = .95 + left*.75; ring.position.x = M[0]; ring.position.z = M[1]*zs; ring.scale.set(w, w, 1); ring.rotation.z = now*.9; ring.material.opacity = hint*(.5 + .4*(1 - left/1.6)); }
      mark.visible = !!W && hint > 0; if (mark.visible){ const w = .34 + .06*Math.sin(now*9); mark.position.x = W[0]; mark.position.z = W[1]*zs; mark.scale.set(w, w, 1); mark.material.opacity = .5*hint; }
      if (now - pT < .5 && alive){ puffs.visible = true; for (let j = 0; j < PN; j++){ const age = now - pv[j*4 + 3], on = pv[j*4 + 3] > 0 && age < .45; pc[j*4 + 3] = on ? .75*(1 - age/.45) : 0; if (!on) continue; const d = Math.exp(-dt*5); pp[j*3] += pv[j*4]*dt; pp[j*3 + 1] += pv[j*4 + 1]*dt; pp[j*3 + 2] += pv[j*4 + 2]*dt; pv[j*4] *= d; pv[j*4 + 1] *= d; pv[j*4 + 2] *= d; } pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; } else puffs.visible = false; }
    g.visible = false; g.set = set; g.puff = puff; g.dispose = () => { for (const m of [shadow, ring, mark, trail, puffs]) m.material.dispose(); tg.dispose(); pg.dispose(); }; return g; }
  let _pl, _bl; const PLANE = () => _pl ||= new THREE.PlaneGeometry(1, 1), BALL = () => _bl ||= new THREE.SphereGeometry(1, 20, 14);

  /* ---------- sounds ---------- from the game's own sfx(freq, seconds, wave, volume, delay, glide in Hz) */
  function sounds(sfx){ const R = Math.random, near = v => v == null ? 1 : lim(v, 0, 1);
    const S = {
      // the pock: a round low thump with a short bright click; a clean hit is lower, fuller and rings a little, a poor one is a dull tick
      hit(q = .7, kind = 'forehand', vol){ const v = near(vol), p = kind === 'serve' || kind === 'smash' ? 1.25 : kind === 'drop' || kind === 'volley' ? .7 : 1, f = 1 + (R() - .5)*.06;
        sfx((430 - 90*q)*f, .075 + .05*q, 'sine', (.07 + .08*q)*p*v, 0, -210); sfx(1150*f, .022, 'triangle', .035*p*v, 0, -500); if (q > .75) sfx(690*f, .16, 'sine', .018*p*v, .008, -90); if (q < .35) sfx(240*f, .05, 'triangle', .04*v, .004, -120); },
      paddle(q = .7, vol){ const v = near(vol), f = 1 + (R() - .5)*.05; sfx(1080*f, .045, 'triangle', (.05 + .04*q)*v, 0, -350); sfx(620*f, .06, 'sine', .05*v, 0, -200); },   // (pickleball's plastic pop)
      bounce(vol){ const v = near(vol); sfx(190 + R()*20, .07, 'sine', .07*v, 0, -90); sfx(520, .018, 'triangle', .018*v, 0, -250); },
      net(vol){ const v = near(vol); sfx(150, .16, 'triangle', .06*v, 0, -70); for (let i = 0; i < 3; i++) sfx(820 + i*210, .05, 'sine', .012*v, i*.018, -200); },
      whoosh(vol){ const v = near(vol); sfx(260, .13, 'sine', .014*v, 0, 260); },
      toss(){ sfx(420, .09, 'sine', .02, 0, 160); },
      clap(k = .6, delay = 0){ const n = Math.round(8 + 22*lim(k, 0, 1)), T = .7 + k*.9; for (let i = 0; i < n; i++){ const t = Math.pow(R(), 1.35)*T; sfx(850 + R()*1100, .014 + R()*.012, 'triangle', (.008 + R()*.012)*(1 - t/T*.55), delay + t, -300); } },
      murmur(k = .5){ for (let i = 0; i < 6; i++) sfx(150 + R()*130, .35 + R()*.4, 'sine', .006 + .006*k, R()*.5, (R() - .5)*50); },
      cheer(k = 1){ for (let i = 0; i < 6; i++){ const f = 300 + i*62 + R()*25; sfx(f, .55 + R()*.25, 'sine', .009 + .006*k, i*.022, f*.35); } S.clap(k, .12); },
      aww(){ for (let i = 0; i < 5; i++){ const f = 330 + i*48 + R()*14; sfx(f, .7, 'sine', .011, i*.025, -f*.32); } },
      point(won, k = .6){ won ? S.cheer(k) : S.aww(); },
      win(){ [523, 659, 784, 1047].forEach((f, i) => sfx(f, .28, 'triangle', .045, i*.11)); S.cheer(1); } };
    return S; }

  return { racket, poseSwing, placeRacket, sweetSpot, relax, ball, sounds, HIT_T, HIT_AT, SWING_LEN };
}
