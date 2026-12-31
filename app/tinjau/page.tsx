import type { Metadata } from "next";
import Link from "next/link";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import MemberNav from "@/components/MemberNav";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import { requireReviewer } from "@/lib/session";
import { blogReady, waitingStories } from "@/lib/stories";

export const metadata: Metadata = { title: "Tinjau cerita", robots: { index: false } };

type Props = { searchParams: Promise<{ selesai?: string }> };

const formatDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "";

export default async function ReviewListPage({ searchParams }: Props) {
  const member = await requireReviewer("/tinjau");
  const stories = blogReady() ? await waitingStories(member) : [];
  const { selesai } = await searchParams;

  return (
    <div>
      <PageHero active="/blog" label="Khusus reviewer" title="Tinjau cerita">
        Baca cerita yang masuk, lalu terbitkan atau minta penulisnya memperbaiki.
      </PageHero>
      <div className="shell member-page">
        <MemberNav member={member} active="/tinjau" />
        {selesai && (
          <p role="status" className="notice" data-tone="good">
            {selesai === "terbit" ? "Cerita sudah terbit di Blog." : "Catatanmu sudah dikirim ke penulis."}
          </p>
        )}
        {stories.length > 0 ? (
          <ul className="story-list">
            {stories.map((s) => (
              <li key={s.id}>
                <div>
                  <small>{[s.category, s.author, formatDate(s.created)].filter(Boolean).join(" · ")}</small>
                  <h2 className="font-display">{s.title}</h2>
                  <p>{s.excerpt}</p>
                </div>
                <Link href={`/tinjau/${s.id}`} className="more">Tinjau <Icon icon={faArrowRight} size={14} /></Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty"><p>Tidak ada cerita yang menunggu. Semua sudah ditinjau.</p></div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
