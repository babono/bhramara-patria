import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MemberNav from "@/components/MemberNav";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import StoryEditor, { type StoryDraft } from "@/components/StoryEditor";
import { readPageBlocks } from "@/lib/notion";
import { requireMember } from "@/lib/session";
import { blogReady, editableStory } from "@/lib/stories";
import { blocksToDoc, isId } from "@/lib/story-format";

export const metadata: Metadata = { title: "Tulis cerita", robots: { index: false } };

type Props = { searchParams: Promise<{ id?: string }> };

export default async function WritePage({ searchParams }: Props) {
  const { id } = await searchParams;
  if (id !== undefined && !isId(id)) notFound();
  const member = await requireMember(id ? `/tulis?id=${id}` : "/tulis");
  const ready = blogReady();
  const story = id && ready ? await editableStory(member, id) : null;
  if (id && !story) notFound();

  const initial: StoryDraft = story
    ? { title: story.title, excerpt: story.excerpt, category: story.category, doc: blocksToDoc(await readPageBlocks(story.id)) }
    : { title: "", excerpt: "", category: "", doc: null };

  return (
    <div>
      <PageHero active="/blog" label="Blog & cerita" title={story ? "Perbaiki ceritamu" : "Tulis cerita"}>
        Ceritakan perjalananmu. Reviewer angkatan akan membacanya dulu sebelum terbit di Blog.
      </PageHero>
      <div className="shell member-page">
        <MemberNav member={member} active="/tulis" />
        {story?.note && story.status === "Perlu revisi" && (
          <div className="notice" data-tone="warn">
            <b>Catatan reviewer</b>
            <p>{story.note}</p>
          </div>
        )}
        {ready ? (
          <StoryEditor key={id ?? "baru"} storyId={story?.id} draftKey={`bp-draf:${member.id}:${story?.id ?? "baru"}`} initial={initial} />
        ) : (
          <p className="notice">Blog belum terhubung ke Notion, jadi cerita belum bisa diajukan.</p>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
