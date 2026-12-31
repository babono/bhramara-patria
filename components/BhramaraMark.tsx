import { BEE, PETALS } from "@/lib/bhramara-mark";

/** Gradients and clips for the petal shadows. Render once inside each <svg>;
 *  `id` keeps several marks on one page from sharing definitions. */
export function MarkDefs({ id }: { id: string }) {
  return (
    <defs>
      {PETALS.map((p, i) => (
        <g key={p.color}>
          <linearGradient
            id={`${id}-shade-${i}`}
            gradientUnits="userSpaceOnUse"
            x1={p.shade.from[0]}
            y1={p.shade.from[1]}
            x2={p.shade.to[0]}
            y2={p.shade.to[1]}
          >
            <stop stopColor={p.color} />
            <stop offset="1" stopColor={p.shade.dark} />
          </linearGradient>
          <clipPath id={`${id}-clip-${i}`}>
            <path d={p.shade.clip} />
          </clipPath>
        </g>
      ))}
    </defs>
  );
}

export function PetalArt({ id, index }: { id: string; index: number }) {
  const p = PETALS[index];
  return (
    <>
      <path d={p.d} fill={p.color} />
      <path d={p.d} fill={`url(#${id}-shade-${index})`} clipPath={`url(#${id}-clip-${index})`} />
    </>
  );
}

/** The bee, centred on the origin and facing right, so a parent can fly it. */
export function BeeArt() {
  return (
    <>
      <g className="bee-wings">
        <ellipse cx="-14" cy="-92" rx="50" ry="74" />
        <ellipse cx="-14" cy="92" rx="50" ry="74" />
      </g>
      <g transform={`rotate(${-BEE.seat.angle}) translate(${-BEE.seat.x} ${-BEE.seat.y})`}>
        <path d={BEE.body} fill={BEE.bodyColor} />
        {BEE.stripes.map((d) => (
          <path key={d} d={d} fill={BEE.stripeColor} />
        ))}
      </g>
    </>
  );
}

/** A single petal, cropped to its own bounds. */
export function PetalIcon({ index, size = 44 }: { index: number; size?: number }) {
  const [x0, y0, x1, y1] = PETALS[index].bbox;
  return (
    <svg width={size} height={size} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} aria-hidden>
      <path d={PETALS[index].d} fill={PETALS[index].color} />
    </svg>
  );
}
