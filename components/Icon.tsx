import type { CSSProperties } from "react";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";

/** Inline Font Awesome Free glyph. Decorative: the text beside it carries the meaning. */
export default function Icon({ icon, size = 16, style }: { icon: IconDefinition; size?: number; style?: CSSProperties }) {
  const [width, height, , , path] = icon.icon;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={size * 1.25}
      height={size}
      fill="currentColor"
      aria-hidden
      style={{ flex: "none", ...style }}
    >
      {(Array.isArray(path) ? path : [path]).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
