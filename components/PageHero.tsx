import type { ReactNode } from "react";
import SiteHeader from "@/components/SiteHeader";

/** The maroon banner shared by every inner page. One fixed height, so the
 *  content below never jumps when moving between tabs. */
export default function PageHero({ active, label, title, children }: { active: string; label: string; title: string; children: ReactNode }) {
  return (
    <div className="page-hero">
      <div className="bloom" aria-hidden />
      <SiteHeader active={active} />
      <div className="shell page-hero-copy">
        <div className="page-hero-label">{label}</div>
        <h1 className="font-display">{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}
