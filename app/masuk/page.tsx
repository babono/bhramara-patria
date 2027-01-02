import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import Icon from "@/components/Icon";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import { signInAction } from "@/app/actions";
import { loginReady } from "@/lib/auth";
import { getMember, safeReturn } from "@/lib/session";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

type Props = { searchParams: Promise<{ kembali?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { kembali, error } = await searchParams;
  const returnTo = safeReturn(kembali);
  if (await getMember()) redirect(returnTo);

  return (
    <div>
      <PageHero active="/blog" label="Khusus awardee PK‑236" title="Masuk untuk bercerita">
        Pakai akun Google dengan email yang kamu daftarkan di data angkatan. Tidak perlu membuat kata sandi.
      </PageHero>
      <div className="shell" style={{ paddingTop: 48, paddingBottom: 80 }}>
        {error && (
          <p role="alert" className="notice" data-tone="warn">
            {error === "AccessDenied"
              ? "Email itu belum ada di data awardee PK‑236. Coba akun Google lain, atau minta pengurus memperbarui emailmu."
              : "Gagal masuk. Coba sekali lagi sebentar."}
          </p>
        )}
        {loginReady ? (
          <form action={signInAction}>
            <input type="hidden" name="kembali" value={returnTo} />
            <button type="submit" className="btn btn-gold press">
              <Icon icon={faGoogle} /> Masuk dengan Google
            </button>
          </form>
        ) : (
          <p className="notice">Fitur masuk belum diaktifkan di situs ini.</p>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
