import type { Metadata } from "next";
import Link from "next/link";
import { faArrowRight, faPenNib } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import MemberNav from "@/components/MemberNav";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import StatusBadge from "@/components/StatusBadge";
import { requireMember } from "@/lib/session";
import { blogReady, storiesBy } from "@/lib/stories";

export const metadata: Metadata = { title: "Cerita saya", robots: { index: false } };

type Props = { searchParams: Promise<{ terkirim?: string }> };

export default async function MyStoriesPage({ searchParams }: Props) {
  const member = await requireMember("/cerita-saya");
  const stories = blogReady() ? await storiesBy(member) : [];
  const { terkirim } = await searchParams;

  return (
    <div>
      <PageHero active="/blog" label="Blog & cerita" title="Cerita saya">
        Pantau cerita yang sudah kamu ajukan, dari menunggu tinjauan sampai terbit.
      </PageHero>
      <div className="shell member-page">
        <MemberNav member={member} active="/cerita-saya" />
        {terkirim && (
          <p role="status" className="notice" data-tone="good">
            Terima kasih, ceritamu sudah terkirim. Kalau belum muncul di daftar, muat ulang halaman ini sebentar lagi.
          </p>
        )}
        {stories.length > 0 ? (
          <ul className="story-list">
            {stories.map((s) => (
              <li key={s.id}>
                <div>
                  <StatusBadge status={s.status} />
                  <h2 className="font-display">{s.title}</h2>
                  <p>{s.excerpt}</p>
                  {s.status === "Perlu revisi" && s.note && (
                    <div className="notice" data-tone="warn">
                      <b>Catatan reviewer</b>
                      <p>{s.note}</p>
                    </div>
                  )}
                </div>
                <Link href={s.status === "Terbit" ? `/blog/${s.slug}` : `/tulis?id=${s.id}`} className="more">
                  {s.status === "Terbit" ? "Baca" : s.status === "Perlu revisi" ? "Perbaiki" : "Ubah"} <Icon icon={faArrowRight} size={14} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <p>Belum ada cerita. Satu pengalaman kecil pun bisa menolong orang lain.</p>
            <Link href="/tulis" className="btn btn-gold press"><Icon icon={faPenNib} /> Tulis cerita pertama</Link>
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
