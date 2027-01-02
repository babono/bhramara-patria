"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { ART, createStandingAra, EYES, FRONT, PIECES, RESTING, SHEET, SHIRT, type Frame } from "@/lib/ara-stand";

function Piece({ name }: { name: keyof typeof PIECES }) {
  const { at: [x, y, w, h], from: [sx, sy] } = PIECES[name];
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${sx} ${sy} ${w * SHEET.scale} ${h * SHEET.scale}`}>
      <image href={SHEET.src} width={SHEET.w} height={SHEET.h} />
    </svg>
  );
}

type Moved = Exclude<keyof Frame, "lines" | "behind">;

/** A group that lib/ara-stand.ts moves. */
function Part({ name, children }: { name: Moved; children: ReactNode }) {
  return <g data-part={name} transform={RESTING[name]}>{children}</g>;
}

function Eye({ side, id }: { side: "L" | "R"; id: string }) {
  const { x, pupil: [px, py] } = EYES[side];
  return (
    <g clipPath={`url(#${id}-eye${side})`}>
      {/* The right eye stands in front of the left one and its pupil. */}
      {side === "R" && <Piece name="body" />}
      <Part name="pupils">
        <ellipse cx={px} cy={py} rx="10.6" ry="13.4" fill="#232323" />
        <circle cx={px - 7} cy={py + 2.5} r="1.9" fill="#fff" />
      </Part>
      <Part name={`under${side}`}>
        <g transform={`translate(${x} 0)`}>
          <g clipPath={`url(#${id}-under)`}><g transform="translate(0 -10)"><Piece name="skin" /></g></g>
        </g>
      </Part>
      <Part name={`lid${side}`}>
        <g transform={`translate(${x} 0)`}>
          <g clipPath={`url(#${id}-lid)`}><g transform="translate(0 -70)"><Piece name="skin" /></g></g>
          <path d="M-2 -6Q31 8 64 -6" fill="none" stroke="#6b4022" strokeWidth="2.2" />
        </g>
      </Part>
    </g>
  );
}

/** Ara on the spot: looking about, blinking, swinging the lantern, and now and then
 *  scratching where a mascot should not. Eyes follow the mouse. */
export default function AraStanding() {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ara = createStandingAra();
    const parts = [...svg.querySelectorAll<SVGGElement>("[data-part]")].map((el) => [el, el.dataset.part as Moved] as const);
    const front = svg.querySelector<SVGGElement>("[data-front]");
    const lines = svg.querySelector<SVGGElement>("[data-lines]");
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let target = null;
      if (pointer) {
        const box = svg.getBoundingClientRect();
        target = { x: ((pointer.x - box.left) / box.width) * ART.w, y: ((pointer.y - box.top) / box.height) * ART.h };
      }
      const pose = ara.step(dt, now / 1000, target);
      for (const [el, name] of parts) el.setAttribute("transform", pose[name]);
      front?.setAttribute("display", pose.behind ? "inline" : "none");
      lines?.setAttribute("opacity", pose.lines.toFixed(2));
      raf = requestAnimationFrame(step);
    };

    // Only move while on screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    onScreen.observe(svg);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      pointer = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      onScreen.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <svg ref={ref} className="ara-standing" viewBox={`0 0 ${ART.w} ${ART.h}`} role="img" aria-label="Maskot Ara">
      <defs>
        <clipPath id={`${id}-eyeL`}><path d={EYES.L.shape} /></clipPath>
        <clipPath id={`${id}-eyeR`}><path d={EYES.R.shape} /></clipPath>
        <clipPath id={`${id}-shirt`}><path d={SHIRT} /></clipPath>
        <clipPath id={`${id}-front`}><path d={FRONT} /></clipPath>
        <clipPath id={`${id}-lid`}><path d="M-2 -76H64V-6Q31 8 -2 -6Z" /></clipPath>
        <clipPath id={`${id}-under`}><path d="M-2 -6Q31 8 64 -6V60H-2Z" /></clipPath>
      </defs>
      <Piece name="legs" />
      <Part name="body">
        <Part name="lantern"><Piece name="lantern" /></Part>
        <Part name="antennaL"><Piece name="antennaL" /></Part>
        <Part name="antennaR"><Piece name="antennaR" /></Part>
        <Piece name="body" />
        <Part name="upperArm"><Piece name="upperArm" /></Part>
        <g clipPath={`url(#${id}-shirt)`}><Piece name="body" /></g>
        <Eye side="L" id={id} />
        <Eye side="R" id={id} />
        <Part name="foreArm"><Piece name="foreArm" /></Part>
        <Part name="hand"><Piece name="hand" /></Part>
        <g data-front display="none" clipPath={`url(#${id}-front)`}><Piece name="body" /></g>
        <g data-lines opacity="0" fill="none" stroke="#8e343a" strokeWidth="2.4" strokeLinecap="round">
          <path d="M223 249Q229 246 233 241M225 259Q232 259 238 257M222 269Q228 272 232 277" />
        </g>
      </Part>
    </svg>
  );
}
