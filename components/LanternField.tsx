"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { preload } from "react-dom";
import { createFace, GAZE, RESTING_FACE, type Face } from "@/lib/ara-face";
import { ART, createRig, FINGERTIP, JOINTS, PIECES, SHEET, type Piece as PieceSpec } from "@/lib/ara-rig";

const HEADER = 76;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const pct = (v: number) => `${v * 100}%`;

/** One piece of Ara, placed where it sits in the drawing and hinged at its joint. */
function Piece({ name, at: [x, y, w, h], from: [sx, sy, sw, sh], origin }: PieceSpec) {
  const hinge = origin ?? JOINTS.find((j) => j.name === name)?.pivot;
  return (
    <i
      className="ara-piece"
      data-piece={name}
      style={{
        left: pct(x / ART.w),
        top: pct(y / ART.h),
        width: pct(w / ART.w),
        height: pct(h / ART.h),
        backgroundImage: `url(${SHEET.src})`,
        backgroundSize: `${pct(SHEET.w / sw)} ${pct(SHEET.h / sh)}`,
        backgroundPosition: `${pct(sx / (SHEET.w - sw))} ${pct(sy / (SHEET.h - sh))}`,
        transformOrigin: hinge && `${pct((hinge[0] - x) / w)} ${pct((hinge[1] - y) / h)}`,
        ...RESTING_FACE[name as keyof Face],
      }}
    />
  );
}

/** Ara's place in the hero layout. LanternField flies the inner element from here. */
export function AraPerch() {
  preload(SHEET.src, { as: "image", fetchPriority: "high" });
  return (
    <div className="ara-perch" data-ara-perch>
      <div className="ara-flyer" data-ara-flyer role="img" aria-label="Maskot Ara membawa lentera">
        {PIECES.map((piece) => (
          <Piece key={piece.name} {...piece} />
        ))}
        <i className="ara-halo" data-ara-halo />
      </div>
    </div>
  );
}

/** Maroon hero lit only by Ara's lantern. Ara flies to touch the mouse pointer
 *  with the raised finger, without crossing the copy (`data-ara-avoid`). Arms,
 *  legs and lantern swing from their joints, the eyes follow the pointer, and the light, which reveals the
 *  flower drawn in the dark, is always cast from the swinging flame. */
export default function LanternField({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = ref.current;
    const perch = field?.querySelector<HTMLElement>("[data-ara-perch]");
    const flyer = field?.querySelector<HTMLElement>("[data-ara-flyer]");
    const halo = field?.querySelector<HTMLElement>("[data-ara-halo]");
    if (!field || !perch || !flyer || !halo) return;

    const rig = createRig();
    const face = createFace();
    const features = (Object.keys(RESTING_FACE) as (keyof Face)[]).map((name) => [name, flyer.querySelector<HTMLElement>(`[data-piece="${name}"]`)] as const);
    const limbs = JOINTS.map((j) => flyer.querySelector<HTMLElement>(`[data-piece="${j.name}"]`));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Layout, measured only on resize: Ara's resting centre, size and limits.
    const box = { x: 0, y: 0, w: 0, h: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
    // Flight state: offset from rest, velocity, and where the pointer is.
    const pos = { x: 0, y: 0, vx: 0, vy: 0 };
    let pointer: { x: number; y: number } | null = null;
    let calm = 1;
    let raf = 0;
    let last = 0;

    const measure = () => {
      const f = field.getBoundingClientRect();
      const p = perch.getBoundingClientRect();
      const copy = field.querySelector("[data-ara-avoid]")?.getBoundingClientRect();
      box.w = p.width;
      box.h = p.height;
      box.x = p.left - f.left + p.width / 2;
      box.y = p.top - f.top + p.height / 2;
      const copyEdge = copy && copy.right < p.left ? copy.right - f.left + 24 : 0;
      box.minX = Math.min(copyEdge + p.width / 2, box.x);
      box.maxX = f.width - p.width / 2 - 12;
      box.minY = Math.min(HEADER + p.height / 2 - 20, box.y);
      box.maxY = f.height - p.height / 2 - 8;
      field.style.setProperty("--field-w", `${f.width}px`);
      field.style.setProperty("--field-h", `${f.height}px`);
    };

    const draw = (bobX: number, bobY: number, tilt: number) => {
      const x = pos.x + bobX;
      const y = pos.y + bobY;
      flyer.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg)`;
      const scale = box.w / ART.w;
      rig.poses.forEach((pose, i) => {
        const [px, py] = JOINTS[i].pivot;
        if (limbs[i]) limbs[i].style.transform = `translate3d(${(pose.x - px) * scale}px, ${(pose.y - py) * scale}px, 0) rotate(${pose.angle}rad)`;
      });
      // The light follows the flame: where it hangs on Ara, then Ara's own tilt.
      const flame = rig.flame();
      halo.style.transform = `translate3d(${flame.x * scale}px, ${flame.y * scale}px, 0)`;
      const a = (tilt * Math.PI) / 180;
      const fx = flame.x * scale - box.w / 2;
      const fy = flame.y * scale - box.h / 2;
      field.style.setProperty("--flame-x", `${box.x + x + fx * Math.cos(a) - fy * Math.sin(a)}px`);
      field.style.setProperty("--flame-y", `${box.y + y + fx * Math.sin(a) + fy * Math.cos(a)}px`);
    };

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let gx = 0;
      let gy = 0;
      if (pointer) {
        // Bring the fingertip, not Ara's middle, to the pointer.
        gx = clamp(pointer.x - (FINGERTIP.x / ART.w - 0.5) * box.w, box.minX, box.maxX) - box.x;
        gy = clamp(pointer.y - (FINGERTIP.y / ART.h - 0.5) * box.h, box.minY, box.maxY) - box.y;
      }
      const ax = (gx - pos.x) * 22 - pos.vx * 7.5;
      const ay = (gy - pos.y) * 22 - pos.vy * 7.5;
      pos.vx += ax * dt;
      pos.vy += ay * dt;
      pos.x += pos.vx * dt;
      pos.y += pos.vy * dt;
      const t = now / 1000;
      // Hover more steadily while pointing at something.
      calm += ((pointer ? 0.35 : 1) - calm) * Math.min(dt * 3, 1);
      const tilt = clamp(pos.vx * 0.022, -13, 13) + Math.sin(t * 0.95) * 1.6 * calm;
      rig.step(dt, t, { vx: pos.vx, vy: pos.vy, ax, ay, tilt: (tilt * Math.PI) / 180 });
      const scale = box.w / ART.w;
      const target = pointer && {
        x: (pointer.x - box.x - pos.x) / scale + ART.w / 2 - GAZE.x,
        y: (pointer.y - box.y - pos.y) / scale + ART.h / 2 - GAZE.y,
      };
      const look = face.step(dt, target, Math.hypot(pos.vx, pos.vy));
      for (const [name, el] of features) if (el) Object.assign(el.style, look[name]);
      draw(Math.sin(t * 0.8) * 4 * calm, Math.sin(t * 1.25) * 9 * calm, tilt);
      raf = requestAnimationFrame(step);
    };

    measure();
    draw(0, 0, 0);
    field.dataset.lit = "";

    const resize = new ResizeObserver(() => {
      measure();
      if (still) draw(0, 0, 0);
    });
    resize.observe(field);
    if (still) return () => resize.disconnect();

    // Only fly while the hero is on screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    });
    onScreen.observe(field);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const f = field.getBoundingClientRect();
      pointer = { x: e.clientX - f.left, y: e.clientY - f.top };
    };
    const onLeave = () => {
      pointer = null;
    };
    field.addEventListener("pointermove", onMove);
    field.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      onScreen.disconnect();
      field.removeEventListener("pointermove", onMove);
      field.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="lantern">
      <div className="lantern-bloom" aria-hidden />
      <div className="lantern-glow" aria-hidden />
      <div className="lantern-beam" aria-hidden>
        <div className="lantern-bloom lantern-bloom-lit" />
      </div>
      {children}
    </div>
  );
}
