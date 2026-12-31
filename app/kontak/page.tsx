import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import KontakForm from "@/components/KontakForm";
import { faArrowUpRightFromSquare, faEnvelope, faLocationDot, faPhone } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Punya pertanyaan, ajakan kolaborasi, atau ingin menyapa keluarga Bhramara Patria? Kami senang mendengar dari Anda.",
};

const CONTACT_ITEMS = [
  { icon: faLocationDot, label: "Alamat", value: "Gedung Danadyaksa, Jl. Cikini Raya No.91 A‑D, Menteng, Kota Jakarta Pusat, DKI Jakarta 10330" },
  { icon: faPhone, label: "Call center", value: "134" },
  { icon: faEnvelope, label: "Angkatan PK‑236", value: "bhramarapatria.pk236@gmail.com" },
];

export default function KontakPage() {
  return (
    <div style={{ background: "#FBF5EA", color: "#2A211E", minHeight: "100vh" }}>
      <PageHero active="/kontak" label="Kontak" title="Mari terhubung">
        Punya pertanyaan, ajakan kolaborasi, atau ingin menyapa keluarga Bhramara Patria? Kami senang mendengar dari Anda.
      </PageHero>

      <div className="shell split-grid" style={{ paddingTop: 60, paddingBottom: 80, gridTemplateColumns: "1.05fr .95fr", gap: 40, alignItems: "start" }}>
        {/* FORM */}
        <div style={{ background: "#FFFDF8", border: "1px solid rgba(74,29,34,.10)", borderRadius: 24, padding: "40px 42px", boxShadow: "0 16px 44px rgba(74,29,34,.08)" }}>
          <h2 className="font-display" style={{ fontWeight: 800, fontSize: 26, color: "#2A211E", margin: "0 0 24px" }}>Kirim pesan</h2>
          <KontakForm />
        </div>

        {/* CONTACT INFO */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ position: "relative", background: "radial-gradient(120% 120% at 80% 0%, #9A3E40, #5E2329)", borderRadius: 24, padding: "36px 38px", color: "#FBEFD8", overflow: "hidden" }}>
            <div className="bloom bloom-card" aria-hidden />
            <div style={{ position: "relative" }}>
              <h3 className="font-display" style={{ fontWeight: 800, fontSize: 22, color: "#FBEFD8", margin: "0 0 24px" }}>Lembaga Pengelola Dana Pendidikan</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {CONTACT_ITEMS.map((item) => (
                  <div key={item.label} style={{ display: "flex", gap: 15 }}>
                    <Icon icon={item.icon} size={19} style={{ color: "#F2C879", marginTop: 3 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#E9A93C", marginBottom: 5 }}>{item.label}</div>
                      <div style={{ fontSize: 14.5, lineHeight: 1.6, color: "rgba(251,239,216,.86)" }}>{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ position: "relative", height: 200, borderRadius: 24, overflow: "hidden", border: "1px solid rgba(74,29,34,.12)", background: "#F4E9D7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center" }}>
              <div className="font-display" style={{ fontWeight: 700, fontSize: 20, color: "#2A211E", marginBottom: 14 }}>Menteng, Jakarta Pusat</div>
              <a href="https://maps.google.com/?q=Gedung+Danadyaksa+Cikini" target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#8E343A", color: "#FBEFD8", fontWeight: 700, fontSize: 13.5, padding: "11px 20px", borderRadius: 100, textDecoration: "none" }}>
                Buka di Google Maps <Icon icon={faArrowUpRightFromSquare} size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
