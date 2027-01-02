/** Ara standing with a hand on the hip: the pieces of ara-stand-rig.webp and how
 *  they move. Lengths are in artwork pixels; the sheet is drawn at twice that. */

export const ART = { w: 250, h: 379 };
export const SHEET = { src: "/assets/ara-stand-rig.webp", w: 738, h: 730, scale: 2 };

/** Each piece's place in the artwork (x, y, width, height) and in the sheet (x, y). */
export const PIECES = {
  legs: { at: [112, 278, 87, 92], from: [468, 226] },
  antennaL: { at: [89, 8, 44, 37], from: [468, 562] },
  antennaR: { at: [158, 0, 32, 45], from: [596, 414] },
  lantern: { at: [8, 161, 54, 111], from: [468, 0] },
  body: { at: [18, 3, 232, 365], from: [0, 0] },
  upperArm: { at: [178, 178, 41, 18], from: [560, 562] },
  foreArm: { at: [188, 188, 32, 42], from: [664, 414] },
  hand: { at: [189, 227, 19, 12], from: [646, 562] },
  skin: { at: [0, 0, 62, 72], from: [468, 414] },
} as const;

/** The shirt's side: drawn again over the shoulder, so the arm tucks in behind it. */
export const SHIRT = "M150 150H190.5L190 170L187.4 177V190L188 200L187.4 207L189.4 212V215H150Z";

/** Shirt and sash, drawn over the hand while it is behind Ara's back. */
export const FRONT = "M150 150H190.5L190 170L187.4 177V190L188 200L187.4 207L189.4 212L190.4 220V228H230V300H150Z";

/** Outlines of the whites, which pupils and eyelids stay inside. */
export const EYES = {
  L: { shape: "M148.0 91.0L143.7 86.6L138.3 83.5L132.4 81.9L126.2 81.3L120.1 82.2L114.3 84.4L109.2 87.8L105.0 92.3L101.7 97.6L99.0 103.1L97.1 109.0L96.3 115.1L96.4 121.2L97.7 127.3L100.0 133.0L103.8 137.9L108.9 141.3L114.8 143.0L121.0 142.7L127.0 141.0L132.2 137.9L137.2 134.2L142.5 130.8L146.9 126.9L149.5 121.6L150.6 115.3L151.0 108.6L151.0 102.1L150.1 95.9Z", x: 92, top: 81, bottom: 143, pupil: [127.5, 110] },
  R: { shape: "M150.0 89.5L155.5 86.2L161.4 83.9L167.7 83.3L174.0 84.3L179.7 87.2L184.0 91.8L186.9 97.6L188.6 103.7L189.5 110.0L189.7 116.4L189.2 122.7L188.0 129.0L185.9 135.0L182.7 140.5L178.1 145.0L172.4 147.8L166.1 148.6L159.7 148.4L153.5 146.8L148.0 143.7L143.3 139.3L139.6 134.2L137.0 128.3L135.5 122.1L135.4 115.8L136.5 109.5L138.5 103.4L141.3 97.7L145.3 92.8Z", x: 132, top: 83, bottom: 148.5, pupil: [171.5, 114] },
} as const;

type Point = { x: number; y: number };

const SHOULDER = { x: 190, y: 186 };
const ELBOW = { x: 216.5, y: 191 };
const WRIST = { x: 191.3, y: 228.5 };
const UPPER = Math.hypot(ELBOW.x - SHOULDER.x, ELBOW.y - SHOULDER.y);
const FORE = Math.hypot(WRIST.x - ELBOW.x, WRIST.y - ELBOW.y);

/** Where the hand goes to scratch, the way round it takes, and how it turns. */
const ITCH = { x: 212, y: 249, turn: 132 };
const AROUND = { x: 236, y: 236 };

const HIPS = { x: 150, y: 292 };
const GRIP = { x: 31, y: 165 };

/** How far pupils travel from where they are drawn. */
const REACH = { left: -17, right: 8, up: -12, down: 13 };
const AT_YOU = { x: -7, y: 1 };
const AT_ITCH = { x: 8, y: 12 };
const BLISS = { x: -3, y: -9 };
const INNOCENT = { x: -16, y: -9 };
/** Between the eyes, where the gaze starts from. */
const GAZE = { x: 146, y: 112 };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const smooth = (v: number) => {
  const c = clamp(v, 0, 1);
  return c * c * (3 - 2 * c);
};
const deg = (rad: number) => (rad * 180) / Math.PI;
const turn = (angle: number, about: Point) => `rotate(${angle.toFixed(2)} ${about.x} ${about.y})`;

/** Transforms of the whole arm for a wrist position, with the elbow kept outside. */
function arm(wrist: Point, handTurn: number) {
  const dx = wrist.x - SHOULDER.x;
  const dy = wrist.y - SHOULDER.y;
  const far = clamp(Math.hypot(dx, dy), 1, UPPER + FORE - 0.5);
  const bend = Math.acos(clamp((UPPER ** 2 + far ** 2 - FORE ** 2) / (2 * UPPER * far), -1, 1));
  const a = Math.atan2(dy, dx) - bend;
  const elbow = { x: SHOULDER.x + Math.cos(a) * UPPER, y: SHOULDER.y + Math.sin(a) * UPPER };
  const b = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x);
  const restA = Math.atan2(ELBOW.y - SHOULDER.y, ELBOW.x - SHOULDER.x);
  const restB = Math.atan2(WRIST.y - ELBOW.y, WRIST.x - ELBOW.x);
  const move = (to: Point, from: Point) => `translate(${(to.x - from.x).toFixed(2)} ${(to.y - from.y).toFixed(2)})`;
  return {
    upperArm: turn(deg(a - restA), SHOULDER),
    foreArm: `${move(elbow, ELBOW)} ${turn(deg(b - restB), ELBOW)}`,
    hand: `${move(wrist, WRIST)} ${turn(handTurn, WRIST)}`,
  };
}

// The scratch, in seconds: notice the itch, reach, scratch, get caught, hide the evidence.
const REACHES = 0.35;
const SCRATCHES = 0.9;
const CAUGHT = 3.1;
const HIDES = 3.9;
const INNOCENT_FROM = 4.25;
const ENDS = 5.6;
/** Short bursts read as scratching; one long wiggle does not. */
const BURSTS = [
  [0.95, 1.55],
  [1.75, 2.3],
  [2.45, 3.1],
];

export type Frame = {
  body: string;
  lantern: string;
  antennaL: string;
  antennaR: string;
  upperArm: string;
  foreArm: string;
  hand: string;
  pupils: string;
  /** Lids, 0 open to 1 shut, as the offset of each lid's edge. */
  lidL: string;
  lidR: string;
  underL: string;
  underR: string;
  /** Opacity of the little lines beside the hand. */
  lines: number;
  /** Whether the hand is behind Ara. It swaps while clear of the body, so nothing jumps. */
  behind: boolean;
};

function frame(s: { behind: boolean; sway: number; lift: number; push: number; lamp: number; perkL: number; perkR: number; wrist: Point; handTurn: number; look: Point; shut: number; under: number; lines: number }): Frame {
  const lid = (e: { top: number; bottom: number }) => `translate(0 ${(e.top - 9 + (e.bottom - 9 - e.top + 9) * s.shut).toFixed(2)})`;
  const under = (e: { bottom: number }) => `translate(0 ${(e.bottom + 9 - 18 * s.under).toFixed(2)})`;
  return {
    body: `translate(${s.push.toFixed(2)} ${s.lift.toFixed(2)}) ${turn(s.sway, HIPS)}`,
    // Hangs straight down however Ara leans.
    lantern: turn(s.lamp - s.sway, GRIP),
    antennaL: turn(s.perkL, { x: 127, y: 38 }),
    antennaR: turn(s.perkR, { x: 183, y: 38 }),
    ...arm(s.wrist, s.handTurn),
    pupils: `translate(${s.look.x.toFixed(2)} ${s.look.y.toFixed(2)})`,
    lidL: lid(EYES.L),
    lidR: lid(EYES.R),
    underL: under(EYES.L),
    underR: under(EYES.R),
    lines: s.lines,
    behind: s.behind,
  };
}

/** The drawn pose: before any script runs, and for people who prefer no motion. */
export const RESTING = frame({ sway: 0, lift: 0, push: 0, lamp: 0, perkL: 0, perkR: 0, wrist: WRIST, handTurn: 0, look: { x: 0, y: 0 }, shut: 0, under: 0, lines: 0, behind: false });

export function createStandingAra() {
  const look = { x: 0, y: 0 };
  let glance: Point = { x: 0, y: 0 };
  let shut = 0;
  let under = 0;
  let lamp = 0;
  let lampSpeed = 0;
  let sway = 0;
  let push = 0;
  let perk = 0;
  // Countdowns in seconds.
  let nextGlance = 1.5;
  let nextBlink = 1.2;
  let blink = 0;
  let nextItch = 3.2;
  /** Seconds into the scratch, or -1 when not scratching. */
  let itch = -1;

  return {
    /** `pointer`: the mouse in artwork pixels, or null. */
    step(dt: number, t: number, pointer: Point | null): Frame {
      const ease = (rate: number) => 1 - Math.exp(-rate * dt);
      nextGlance -= dt;
      nextBlink -= dt;
      blink -= dt;
      if (itch < 0) {
        nextItch -= dt;
        if (nextItch <= 0) itch = 0;
      } else {
        itch += dt;
        if (itch > ENDS) {
          itch = -1;
          nextItch = between(9, 16);
          nextGlance = 0.4;
        }
      }

      if (nextGlance <= 0) {
        glance = Math.random() < 0.4 ? AT_YOU : { x: between(REACH.left, REACH.right), y: between(REACH.up, REACH.down) };
        nextGlance = between(1.4, 3.6);
      }
      const enjoying = itch > SCRATCHES && itch < CAUGHT;
      const caught = itch >= CAUGHT && itch < HIDES;
      if (nextBlink <= 0) {
        if (!enjoying && !caught) blink = 0.13;
        // Now and then a quick double blink.
        nextBlink = Math.random() < 0.18 ? 0.32 : between(2.2, 5.2);
      }

      // Eyes: the scratch first, then the mouse, then wherever they wander.
      let to = glance;
      if (itch >= 0) {
        to = itch < SCRATCHES ? AT_ITCH : enjoying ? BLISS : itch < INNOCENT_FROM ? AT_YOU : INNOCENT;
      } else if (pointer) {
        const dx = pointer.x - GAZE.x;
        const dy = pointer.y - GAZE.y;
        const far = Math.hypot(dx, dy) || 1;
        const pull = Math.min(far / 110, 1);
        const px = (dx / far) * pull;
        const py = (dy / far) * pull;
        to = {
          x: AT_YOU.x + px * (px < 0 ? AT_YOU.x - REACH.left : REACH.right - AT_YOU.x),
          y: AT_YOU.y + py * (py < 0 ? AT_YOU.y - REACH.up : REACH.down - AT_YOU.y),
        };
      }
      // Eyes jump rather than glide.
      look.x += (to.x - look.x) * ease(16);
      look.y += (to.y - look.y) * ease(16);
      shut += ((blink > 0 ? 1 : enjoying ? 0.5 : 0) - shut) * ease(blink > 0 || !enjoying ? 36 : 7);
      under += ((blink > 0 ? 1 : enjoying ? 0.75 : 0) - under) * ease(blink > 0 || !enjoying ? 36 : 7);

      // The hand: out and around to the back, then home again, faster.
      const out = itch < 0 ? 0 : itch < HIDES ? smooth((itch - REACHES) / (SCRATCHES - REACHES)) : 1 - smooth((itch - HIDES) / 0.32);
      const burst = BURSTS.some(([from, until]) => itch >= from && itch < until);
      const rub = burst ? Math.sin(itch * Math.PI * 2 * 5.5) : 0;
      const wrist = {
        x: (1 - out) ** 2 * WRIST.x + 2 * out * (1 - out) * AROUND.x + out ** 2 * ITCH.x - rub * 1.4,
        y: (1 - out) ** 2 * WRIST.y + 2 * out * (1 - out) * AROUND.y + out ** 2 * ITCH.y + rub * 3.4,
      };

      // The body leans into it, and breathes the rest of the time.
      sway += ((enjoying ? -4 : caught ? -2.5 : Math.sin(t * 0.7) * 0.7) + rub * 0.5 - sway) * ease(7);
      push += ((itch >= SCRATCHES && itch < HIDES ? 3 : 0) - push) * ease(7);
      perk += ((caught ? 1 : 0) - perk) * ease(18);
      lampSpeed += (-lamp * 26 - lampSpeed * 1.5 + Math.sin(t * 1.9) * 16 + sway * 9) * dt;
      lamp = clamp(lamp + lampSpeed * dt, -16, 16);

      return frame({
        sway,
        push,
        lift: 0.9 + Math.sin(t * 2.1) * 0.9,
        lamp,
        perkL: Math.sin(t * 1.7) * 2.5 + Math.sin(t * 0.6) * 2 + perk * 9,
        perkR: Math.sin(t * 1.5 + 1) * 2.5 + Math.sin(t * 0.8) * 2 - perk * 7,
        wrist,
        handTurn: ITCH.turn * out + rub * 15,
        look,
        shut,
        under,
        behind: out > 0.5,
        lines: burst ? 0.45 + 0.55 * Math.abs(rub) : 0,
      });
    },
  };
}
