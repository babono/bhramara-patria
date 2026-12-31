import Link from "next/link";
import type { BlogPost } from "@/lib/notion";
import Icon from "@/components/Icon";
import { categoryIcon } from "@/lib/icons";

// Gradient / icon rotation reproducing the card art of the original design
const GRADIENTS = [
  "linear-gradient(150deg,#C0501A,#8E343A)",
  "linear-gradient(150deg,#7E2F35,#4A1D22)",
  "linear-gradient(150deg,#9A3E40,#5E2329)",
  "linear-gradient(150deg,#B5471D,#7E2F35)",
  "linear-gradient(150deg,#8E343A,#5E2329)",
  "linear-gradient(150deg,#C0501A,#7E2F35)",
];

export default function BlogCard({ post, index }: { post: BlogPost; index: number }) {
  const gradient = GRADIENTS[index % GRADIENTS.length];
  return (
    <Link href={`/blog/${post.slug}`} className="press" style={{ textDecoration: "none", display: "block" }}>
      <div style={{ position: "relative", height: 200, borderRadius: 18, overflow: "hidden", background: gradient, marginBottom: 18 }}>
        <div className="bloom bloom-card" style={{ ["--bloom-turn" as string]: `${index * 72}deg` }} aria-hidden />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, position: "absolute", top: 16, left: 16, fontSize: 13, fontWeight: 700, color: "#5E2329", background: "#E9A93C", padding: "5px 11px", borderRadius: 100 }}>
          <Icon icon={categoryIcon(post.category)} size={12} />{post.category}
        </span>
      </div>
      <h3 className="font-display" style={{ fontWeight: 700, fontSize: 20, lineHeight: 1.22, color: "#2A211E", margin: "0 0 8px" }}>{post.title}</h3>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: "#5C4A42", margin: "0 0 14px" }}>{post.excerpt}</p>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: "#6B5A50" }}>
        {post.author}
        {post.authorInfo ? ` · ${post.authorInfo}` : ""} · {post.readingMinutes} mnt
      </div>
    </Link>
  );
}
