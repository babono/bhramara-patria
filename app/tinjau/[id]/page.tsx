import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import MemberNav from "@/components/MemberNav";
import NotionBlocks from "@/components/NotionBlocks";
import PageHero from "@/components/PageHero";
import ReviewForm from "@/components/ReviewForm";
import SiteFooter from "@/components/SiteFooter";
import StatusBadge from "@/components/StatusBadge";
import { readPageBlocks } from "@/lib/notion";
import { requireReviewer } from "@/lib/session";
import { blogReady, storyFor } from "@/lib/stories";
import { isId } from "@/lib/story-format";

export const metadata: Metadata = { title: "Tinjau cerita", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default async function ReviewPage({ params }: Props) {
  const { id } = await params;
  if (!isId(id)) notFound();
  const member = await requireReviewer(`/tinjau/${id}`);
  const story = blogReady() ? await storyFor(member, id) : null;
  if (!story) notFound();
  const blocks = await readPageBlocks(story.id);

  return (
    <div>
      <PageHero active="/blog" label={`Cerita dari ${story.author}`} title={story.title}>
        {[story.category, story.authorInfo, `${story.minutes} mnt baca`].filter(Boolean).join(" · ")}
      </PageHero>
      <div className="shell member-page review-page">
        <MemberNav member={member} active="/tinjau" />
        <div className="row review-meta">
          <StatusBadge status={story.status} />
          {story.notionUrl && (
            <a href={story.notionUrl} target="_blank" rel="noopener noreferrer" className="more">
              Buka di Notion <Icon icon={faArrowUpRightFromSquare} size={13} />
            </a>
          )}
        </div>
        <article className="review-article">
          <p className="lead">{story.excerpt}</p>
          <NotionBlocks blocks={blocks} />
        </article>
        {story.status === "Menunggu" && <ReviewForm id={story.id} />}
      </div>
      <SiteFooter />
    </div>
  );
}
