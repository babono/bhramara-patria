"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { faCheck, faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { publishAction, requestRevisionAction, type ActionResult } from "@/app/actions";

export default function ReviewForm({ id }: { id: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"choose" | "publish" | "revise">("choose");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  const run = (action: () => Promise<ActionResult>, done: string) =>
    start(async () => {
      setError("");
      const result = await action().catch((): ActionResult => ({ ok: false, error: "Koneksi terputus. Coba lagi." }));
      if (result.ok) router.push(`/tinjau?selesai=${done}`);
      else setError(result.error);
    });

  return (
    <section className="review-bar" aria-label="Keputusan">
      {mode === "choose" && (
        <div className="row">
          <button type="button" className="btn btn-gold press" onClick={() => setMode("publish")}>
            <Icon icon={faCheck} /> Terbitkan
          </button>
          <button type="button" className="btn btn-plain press" onClick={() => setMode("revise")}>
            <Icon icon={faPenToSquare} /> Minta revisi
          </button>
        </div>
      )}
      {mode === "publish" && (
        <>
          <p>Cerita ini akan langsung tampil di Blog dan bisa dibaca siapa saja.</p>
          <div className="row">
            <button type="button" className="btn btn-gold press" disabled={busy} onClick={() => run(() => publishAction(id), "terbit")}>
              {busy ? "Menerbitkan…" : "Ya, terbitkan"}
            </button>
            <button type="button" className="btn btn-plain press" disabled={busy} onClick={() => setMode("choose")}>Batal</button>
          </div>
        </>
      )}
      {mode === "revise" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => requestRevisionAction(id, note), "revisi");
          }}
        >
          <label className="field">
            <span>Apa yang perlu diubah?</span>
            <textarea rows={4} required minLength={5} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
            <small>Penulis akan melihat catatan ini di halaman Cerita saya.</small>
          </label>
          <div className="row">
            <button type="submit" className="btn btn-gold press" disabled={busy}>{busy ? "Mengirim…" : "Kirim catatan"}</button>
            <button type="button" className="btn btn-plain press" disabled={busy} onClick={() => setMode("choose")}>Batal</button>
          </div>
        </form>
      )}
      <p role="alert" className="form-error">{error}</p>
    </section>
  );
}
