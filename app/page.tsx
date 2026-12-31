import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LanternField, { AraPerch } from "@/components/LanternField";
import ValuesFlower from "@/components/ValuesFlower";
import AwardeeCardBody from "@/components/AwardeeCardBody";
import { getAwardees, getBlogPosts } from "@/lib/notion";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { categoryIcon, sectionIcon } from "@/lib/icons";

const STATS = [
  { value: "316", label: "Awardee Angkatan" },
  { value: "33", label: "Provinsi Asal" },
  { value: "12", label: "Negara Tujuan Studi" },
  { value: "5", label: "Nilai LPDP" },
];

const TOOL_TEASERS = [
  { title: "Akses Jurnal Akademik", desc: "Cari & unduh paper dari basis data jurnal internasional." },
  { title: "Panduan LPDP", desc: "Kewajiban awardee, pencairan dana, hingga pelaporan studi." },
  { title: "Template Dokumen", desc: "LoA, surat pernyataan, CV, dan berkas penting lainnya." },
  { title: "Tautan Penting", desc: "Visa, akomodasi, komunitas, dan info pra-keberangkatan." },
];

export default async function Beranda() {
  const [awardees, posts] = await Promise.all([getAwardees(), getBlogPosts()]);
  const teaserAwardees = awardees.slice(0, 4);
  const teaserPosts = posts.slice(0, 3);

  return (
    <div style={{ background: "#FBF5EA", color: "#2A211E", minHeight: "100vh" }}>
      {/* HERO + NAV */}
      <LanternField>
        <SiteHeader active="/" />

        <div className="shell" style={{ position: "relative", paddingTop: 62, paddingBottom: 88 }}>
          <div className="hero-grid" style={{ position: "relative", gap: 30 }}>
            <div>
              <h1 className="font-display" style={{ fontWeight: 800, fontSize: "clamp(38px, 5vw, 62px)", lineHeight: 1.04, letterSpacing: "-.015em", color: "#FBEFD8", margin: "0 0 22px" }}>
                Lentera Harapan,<br />Menyinari Jalan <span style={{ color: "#F2C879" }}>Pengabdian</span>
              </h1>
              <p data-ara-avoid style={{ fontSize: 18, lineHeight: 1.62, color: "rgba(251,239,216,.82)", maxWidth: 480, margin: "0 0 32px" }}>
                Tiga ratus enam belas jiwa <b style={{ color: "#FBEFD8" }}>Bhramara Patria</b> — terbang dari seluruh penjuru dunia, bergandengan tangan menyalakan pengabdian untuk Indonesia.
              </p>
              <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                <Link href="/awardee" className="btn btn-gold press">
                  Jelajahi awardee
                </Link>
                <Link href="/tentang" className="btn btn-ghost press">
                  Tentang angkatan
                </Link>
              </div>
            </div>
            <div style={{ position: "relative", height: 440 }}>
              <AraPerch />
            </div>
          </div>
        </div>
      </LanternField>

      {/* STAT RIBBON */}
      <div className="shell grid-4 stats" style={{ paddingLeft: 0, paddingRight: 0 }}>
        {STATS.map((s, i) => (
          <div key={s.label} style={{ padding: "36px 30px", textAlign: "center", borderRight: i < STATS.length - 1 ? "1px solid rgba(74,29,34,.10)" : "none" }}>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 48, color: "#8E343A", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#6B5A50", marginTop: 8 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ABOUT + FIVE VALUES */}
      <div style={{ background: "#F4E9D7" }}>
        <div className="shell" style={{ paddingTop: 96, paddingBottom: 104 }}>
          <div className="split-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "24px 72px", alignItems: "start", marginBottom: 88 }}>
            <h2 className="font-display" style={{ fontWeight: 700, fontSize: "clamp(34px, 4.6vw, 54px)", lineHeight: 1.06, letterSpacing: "-.01em", color: "#2A211E", margin: 0 }}>
              Sang lebah pengembara, <span style={{ color: "#8E343A" }}>pencinta tanah air</span>
            </h2>
            <div>
              <p style={{ fontSize: 19, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 16px" }}>
                <b>Bhramara</b> berasal dari bahasa Sansekerta — lebah hitam besar sang pengembara. <b>Patria</b> berakar dari patriotisme: kesediaan berkorban demi kejayaan tanah air.
              </p>
              <p style={{ fontSize: 19, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 14px" }}>
                Lebah dan bunga saling menghidupi. Begitu pula kami: lima nilai menjadi kelopaknya, dan setiap Bhramara membawanya mekar untuk Indonesia.
              </p>
              <Link href="/tentang" className="more">
                Selengkapnya tentang Bhramara Patria <Icon icon={faArrowRight} size={14} />
              </Link>
            </div>
          </div>
          <ValuesFlower />
        </div>
      </div>

      {/* AWARDEES TEASER */}
      <div style={{ background: "#FBF5EA" }}>
        <div className="shell" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#A85820", marginBottom: 14 }}>Para awardee</div>
              <h2 className="font-display" style={{ fontWeight: 800, fontSize: "clamp(30px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-.01em", color: "#2A211E", margin: 0 }}>316 wajah, satu cahaya</h2>
            </div>
            <Link href="/awardee" className="more">
              Lihat semua awardee <Icon icon={faArrowRight} size={14} />
            </Link>
          </div>
          <div className="grid-4" style={{ gap: 22 }}>
            {teaserAwardees.map((a) => (
              <Link key={a.id} href="/awardee" className="card-lift" style={{ textDecoration: "none", background: "#FFFDF8", border: "1px solid rgba(74,29,34,.10)", borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px rgba(74,29,34,.07)", display: "block" }}>
                <AwardeeCardBody awardee={a} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* BLOG TEASER */}
      {teaserPosts.length > 0 && (
      <div style={{ background: "#FFFFFF" }}>
        <div className="shell" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#A85820", marginBottom: 14 }}>Blog &amp; cerita</div>
              <h2 className="font-display" style={{ fontWeight: 800, fontSize: "clamp(30px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-.01em", color: "#2A211E", margin: 0 }}>Suara para Bhramara</h2>
            </div>
            <Link href="/blog" className="more">
              Semua cerita <Icon icon={faArrowRight} size={14} />
            </Link>
          </div>
          <div className="grid-3" style={{ gap: 24 }}>
            {teaserPosts.map((post, i) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="press" style={{ textDecoration: "none", display: "block" }}>
                <div style={{ position: "relative", height: 200, borderRadius: 18, overflow: "hidden", background: ["linear-gradient(150deg,#9A3E40,#5E2329)", "linear-gradient(150deg,#C0501A,#8E343A)", "linear-gradient(150deg,#7E2F35,#4A1D22)"][i % 3], marginBottom: 18 }}>
                  <div className="bloom bloom-card" style={{ ["--bloom-turn" as string]: `${i * 72}deg` }} aria-hidden />
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, position: "absolute", top: 16, left: 16, fontSize: 13, fontWeight: 700, color: "#5E2329", background: "#E9A93C", padding: "5px 11px", borderRadius: 100 }}><Icon icon={categoryIcon(post.category)} size={12} />{post.category}</span>
                </div>
                <h3 className="font-display" style={{ fontWeight: 700, fontSize: 20, lineHeight: 1.22, color: "#2A211E", margin: "0 0 8px" }}>{post.title}</h3>
                <p style={{ fontSize: 16, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 12px" }}>{post.excerpt}</p>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#6B5A50" }}>
                  {post.author}
                  {post.authorInfo ? ` · ${post.authorInfo}` : ""}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* TOOLS BAND */}
      <div style={{ background: "#5E2329", position: "relative", overflow: "hidden" }}>
        <div className="bloom" aria-hidden />
        <div className="shell" style={{ position: "relative", paddingTop: 78, paddingBottom: 78 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 34, flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#E9A93C", marginBottom: 14 }}>Tools &amp; resources</div>
              <h2 className="font-display" style={{ fontWeight: 800, fontSize: "clamp(30px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-.01em", color: "#FBEFD8", margin: 0 }}>Bekal untuk perjalananmu</h2>
            </div>
            <Link href="/tools" className="more" style={{ color: "#F2C879" }}>
              Buka semua tools <Icon icon={faArrowRight} size={14} />
            </Link>
          </div>
          <div className="grid-4" style={{ gap: 18 }}>
            {TOOL_TEASERS.map((t) => (
              <Link key={t.title} href="/tools" className="press" style={{ textDecoration: "none", background: "rgba(251,239,216,.06)", border: "1px solid rgba(251,239,216,.14)", borderRadius: 16, padding: 24, display: "block" }}>
                <Icon icon={sectionIcon(t.title)} size={24} style={{ color: "#F2C879", marginBottom: 16, marginLeft: -3 }} />
                <div className="font-display" style={{ fontWeight: 700, fontSize: 18, color: "#FBEFD8", marginBottom: 8 }}>{t.title}</div>
                <p style={{ fontSize: 15, lineHeight: 1.55, color: "rgba(251,239,216,.7)", margin: 0 }}>{t.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <SiteFooter variant="full" />
    </div>
  );
}
