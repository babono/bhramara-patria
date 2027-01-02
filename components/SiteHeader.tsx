"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import SiteLogo from "@/components/SiteLogo";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/pk-236", label: "PK-236" },
  { href: "/awardee", label: "Awardee" },
  { href: "/blog", label: "Blog" },
  { href: "/kontak", label: "Kontak" },
] as const;

const isScrolled = () => window.scrollY > 12;
function onScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export default function SiteHeader({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(onScroll, isScrolled, () => false);

  const links = NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={item.href === active ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {item.label}
    </Link>
  ));

  return (
    <>
      <header className={`site-header${scrolled || open ? " is-raised" : ""}`}>
        <div className="shell site-header-row">
          <SiteLogo />
          <nav className="site-nav" aria-label="Utama">{links}</nav>
          <button
            type="button"
            className="site-nav-toggle press"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <Icon icon={open ? faXmark : faBars} size={19} />
          </button>
        </div>
        <nav id="mobile-nav" className={`mobile-nav shell${open ? " open" : ""}`} aria-label="Utama (seluler)">{links}</nav>
      </header>
      <div className="site-header-space" aria-hidden />
    </>
  );
}
