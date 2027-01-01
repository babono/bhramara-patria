import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import { getToolSections, type ToolLink } from "@/lib/notion";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { LINK_ACTION, linkIcon, sectionIcon } from "@/lib/icons";

export const metadata: Metadata = {
  title: "Tools",
  description: "Satu pintu untuk kebutuhan studi keluarga Bhramara Patria — jurnal akademik, panduan LPDP, template dokumen, dan tautan penting.",
};

const JOURNAL_SOURCES = [
  { label: "Google Scholar", url: "https://scholar.google.com" },
  { label: "DOAJ", url: "https://doaj.org" },
  { label: "Garuda", url: "https://garuda.kemdikbud.go.id" },
  { label: "e-Resources Perpusnas", url: "https://www.perpusnas.go.id" },
];

function ToolRow({ link, dark }: { link: ToolLink; dark?: boolean }) {
  const rowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 14,
    minHeight: 48,
    borderTop: dark ? "1px solid rgba(251,239,216,.14)" : "1px solid rgba(74,29,34,.08)",
    textDecoration: "none",
  };
  const labelStyle: React.CSSProperties = { flex: 1, fontSize: 15, fontWeight: 600, color: dark ? "#FBEFD8" : "#2A211E" };
  const content = (
    <>
      <Icon icon={linkIcon(link.title)} size={17} style={{ color: dark ? "#F2C879" : "#8E343A" }} />
      <span style={labelStyle}>{link.title}</span>
      <Icon icon={LINK_ACTION[link.linkType]} size={13} style={{ color: dark ? "rgba(251,239,216,.6)" : "#A85820" }} />
    </>
  );
  if (link.url.startsWith("/")) {
    return <Link href={link.url} style={rowStyle}>{content}</Link>;
  }
  return (
    <a href={link.url} target={link.url === "#" ? undefined : "_blank"} rel="noopener" style={rowStyle}>
      {content}
    </a>
  );
}

export default async function ToolsPage() {
  const sections = await getToolSections();

  return (
    <div style={{ background: "#FBF5EA", color: "#2A211E", minHeight: "100vh" }}>
      <PageHero active="/tools" label="Tools & resources" title="Bekal untuk perjalananmu">
        Satu pintu untuk kebutuhan studi keluarga Bhramara Patria — dari jurnal akademik, panduan LPDP, template dokumen, hingga tautan penting.
      </PageHero>

      <div className="shell" style={{ paddingTop: 46, paddingBottom: 80 }}>
        {/* FEATURED: JOURNAL ACCESS */}
        <div style={{ position: "relative", background: "linear-gradient(150deg,#FFFDF8,#F6E8CF)", border: "1px solid rgba(74,29,34,.10)", borderRadius: 24, padding: "42px 46px", boxShadow: "0 16px 44px rgba(74,29,34,.10)", overflow: "hidden", marginBottom: 46 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#8E343A", color: "#FBEFD8", fontSize: 13, fontWeight: 700, padding: "6px 13px", borderRadius: 100, marginBottom: 18 }}>
            Alat unggulan
          </div>
          <h2 className="font-display" style={{ fontWeight: 800, fontSize: "clamp(24px, 3vw, 30px)", lineHeight: 1.12, color: "#2A211E", margin: "0 0 10px", maxWidth: 600 }}>
            Akses &amp; unduh jurnal akademik
          </h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 26px", maxWidth: 620 }}>
            Cari paper, artikel, dan jurnal dari basis data terpercaya. Telusuri sekali, lalu lanjutkan ke sumber resmi untuk mengunduh secara legal.
          </p>
          <form action="https://scholar.google.com/scholar" method="get" target="_blank" style={{ display: "flex", gap: 12, maxWidth: 680, marginBottom: 22, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220, display: "flex", alignItems: "center", gap: 12, background: "#FFFDF8", border: "1px solid rgba(74,29,34,.16)", borderRadius: 12, padding: "14px 18px" }}>
              <Icon icon={faMagnifyingGlass} size={17} style={{ color: "#8E343A" }} />
              <input name="q" type="text" placeholder="Cari judul, DOI, atau nama penulis…" style={{ border: "none", outline: "none", background: "transparent", fontFamily: "inherit", fontSize: 15, color: "#2A211E", width: "100%" }} />
            </div>
            <button type="submit" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E2641F", color: "#fff", fontWeight: 700, fontSize: 15, padding: "14px 26px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              Cari &amp; Unduh
            </button>
          </form>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#8a6a3a" }}>Sumber resmi:</span>
            {JOURNAL_SOURCES.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener" style={{ fontSize: 13, fontWeight: 600, color: "#8E343A", background: "#fff", border: "1px solid rgba(74,29,34,.14)", padding: "8px 15px", borderRadius: 100, textDecoration: "none" }}>
                {s.label}
              </a>
            ))}
          </div>
        </div>

        {/* RESOURCE SECTIONS */}
        <div className="grid-2" style={{ gap: 24 }}>
          {sections.map((section) => {
            const dark = section.title.toLowerCase().includes("komunitas");
            if (dark) {
              return (
                <div key={section.title} style={{ background: "#5E2329", borderRadius: 22, padding: "34px 36px", color: "#FBEFD8", position: "relative", overflow: "hidden" }}>
                  <div className="bloom bloom-card" aria-hidden />
                  <div style={{ position: "relative" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
                      <Icon icon={sectionIcon(section.title)} size={26} style={{ color: "#F2C879" }} />
                      <h3 className="font-display" style={{ fontWeight: 800, fontSize: 23, color: "#FBEFD8", margin: 0 }}>{section.title}</h3>
                    </div>
                    <p style={{ fontSize: 16, lineHeight: 1.6, color: "rgba(251,239,216,.78)", margin: "0 0 20px" }}>{section.description}</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {section.links.map((link) => (
                        <ToolRow key={link.id} link={link} dark />
                      ))}
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div key={section.title} style={{ background: "#FFFDF8", border: "1px solid rgba(74,29,34,.10)", borderRadius: 22, padding: "34px 36px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
                  <Icon icon={sectionIcon(section.title)} size={26} style={{ color: "#C9822B" }} />
                  <h3 className="font-display" style={{ fontWeight: 800, fontSize: 23, color: "#8E343A", margin: 0 }}>{section.title}</h3>
                </div>
                <p style={{ fontSize: 16, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 20px" }}>{section.description}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {section.links.map((link) => (
                    <ToolRow key={link.id} link={link} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
