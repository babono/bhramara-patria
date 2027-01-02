"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { BEE, PETALS } from "@/lib/bhramara-mark";
import { BeeArt, MarkDefs, PetalArt } from "@/components/BhramaraMark";

/** When the bee's lap reaches each petal, in ms. Goes with .logo-orbit in globals.css. */
const BLOOMS_AT = [440, 630, 820, 970, 1125];

/** The header logo. Still, until pointed at: then the bee flies one lap and the petals bloom behind it. */
export default function SiteLogo() {
  const [playing, setPlaying] = useState(false);

  // Once started it always finishes, so leaving early does not cut it off.
  function play() {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }

  return (
    <Link
      href="/"
      aria-label="Bhramara Patria — Beranda"
      className={`site-logo press${playing ? " is-playing" : ""}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && play()}
    >
      {/* Lockup in the coordinates of logo-bhramara-patria-colored.png */}
      <svg viewBox="96 247 1852 715" aria-hidden>
        <MarkDefs id="logo" />
        <g transform="translate(11 145) scale(.77)">
          {PETALS.map((p, i) => (
            <g key={p.color}>
              <path className="logo-petal-idle" d={p.d} />
              <g
                className="logo-petal"
                style={{ "--at": `${BLOOMS_AT[i]}ms` } as CSSProperties}
                onAnimationEnd={(e) => {
                  if (i === PETALS.length - 1 && e.animationName === "logoPetalOpen") setPlaying(false);
                }}
              >
                <PetalArt id="logo" index={i} />
              </g>
            </g>
          ))}
          <g className="logo-orbit">
            <g transform={`translate(${BEE.seat.x} ${BEE.seat.y}) rotate(${BEE.seat.angle})`}>
              <g className="logo-bee">
                <BeeArt />
              </g>
            </g>
          </g>
        </g>
        <image href="/assets/wordmark-bhramara-patria.png" x="926" y="272" width="1024" height="632" />
      </svg>
    </Link>
  );
}
