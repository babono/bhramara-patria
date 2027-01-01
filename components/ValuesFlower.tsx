"use client";

import { useEffect, useId, useState } from "react";
import { BEE, PETALS } from "@/lib/bhramara-mark";
import { LPDP_VALUES } from "@/lib/values";
import { BeeArt, MarkDefs, PetalArt } from "@/components/BhramaraMark";

// Where the bee perches: just off the tip of each petal, nose toward the heart.
// Angles keep increasing so it always turns the short way round.
const PERCHES = [
  { x: 1208, y: 451, angle: 161 },
  { x: 1168, y: 1050, angle: 222 },
  { x: 239, y: 1141, angle: 312 },
  { x: 5, y: 407, angle: 377 },
  { x: 409, y: 34, angle: 424 },
];
// Middle of each petal, for a generous tap target.
const CENTERS = [
  [893, 572],
  [872, 838],
  [506, 846],
  [398, 556],
  [590, 356],
];
const SEAT = { x: BEE.seat.x, y: BEE.seat.y, angle: BEE.seat.angle + 360 };

// Direction each petal leans when chosen: away from the heart.
const LEAN = [
  [24, -11],
  [21, 16],
  [-17, 21],
  [-25, -7],
  [-13, -24],
];

export default function ValuesFlower() {
  const id = useId();
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [seated, setSeated] = useState(false);

  const complete = opened.size === PETALS.length;

  // Once every value has been visited the bee takes its place, completing the logo.
  useEffect(() => {
    if (!complete || seated) return;
    const t = window.setTimeout(() => setSeated(true), 1500);
    return () => window.clearTimeout(t);
  }, [complete, seated, active]);

  function choose(i: number) {
    setActive(i);
    setSeated(false);
    setOpened((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }

  const spot = seated ? SEAT : PERCHES[active];

  return (
    <div className="values">
      <div className="values-art">
        <svg viewBox="-60 -40 1330 1270" className="values-svg" aria-hidden>
          <MarkDefs id={id} />
          <circle className={`values-glow${complete ? " is-on" : ""}`} cx="690" cy="620" r="560" fill={`url(#${id}-glow)`} />
          <radialGradient id={`${id}-glow`}>
            <stop stopColor="#FDAF40" stopOpacity=".42" />
            <stop offset="1" stopColor="#FDAF40" stopOpacity="0" />
          </radialGradient>
          {PETALS.map((p, i) => (
            <g
              key={p.color}
              className="values-petal"
              onClick={() => choose(i)}
              style={{ translate: i === active && !seated ? `${LEAN[i][0]}px ${LEAN[i][1]}px` : "0px 0px" }}
            >
              <path className="values-petal-idle" d={p.d} />
              <g className={`values-petal-color${opened.has(i) ? " is-open" : ""}`}>
                <PetalArt id={id} index={i} />
              </g>
              <circle className="values-petal-hit" cx={CENTERS[i][0]} cy={CENTERS[i][1]} r="130" />
            </g>
          ))}
          {/* x and y ease differently, which bends the flight into an arc */}
          <g className="values-bee-x" style={{ transform: `translateX(${spot.x}px)` }}>
            <g className="values-bee-y" style={{ transform: `translateY(${spot.y}px)` }}>
              <g className="values-bee-turn" style={{ transform: `rotate(${spot.angle}deg) scale(${seated ? 1 : 0.62})` }}>
                <g key={`${active}-${seated}`} className="values-bee-flutter">
                  <BeeArt />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div>
        <ul className="values-list">
          {LPDP_VALUES.map((v, i) => {
            const on = i === active;
            return (
              <li key={v.title} className={on ? "is-active" : undefined}>
                <button type="button" aria-expanded={on} aria-controls={`${id}-v${i}`} onClick={() => choose(i)}>
                  <span className={`values-dot${opened.has(i) ? " is-open" : ""}`} style={{ color: PETALS[i].color }} aria-hidden />
                  <span className="font-display">{v.title}</span>
                </button>
                <div id={`${id}-v${i}`} className="values-desc" inert={!on}>
                  <p>{v.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="values-note" aria-live="polite">
          {complete ? "Kelima nilai mekar. Siap mengabdi untuk Indonesia." : "Pilih sebuah nilai dan lihat kelopaknya mekar."}
        </p>
      </div>
    </div>
  );
}
