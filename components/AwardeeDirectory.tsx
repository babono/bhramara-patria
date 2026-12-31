"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { Awardee } from "@/lib/notion";
import AwardeeCardBody, { initials } from "@/components/AwardeeCardBody";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";

type Filters = {
  q: string;
  jenjang: "all" | "S2" | "S3";
  loc: "all" | "DN" | "LN";
  kelompok: string;
};

const INITIAL: Filters = { q: "", jenjang: "all", loc: "all", kelompok: "all" };

function FilterGroup<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div className="filter-group" role="group" aria-label={label}>
      <span aria-hidden>{label}</span>
      {options.map((o) => (
        <button key={o.value} type="button" className="chip press" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function AwardeeDirectory({ awardees }: { awardees: Awardee[] }) {
  const [filters, setFilters] = useState<Filters>(INITIAL);
  const [selected, setSelected] = useState<Awardee | null>(null);

  const kelompokNames = useMemo(
    () => [...new Set(awardees.map((a) => a.kelompok).filter(Boolean))].sort(),
    [awardees],
  );

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    let list = awardees;
    if (q) list = list.filter((a) => `${a.name} ${a.nickname} ${a.university} ${a.program} ${a.kelompok}`.toLowerCase().includes(q));
    if (filters.jenjang !== "all") list = list.filter((a) => a.jenjang === filters.jenjang);
    if (filters.loc !== "all") list = list.filter((a) => a.lokasi === filters.loc);
    if (filters.kelompok !== "all") list = list.filter((a) => a.kelompok === filters.kelompok);
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [awardees, filters]);

  return (
    <>
      {/* SEARCH + FILTERS */}
      <div className="shell filters">
        <label className="search">
          <Icon icon={faMagnifyingGlass} size={17} style={{ color: "#8E343A" }} />
          <input
            type="search"
            aria-label="Cari awardee"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            placeholder="Cari nama, panggilan, kampus, atau kelompok…"
          />
        </label>
        <div className="filter-groups">
          <FilterGroup
            label="Jenjang"
            value={filters.jenjang}
            options={[{ value: "all", label: "Semua" }, { value: "S2", label: "Magister (S2)" }, { value: "S3", label: "Doktoral (S3)" }]}
            onChange={(jenjang) => setFilters((f) => ({ ...f, jenjang }))}
          />
          <FilterGroup
            label="Lokasi"
            value={filters.loc}
            options={[{ value: "all", label: "Semua" }, { value: "DN", label: "Dalam Negeri" }, { value: "LN", label: "Luar Negeri" }]}
            onChange={(loc) => setFilters((f) => ({ ...f, loc }))}
          />
          {kelompokNames.length > 0 && (
            <FilterGroup
              label="Kelompok"
              value={filters.kelompok}
              options={[{ value: "all", label: "Semua" }, ...kelompokNames.map((g) => ({ value: g, label: g }))]}
              onChange={(kelompok) => setFilters((f) => ({ ...f, kelompok }))}
            />
          )}
        </div>
      </div>

      {/* RESULTS */}
      <div className="shell" style={{ paddingTop: 30, paddingBottom: 80 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div style={{ fontSize: 14.5, color: "#6B5A50" }}>
            Menampilkan <b style={{ color: "#2A211E" }}>{filtered.length}</b> awardee
          </div>
          <button
            onClick={() => setFilters(INITIAL)}
            style={{ fontSize: 13.5, fontWeight: 700, color: "#8E343A", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
          >
            Atur ulang filter
          </button>
        </div>

        <div className="grid-4" style={{ gap: 22 }}>
          {filtered.map((a) => (
            <div
              key={a.id}
              onClick={() => setSelected(a)}
              className="card-lift"
              style={{ background: "#FFFDF8", border: "1px solid rgba(74,29,34,.10)", borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px rgba(74,29,34,.06)", cursor: "pointer" }}
            >
              <AwardeeCardBody awardee={a} showKelompok />
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "70px 20px", color: "#6B5A50" }}>
            <Image src="/assets/ara-stand.png" alt="" width={250} height={379} style={{ height: 120, width: "auto", opacity: 0.5, marginBottom: 18 }} />
            <div className="font-display" style={{ fontWeight: 700, fontSize: 22, color: "#2A211E", marginBottom: 8 }}>Belum ada yang cocok</div>
            <div style={{ fontSize: 15 }}>Coba kata kunci lain atau atur ulang filter.</div>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(40,15,18,.66)", display: "flex", alignItems: "center", justifyContent: "center", padding: 30, zIndex: 50, animation: "fadeIn .18s ease" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ position: "relative", width: 640, maxWidth: "100%", background: "#FFFDF8", borderRadius: 24, overflow: "hidden", boxShadow: "0 40px 90px rgba(40,15,18,.5)", animation: "modalIn .22s ease" }}
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Tutup"
              style={{ position: "absolute", top: 12, right: 12, zIndex: 2, width: 44, height: 44, display: "grid", placeItems: "center", borderRadius: "50%", border: "none", background: "rgba(74,29,34,.08)", color: "#5E2329", fontSize: 18, cursor: "pointer", lineHeight: 1 }}
            >
              <Icon icon={faXmark} size={18} />
            </button>
            <div className="modal-grid">
              <div style={{ position: "relative", background: "radial-gradient(130% 120% at 50% 14%, #9A3E40, #5E2329)", minHeight: 300, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="bloom bloom-card" aria-hidden />
                <span className="font-display" style={{ fontWeight: 800, fontSize: 86, color: "rgba(251,239,216,.94)" }}>{initials(selected.name)}</span>
              </div>
              <div style={{ padding: "34px 34px 36px" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#A85820", marginBottom: 10 }}>Awardee PK&#8209;236</div>
                <h2 className="font-display" style={{ fontWeight: 800, fontSize: 28, lineHeight: 1.12, color: "#2A211E", margin: "0 0 4px" }}>{selected.name}</h2>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#A85820", marginBottom: 20 }}>{selected.nickname && <>&ldquo;{selected.nickname}&rdquo;</>}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#9b8a80", marginBottom: 4 }}>Universitas</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#2A211E" }}>{selected.university}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#9b8a80", marginBottom: 4 }}>Program studi</div>
                    <div style={{ fontSize: 15, color: "#2A211E", lineHeight: 1.4 }}>{selected.program}</div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#8E343A", background: "#F4E3C6", padding: "7px 14px", borderRadius: 100 }}>
                      {selected.jenjang === "S2" ? "Magister (S2)" : "Doktoral (S3)"}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#8E343A", background: "#F4E3C6", padding: "7px 14px", borderRadius: 100 }}>
                      {selected.lokasi === "DN" ? "Dalam Negeri" : "Luar Negeri"}
                    </span>
                    {selected.kelompok && (
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: "#FBEFD8", background: "#8E343A", padding: "7px 14px", borderRadius: 100 }}>
                        Kelompok {selected.kelompok}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
