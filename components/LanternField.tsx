"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";

// The flame's position within ara-lantern.png, as a fraction of its size.
const FLAME = { x: 0.79, y: 0.585 };
const HEADER = 76;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** Ara's place in the hero layout. LanternField flies the inner element from here. */
export function AraPerch() {
  return (
    <div className="ara-perch" data-ara-perch>
      <div className="ara-flyer" data-ara-flyer>
        <Image src="/assets/ara-lantern.png" alt="Maskot Ara membawa lentera" width={433} height={663} preload style={{ width: "100%", height: "auto", display: "block" }} />
      </div>
    </div>
  );
}

/** Maroon hero lit only by Ara's lantern. Ara carries the flame toward the mouse
 *  pointer without crossing the copy (`data-ara-avoid`), and the light, which
 *  reveals the flower drawn in the dark, is always cast from the flame itself. */
export default function LanternField({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = ref.current;
    const perch = field?.querySelector<HTMLElement>("[data-ara-perch]");
    const flyer = field?.querySelector<HTMLElement>("[data-ara-flyer]");
    if (!field || !perch || !flyer) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Layout, measured only on resize: Ara's resting centre, size and limits.
    const box = { x: 0, y: 0, w: 0, h: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
    // Flight state: offset from rest, velocity, and where the pointer is.
    const pos = { x: 0, y: 0, vx: 0, vy: 0 };
    let pointer: { x: number; y: number } | null = null;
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
      // Swing the flame around Ara's centre by the same tilt.
      const a = (tilt * Math.PI) / 180;
      const fx = (FLAME.x - 0.5) * box.w;
      const fy = (FLAME.y - 0.5) * box.h;
      field.style.setProperty("--flame-x", `${box.x + x + fx * Math.cos(a) - fy * Math.sin(a)}px`);
      field.style.setProperty("--flame-y", `${box.y + y + fx * Math.sin(a) + fy * Math.cos(a)}px`);
    };

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let gx = 0;
      let gy = 0;
      if (pointer) {
        // Bring the flame, not Ara's middle, to the pointer.
        gx = clamp(pointer.x - (FLAME.x - 0.5) * box.w, box.minX, box.maxX) - box.x;
        gy = clamp(pointer.y - (FLAME.y - 0.5) * box.h, box.minY, box.maxY) - box.y;
      }
      pos.vx += ((gx - pos.x) * 22 - pos.vx * 7.5) * dt;
      pos.vy += ((gy - pos.y) * 22 - pos.vy * 7.5) * dt;
      pos.x += pos.vx * dt;
      pos.y += pos.vy * dt;
      const t = now / 1000;
      draw(Math.sin(t * 0.8) * 4, Math.sin(t * 1.25) * 9, clamp(pos.vx * 0.022, -13, 13) + Math.sin(t * 0.95) * 1.6);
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
