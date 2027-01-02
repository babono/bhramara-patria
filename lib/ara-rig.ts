/** Ara as a jointed puppet: the pieces of ara-rig.webp, where they hang, and the
 *  small pendulum simulation that swings them. Lengths are in artwork pixels,
 *  angles in radians (clockwise), measured from the drawn pose. */

export const ART = { w: 433, h: 663 };
export const SHEET = { src: "/assets/ara-rig.webp", w: 660, h: 497 };

/** Points the rest of the hero anchors to, in the drawn pose. */
export const FINGERTIP = { x: 19.5, y: 198 };
export const FLAME = { x: 342, y: 388 };

export type Piece = {
  name: string;
  /** Place in the artwork: x, y, width, height. */
  at: [number, number, number, number];
  /** Place in the sheet. Differs in size when a piece is reused smaller or larger. */
  from: [number, number, number, number];
  /** Point it turns or squeezes around; jointed pieces use their joint. */
  origin?: [number, number];
};

const piece = (name: string, x: number, y: number, w: number, h: number, sx: number, sy: number, origin?: [number, number]): Piece => ({
  name,
  at: [x, y, w, h],
  from: [sx, sy, w, h],
  origin,
});

const EYE_L: [number, number] = [143, 180];
const EYE_R: [number, number] = [205, 188];

// Back to front.
export const PIECES: Piece[] = [
  piece("thighL", 117, 454, 31, 79, 438, 171),
  piece("shinL", 128, 529, 27, 76, 472, 171),
  piece("footL", 126, 597, 36, 66, 595, 171),
  piece("thighR", 225, 458, 30, 71, 562, 171),
  piece("shinR", 231, 526, 21, 57, 440, 259),
  piece("footR", 238, 576, 32, 55, 464, 259),
  piece("body", 0, 0, 382, 497, 0, 0),
  // The face, moved by lib/ara-face.ts.
  { name: "lidL", at: [114.9, 169.8, 56.2, 32.5], from: [519, 322, 45, 26] },
  { name: "lidR", at: [175.8, 174.1, 58.5, 33.8], from: [519, 322, 45, 26] },
  { name: "eyeL", at: [107.4, 110.4, 72.4, 90.2], from: [502, 171, 57, 71], origin: EYE_L },
  { name: "pupilL", at: [137.56, 143.8, 32.48, 44.8], from: [619, 259, 29, 40], origin: EYE_L },
  piece("eyeR", 160.5, 110.3, 93, 108, 542, 0, EYE_R),
  { name: "pupilR", at: [199.26, 143.6, 32.48, 44.8], from: [619, 259, 29, 40], origin: EYE_R },
  piece("browL", 118, 106, 59, 28, 385, 322),
  piece("browR", 175, 110, 69, 27, 447, 322),
  piece("mouth", 145, 211, 56, 42, 560, 259, [171, 226]),
  piece("upperArmL", 68, 297, 58, 47, 499, 259),
  piece("foreArmL", 1, 196, 72, 149, 467, 0),
  piece("upperArmR", 247, 300, 52, 60, 385, 259),
  piece("foreArmR", 295, 269, 50, 85, 385, 171),
  // Shirt and sash again, so the arms tuck in behind them.
  piece("shoulders", 101, 297, 166, 48, 385, 353),
  piece("lantern", 306, 285, 79, 168, 385, 0),
];

type Joint = {
  name: string;
  /** Index of the joint this one hangs from; -1 is the body. */
  parent: number;
  pivot: [number, number];
  /** Far end of the piece; with the pivot it says which way the weight pulls. */
  tip: [number, number];
  /** Muscle holding the drawn pose, pull of gravity, and friction. */
  hold: number;
  weight: number;
  friction: number;
  /** How strongly flying throws it around, and the idle breeze. */
  drag: number;
  breeze: number;
  limit: number;
};

// Parents come before children.
export const JOINTS: Joint[] = [
  { name: "thighL", parent: -1, pivot: [132, 470], tip: [135.5, 531], hold: 14, weight: 34, friction: 3, drag: 0.8, breeze: 3, limit: 0.42 },
  { name: "shinL", parent: 0, pivot: [135.5, 531], tip: [149, 601], hold: 5, weight: 38, friction: 2.4, drag: 0.9, breeze: 3.4, limit: 0.7 },
  { name: "footL", parent: 1, pivot: [149, 601], tip: [133, 660], hold: 12, weight: 42, friction: 2.4, drag: 0.9, breeze: 4.5, limit: 0.75 },
  { name: "thighR", parent: -1, pivot: [239, 476], tip: [240, 528], hold: 14, weight: 38, friction: 3, drag: 0.8, breeze: 3, limit: 0.42 },
  { name: "shinR", parent: 3, pivot: [240, 528], tip: [242.5, 579.5], hold: 5, weight: 44, friction: 2.4, drag: 0.9, breeze: 3.4, limit: 0.7 },
  { name: "footR", parent: 4, pivot: [242.5, 579.5], tip: [262, 628], hold: 12, weight: 48, friction: 2.4, drag: 0.9, breeze: 4.5, limit: 0.75 },
  { name: "upperArmL", parent: -1, pivot: [112, 314], tip: [71, 332], hold: 70, weight: 10, friction: 5, drag: 0.5, breeze: 3.4, limit: 0.26 },
  { name: "foreArmL", parent: 6, pivot: [70.5, 331], tip: [19.5, 198], hold: 80, weight: 8, friction: 4, drag: 0.6, breeze: 5, limit: 0.36 },
  { name: "upperArmR", parent: -1, pivot: [260, 321], tip: [298, 356], hold: 70, weight: 10, friction: 5, drag: 0.5, breeze: 3.4, limit: 0.24 },
  { name: "foreArmR", parent: 8, pivot: [299, 351], tip: [333, 287], hold: 80, weight: 8, friction: 4, drag: 0.6, breeze: 4, limit: 0.32 },
  { name: "lantern", parent: 9, pivot: [334, 289], tip: [342, 420], hold: 0, weight: 46, friction: 1.8, drag: 0.8, breeze: 2.4, limit: 0.8 },
];

const LANTERN = JOINTS.length - 1;
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export type Pose = { x: number; y: number; angle: number };

export function createRig() {
  const joints = JOINTS.map((j, i) => {
    const dx = j.tip[0] - j.pivot[0];
    const dy = j.tip[1] - j.pivot[1];
    return { ...j, lean: Math.atan2(dx, dy), angle: 0, speed: 0, push: 0, phase: i * 1.7 };
  });
  // Where each pivot has moved to, and the piece's total rotation.
  const poses: Pose[] = joints.map(() => ({ x: 0, y: 0, angle: 0 }));

  const place = () => {
    joints.forEach((j, i) => {
      const pose = poses[i];
      if (j.parent < 0) {
        pose.x = j.pivot[0];
        pose.y = j.pivot[1];
        pose.angle = j.angle;
        return;
      }
      const from = at(j.parent, j.pivot[0], j.pivot[1]);
      pose.x = from.x;
      pose.y = from.y;
      pose.angle = poses[j.parent].angle + j.angle;
    });
  };

  /** Where a point drawn on piece `i` is now. */
  const at = (i: number, x: number, y: number) => {
    const p = poses[i];
    const [px, py] = joints[i].pivot;
    const c = Math.cos(p.angle);
    const s = Math.sin(p.angle);
    return { x: p.x + (x - px) * c - (y - py) * s, y: p.y + (x - px) * s + (y - py) * c };
  };

  place();

  return {
    poses,
    flame: () => at(LANTERN, FLAME.x, FLAME.y),
    /** Advance by dt seconds. Body motion in screen px/s and px/s², tilt in radians. */
    step(dt: number, t: number, body: { vx: number; vy: number; ax: number; ay: number; tilt: number }) {
      // What a limb feels as it is dragged along: inertia plus air resistance.
      const fx = clamp(body.ax * 0.0035 + body.vx * 0.022, -24, 24);
      const fy = clamp(body.ay * 0.0035 + body.vy * 0.022, -24, 24);
      const h = dt / 2;
      for (let n = 0; n < 2; n++) {
        joints.forEach((j) => {
          const above = j.parent < 0 ? 0 : poses[j.parent].angle;
          // Direction the piece points on screen: 0 is straight down.
          const now = j.lean - (above + j.angle + body.tilt);
          const gravity = j.weight * (Math.sin(now) - Math.sin(j.lean));
          const thrown = j.drag * (fx * Math.cos(now) - fy * Math.sin(now));
          const breeze = j.breeze * Math.sin(t * 1.9 + j.phase) * (0.7 + 0.3 * Math.sin(t * 0.53 + j.phase * 2));
          const carried = j.parent < 0 ? 0 : joints[j.parent].push * 0.45;
          j.push = gravity + thrown + breeze - carried - j.hold * j.angle - j.friction * j.speed;
          j.speed += j.push * h;
          j.angle += j.speed * h;
          if (Math.abs(j.angle) > j.limit) {
            j.angle = Math.sign(j.angle) * j.limit;
            j.speed *= -0.25;
          }
        });
        place();
      }
    },
  };
}
