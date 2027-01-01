"use client";

import { useEffect, useRef, useState } from "react";
import { BEE } from "@/lib/bhramara-mark";
import { BeeArt } from "@/components/BhramaraMark";

/** Calls `play` when the icon first scrolls into view and whenever its card is hovered. */
function usePlay(ref: React.RefObject<SVGSVGElement | null>, play: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = el.closest("[data-name-card]");
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        play();
      },
      { threshold: 1, rootMargin: "-80px 0px" },
    );
    seen.observe(el);
    card?.addEventListener("pointerenter", play);
    return () => {
      seen.disconnect();
      card?.removeEventListener("pointerenter", play);
    };
  }, [ref, play]);
}

// Leaves and returns on the same heading, so take-off and landing are seamless.
const LOOP = "M0 0C190 -133 520 -330 860 -270C1130 -220 1120 20 860 46C600 72 180 130 -70 98C-190 82 -110 77 0 0";

/** The winged bee from the welcome flight: hovers in place, then flies a loop. */
export function FlyingBee() {
  const ref = useRef<SVGSVGElement>(null);
  const [flying, setFlying] = useState(false);
  const [play] = useState(() => () => setFlying(true));
  usePlay(ref, play);

  return (
    <svg ref={ref} className={`name-bee${flying ? " is-flying" : ""}`} width="68" height="68" viewBox="-200 -200 400 400" aria-hidden>
      <mask id="name-bee-trail" maskUnits="userSpaceOnUse" x="-300" y="-400" width="1500" height="800">
        <path className="name-bee-reveal" d={LOOP} pathLength={1} />
      </mask>
      <path className="name-bee-trail" d={LOOP} mask="url(#name-bee-trail)" />
      <g
        className="name-bee-body"
        style={{ offsetPath: `path("${LOOP}")` }}
        onAnimationEnd={(e) => e.animationName === "beeLoop" && setFlying(false)}
      >
        <g className="name-bee-bob">
          <BeeArt />
        </g>
      </g>
    </svg>
  );
}

// ---- Flag -----------------------------------------------------------------
const CLOTH = { x: 13, y: 7, w: 49, h: 33 };
// Gold bands as [start, end] along the cloth, echoing the bee's three stripes.
const BANDS = [
  [0.2, 0.36],
  [0.52, 0.68],
  [0.84, 1],
];
const STEPS = 14;

/** A point on the cloth (u along, v down). The ripple grows away from the pole. */
function clothPoint(u: number, v: number, time: number, wind: number) {
  const ripple = Math.sin(u * 5.6 - time * 3.4 + v * 0.5) * u ** 0.7 * wind;
  return `${(CLOTH.x + u * CLOTH.w - Math.abs(ripple) * 0.25).toFixed(1)} ${(CLOTH.y + v * CLOTH.h + ripple).toFixed(1)}`;
}

/** Outline of the cloth between two positions; the sides bow like the bee's stripes. */
function clothShape(from: number, to: number, time: number, wind: number) {
  const pts: string[] = [];
  const bow = (u: number, v: number) => (u === 0 ? 0 : u + Math.sin(v * Math.PI) * 0.07 - 0.07);
  const edge = (f: (k: number) => [number, number]) => {
    for (let i = 0; i <= STEPS; i++) pts.push(clothPoint(...f(i / STEPS), time, wind));
  };
  edge((k) => [bow(from, 0) + (bow(to, 0) - bow(from, 0)) * k, 0]);
  edge((k) => [bow(to, k), k]);
  edge((k) => [bow(to, 1) + (bow(from, 1) - bow(to, 1)) * k, 1]);
  edge((k) => [bow(from, 1 - k), 1 - k]);
  return `M${pts.join("L")}Z`;
}

const shapes = (time: number, wind: number) => [
  clothShape(0, 1, time, wind),
  ...BANDS.map(([a, b]) => clothShape(a, b, time, wind)),
];
const BREEZE = 2.1;
const GUST = 4.6;
const AT_REST = shapes(0.6, BREEZE);

/** A flag in the bee's own colours. A gust passes through when it plays. */
export function BeeFlag() {
  const ref = useRef<SVGSVGElement>(null);
  const gustUntil = useRef(0);
  const [play] = useState(() => () => {
    gustUntil.current = performance.now() + 1600;
  });
  usePlay(ref, play);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = el.querySelectorAll<SVGPathElement>("[data-cloth]");
    let raf = 0;
    let last = 0;
    let time = 0.6;
    let wind = BREEZE;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      wind += ((now < gustUntil.current ? GUST : BREEZE) - wind) * Math.min(1, dt * 3.5);
      time += dt * (0.55 + wind * 0.2);
      shapes(time, wind).forEach((d, i) => paths[i].setAttribute("d", d));
      raf = requestAnimationFrame(step);
    };
    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    });
    onScreen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      onScreen.disconnect();
    };
  }, []);

  return (
    <svg ref={ref} className="name-flag" width="68" height="68" viewBox="0 0 68 68" aria-hidden>
      {AT_REST.map((d, i) => (
        <path key={i} data-cloth d={d} fill={i === 0 ? BEE.bodyColor : BEE.stripeColor} />
      ))}
      <path d="M11 6V64" stroke={BEE.bodyColor} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="11" cy="5" r="4.2" fill={BEE.stripeColor} />
    </svg>
  );
}
