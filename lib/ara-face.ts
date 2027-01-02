/** Ara's expressions: where the eyes look, when they blink, and how wide the
 *  smile is. Lengths are in artwork pixels; transforms are in percent of each
 *  piece, so they hold at any size. */

/** Between the eyes, where the gaze starts from. */
export const GAZE = { x: 178, y: 166 };

type Look = { x: number; y: number };

// How far the pupils can travel from where they are drawn and stay in the eye.
const REACH = { left: -16, right: 2, up: -14, down: 5 };
const AHEAD: Look = { x: -5, y: -1 };
const PUPIL = { w: 32.48, h: 44.8 };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

export type FaceStyle = { transform?: string; opacity?: string };
export type Face = Record<"eyeL" | "pupilL" | "lidL" | "eyeR" | "pupilR" | "lidR" | "browL" | "browR" | "mouth", FaceStyle>;

/** `open`: 0 eyes shut, 1 open. `smile`: about 0.3 closed lips, 1 the full grin. */
function pose(open: number, smile: number, look: Look): Face {
  const squeeze = `scaleY(${Math.max(open, 0.06).toFixed(3)})`;
  const gaze = `translate(${((look.x / PUPIL.w) * 100).toFixed(1)}%, ${((look.y / PUPIL.h) * 100).toFixed(1)}%)`;
  // The eyes show until nearly shut, then the lid lines take over.
  const opacity = open > 0.12 ? "1" : "0";
  const eye = { transform: squeeze, opacity };
  const pupil = { transform: `${squeeze} ${gaze}`, opacity };
  const lid = { opacity: clamp(1 - open * 3, 0, 1).toFixed(2) };
  const brow = { transform: `translateY(${((1 - open) * 28).toFixed(1)}%)` };
  return {
    eyeL: eye,
    pupilL: pupil,
    lidL: lid,
    eyeR: eye,
    pupilR: pupil,
    lidR: lid,
    browL: brow,
    browR: brow,
    // Squeezed across the mouth's own slant, so it closes into a smile line.
    mouth: { transform: `rotate(-18.4deg) scaleY(${smile.toFixed(3)}) rotate(18.4deg)` },
  };
}

/** The face before any script runs, and for people who prefer no motion. */
export const RESTING_FACE = pose(1, 1, AHEAD);

export function createFace() {
  let open = 1;
  let smile = 1;
  const look = { ...AHEAD };
  let glance = AHEAD;
  let mood = 0.7;
  // Countdowns in seconds.
  let nextGlance = 2;
  let nextBlink = 1.8;
  let blink = 0;

  return {
    /** `target`: the pointer relative to GAZE, or null. `speed`: flight in screen px/s. */
    step(dt: number, target: Look | null, speed: number): Face {
      nextGlance -= dt;
      nextBlink -= dt;
      blink -= dt;

      if (nextGlance <= 0) {
        glance = Math.random() < 0.45 ? AHEAD : { x: between(REACH.left, REACH.right), y: between(REACH.up, REACH.down) };
        mood = between(0.45, 0.95);
        nextGlance = between(1.4, 3.6);
      }
      if (nextBlink <= 0) {
        blink = 0.13;
        // Now and then a quick double blink.
        nextBlink = Math.random() < 0.18 ? 0.32 : between(2.2, 5.2);
      }

      const flying = speed > 260;
      const ease = (rate: number) => 1 - Math.exp(-rate * dt);
      open += ((blink > 0 ? 0 : 1) - open) * ease(38);
      smile += ((flying ? 1.04 : mood) - smile) * ease(flying ? 12 : 5);

      let to = glance;
      if (target) {
        const far = Math.hypot(target.x, target.y) || 1;
        const pull = Math.min(far / 130, 1);
        const dx = (target.x / far) * pull;
        const dy = (target.y / far) * pull;
        to = {
          x: AHEAD.x + dx * (dx < 0 ? AHEAD.x - REACH.left : REACH.right - AHEAD.x),
          y: AHEAD.y + dy * (dy < 0 ? AHEAD.y - REACH.up : REACH.down - AHEAD.y),
        };
      }
      // Eyes jump rather than glide.
      look.x += (to.x - look.x) * ease(16);
      look.y += (to.y - look.y) * ease(16);
      return pose(open, smile, look);
    },
  };
}
