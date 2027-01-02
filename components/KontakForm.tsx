"use client";

import { useState, useTransition } from "react";
import { sendMessageAction } from "@/app/actions";
import { faCircleCheck, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid rgba(74,29,34,.16)",
  borderRadius: 11,
  padding: "13px 15px",
  fontSize: 14.5,
  color: "#2A211E",
  outline: "none",
  background: "#FBF5EA",
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 700,
  color: "#6B5A50",
  marginBottom: 8,
};

const EMPTY = { nama: "", email: "", subjek: "", pesan: "", situs: "" };

export default function KontakForm() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, startSending] = useTransition();

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError("");
    startSending(async () => {
      const result = await sendMessageAction(form).catch(() => null);
      if (result?.ok) {
        setForm(EMPTY);
        setSent(true);
      } else {
        setError(result?.error ?? "Koneksi terputus. Pesan Anda masih ada di sini, coba kirim lagi.");
      }
    });
  }

  if (sent) {
    return (
      <div role="status">
        <Icon icon={faCircleCheck} size={34} style={{ color: "#E2641F" }} />
        <p style={{ fontSize: 17, lineHeight: 1.6, color: "#2A211E", margin: "16px 0 24px" }}>
          Terima kasih, pesan Anda sudah kami terima. Kami akan membalas lewat email.
        </p>
        <button type="button" onClick={() => setSent(false)} style={{ background: "none", border: "1px solid rgba(74,29,34,.2)", borderRadius: 100, padding: "13px 24px", fontSize: 15, fontWeight: 700, color: "#8E343A", cursor: "pointer", fontFamily: "inherit" }}>
          Kirim pesan lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="grid-2" style={{ gap: 16 }}>
        <div>
          <label htmlFor="kontak-nama" style={labelStyle}>Nama Lengkap</label>
          <input id="kontak-nama" type="text" required maxLength={120} autoComplete="name" value={form.nama} onChange={set("nama")} placeholder="Nama Anda" style={inputStyle} />
        </div>
        <div>
          <label htmlFor="kontak-email" style={labelStyle}>Email</label>
          <input id="kontak-email" type="email" required maxLength={200} autoComplete="email" value={form.email} onChange={set("email")} placeholder="nama@email.com" style={inputStyle} />
        </div>
      </div>
      <div>
        <label htmlFor="kontak-subjek" style={labelStyle}>Subjek (opsional)</label>
        <input id="kontak-subjek" type="text" maxLength={200} value={form.subjek} onChange={set("subjek")} placeholder="Topik pesan Anda" style={inputStyle} />
      </div>
      <div>
        <label htmlFor="kontak-pesan" style={labelStyle}>Pesan</label>
        <textarea id="kontak-pesan" rows={5} required maxLength={5000} value={form.pesan} onChange={set("pesan")} placeholder="Tuliskan pesan Anda di sini…" style={{ ...inputStyle, resize: "vertical" }} />
      </div>
      {/* Hidden from people; a bot that fills every field gives itself away. */}
      <input type="text" name="situs" tabIndex={-1} autoComplete="off" aria-hidden value={form.situs} onChange={set("situs")} style={{ display: "none" }} />
      <p role="alert" className="form-error">{error}</p>
      <button
        type="submit"
        disabled={sending}
        style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 9, background: "#E2641F", color: "#fff", fontWeight: 700, fontSize: 15, padding: "15px 30px", border: "none", borderRadius: 100, cursor: sending ? "progress" : "pointer", opacity: sending ? 0.7 : 1, boxShadow: "0 10px 24px rgba(226,100,31,.28)", fontFamily: "inherit" }}
      >
        {sending ? "Mengirim…" : "Kirim pesan"} <Icon icon={faPaperPlane} size={14} />
      </button>
    </form>
  );
}
