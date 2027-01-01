"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { EditorContent, mergeAttributes, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { ListItem } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import {
  faBold, faImage, faItalic, faLink, faListOl, faListUl, faPaperPlane, faQuoteLeft, faRotateLeft, faRotateRight,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { submitStoryAction, type ActionResult } from "@/app/actions";
import { MAX_EXCERPT, MAX_IMAGES, MAX_TITLE, STORY_CATEGORIES, type DocNode } from "@/lib/story-format";

export type StoryDraft = { title: string; excerpt: string; category: string; doc: DocNode | null };
type Props = { storyId?: string; draftKey: string; initial: StoryDraft };

const StoryImage = Image.extend({
  addAttributes() {
    return { src: { default: null }, alt: { default: "" }, blockId: { default: null, rendered: false } };
  },
  // Pictures copied from other sites would break later, so only real files are accepted.
  parseHTML() {
    return [{ tag: 'img[src^="data:image/"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    const caption = HTMLAttributes.alt as string;
    return ["figure", {}, ["img", mergeAttributes(HTMLAttributes)], ...(caption ? [["figcaption", {}, caption] as const] : [])];
  },
}).configure({ allowBase64: true });

const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false, codeBlock: false, strike: false, underline: false, horizontalRule: false, listItem: false,
    link: { openOnClick: false, defaultProtocol: "https", protocols: ["http", "https", "mailto"] },
  }),
  // The site shows one level of lists.
  ListItem.extend({ content: "paragraph" }),
  StoryImage,
  Placeholder.configure({ placeholder: "Mulai dari satu momen yang paling kamu ingat…" }),
];

/** Shrinks a photo in the browser. This also drops its hidden data, such as the location. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function countImages(editor: Editor): number {
  let count = 0;
  editor.state.doc.forEach((node) => void (count += node.type.name === "image" ? 1 : 0));
  return count;
}

function readDraft(key: string): StoryDraft | null {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? "null");
    return draft && typeof draft.title === "string" ? draft : null;
  } catch {
    return null;
  }
}

function Tool({ icon, label, text, active, disabled, onClick }: { icon?: IconDefinition; label: string; text?: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {icon ? <Icon icon={icon} size={15} /> : text}
    </button>
  );
}

function Toolbar({ editor, onFiles }: { editor: Editor; onFiles: (files: File[]) => void }) {
  const [link, setLink] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      image: e.isActive("image"),
      alt: (e.getAttributes("image").alt as string) ?? "",
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  function applyLink() {
    const raw = (link ?? "").trim();
    setLink(null);
    if (!raw) {
      run().extendMarkRange("link").unsetLink().run();
      return;
    }
    const href = /^(https?:\/\/|mailto:)/i.test(raw) ? raw : raw.includes("@") && !raw.includes("/") ? `mailto:${raw}` : `https://${raw}`;
    if (editor.state.selection.empty && !on.link) {
      run().insertContent({ type: "text", text: raw, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      run().extendMarkRange("link").setLink({ href }).run();
    }
  }

  return (
    <div className="editor-tools">
      <div role="toolbar" aria-label="Format tulisan">
        <Tool label="Judul bagian" text="Judul" active={on.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
        <Tool label="Subjudul" text="Subjudul" active={on.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
        <i />
        <Tool label="Tebal" icon={faBold} active={on.bold} onClick={() => run().toggleBold().run()} />
        <Tool label="Miring" icon={faItalic} active={on.italic} onClick={() => run().toggleItalic().run()} />
        <Tool label="Tautan" icon={faLink} active={on.link || link !== null} onClick={() => setLink(link === null ? ((editor.getAttributes("link").href as string) ?? "") : null)} />
        <i />
        <Tool label="Daftar poin" icon={faListUl} active={on.bullet} onClick={() => run().toggleBulletList().run()} />
        <Tool label="Daftar bernomor" icon={faListOl} active={on.ordered} onClick={() => run().toggleOrderedList().run()} />
        <Tool label="Kutipan" icon={faQuoteLeft} active={on.quote} onClick={() => run().toggleBlockquote().run()} />
        <Tool label="Tambah gambar" icon={faImage} onClick={() => fileInput.current?.click()} />
        <i />
        <Tool label="Urungkan" icon={faRotateLeft} disabled={!on.undo} onClick={() => run().undo().run()} />
        <Tool label="Ulangi" icon={faRotateRight} disabled={!on.redo} onClick={() => run().redo().run()} />
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      {link !== null && (
        <div className="editor-panel">
          <input
            aria-label="Alamat tautan"
            placeholder="https://…"
            inputMode="url"
            value={link}
            autoFocus
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setLink(null);
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
            }}
          />
          <button type="button" className="more" onClick={applyLink}>{link.trim() || !on.link ? "Pasang" : "Hapus tautan"}</button>
        </div>
      )}
      {on.image && (
        <div className="editor-panel">
          <input
            aria-label="Keterangan gambar"
            placeholder="Keterangan gambar (opsional)"
            maxLength={300}
            value={on.alt}
            onChange={(e) => editor.commands.updateAttributes("image", { alt: e.target.value })}
          />
          <button type="button" className="more" onClick={() => run().deleteSelection().run()}>Hapus gambar</button>
        </div>
      )}
    </div>
  );
}

function EditorForm({ storyId, draftKey, initial }: Props) {
  const router = useRouter();
  const [restored] = useState(() => readDraft(draftKey));
  const start = restored ?? initial;
  const [fields, setFields] = useState({ title: start.title, excerpt: start.excerpt, category: start.category });
  const [edits, setEdits] = useState(0);
  const [saved, setSaved] = useState<"" | "yes" | "failed">(restored ? "yes" : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const sent = useRef(false);
  const uploads = useRef(new Map<string, string>());

  const editor: Editor | null = useEditor({
    extensions: EXTENSIONS,
    content: (start.doc as JSONContent | null) ?? "",
    immediatelyRender: true,
    onUpdate: () => setEdits((n) => n + 1),
    editorProps: {
      attributes: { "aria-label": "Isi cerita", "aria-multiline": "true", role: "textbox", class: "story-body" },
      handlePaste: (_view, event) => takeFiles([...(event.clipboardData?.files ?? [])]),
      handleDrop: (_view, event) => takeFiles([...((event as DragEvent).dataTransfer?.files ?? [])]),
    },
  });

  function takeFiles(files: File[]): boolean {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return false;
    void addImages(images);
    return true;
  }

  async function addImages(files: File[]) {
    if (!editor) return;
    setError("");
    for (const file of files) {
      if (countImages(editor) >= MAX_IMAGES) {
        setError(`Maksimal ${MAX_IMAGES} gambar per cerita.`);
        return;
      }
      try {
        const src = await shrink(file);
        editor.chain().focus().insertContent([{ type: "image", attrs: { src } }, { type: "paragraph" }]).run();
      } catch {
        setError(`“${file.name}” tidak bisa dibuka. Pakai gambar JPG, PNG, atau WebP.`);
      }
    }
  }

  useEffect(() => {
    if (!edits || !editor) return;
    const timer = setTimeout(() => {
      if (sent.current) return;
      try {
        localStorage.setItem(draftKey, JSON.stringify({ ...fields, doc: editor.getJSON() }));
        setSaved("yes");
      } catch {
        setSaved("failed");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [edits, fields, editor, draftKey]);

  const set = (key: keyof typeof fields, value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    setEdits((n) => n + 1);
  };

  async function uploadImage(src: string): Promise<string> {
    const known = uploads.current.get(src);
    if (known) return known;
    const res = await fetch("/api/gambar", { method: "POST", body: await (await fetch(src)).blob() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Gambar gagal diunggah. Coba lagi.");
    uploads.current.set(src, data.id);
    return data.id;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editor || busy) return;
    setError("");
    if (!editor.getText().trim()) {
      setError("Isi ceritanya masih kosong.");
      editor.commands.focus();
      return;
    }
    try {
      // The editor's own objects cannot be sent to a server action, so send a plain copy.
      const doc = JSON.parse(JSON.stringify(editor.getJSON())) as DocNode;
      const images = (doc.content ?? []).filter((n) => n.type === "image");
      for (const [i, node] of images.entries()) {
        const { src, alt, blockId } = node.attrs ?? {};
        if (blockId) node.attrs = { blockId, alt };
        else {
          setBusy(`Mengunggah gambar ${i + 1} dari ${images.length}…`);
          node.attrs = { uploadId: await uploadImage(String(src)), alt };
        }
      }
      setBusy("Mengirim…");
      const result: ActionResult = await submitStoryAction({ id: storyId, ...fields, doc });
      if (!result.ok) throw new Error(result.error);
      sent.current = true;
      localStorage.removeItem(draftKey);
      router.push("/cerita-saya?terkirim=1");
    } catch (err) {
      // Uploads expire after a while, so a retry starts them again.
      uploads.current.clear();
      setBusy("");
      setError(err instanceof TypeError || !(err instanceof Error) ? "Koneksi terputus. Drafmu aman, coba lagi." : err.message);
    }
  }

  return (
    <form className="story-form" onSubmit={submit}>
      <label className="field">
        <span>Judul</span>
        <input className="font-display story-title" required minLength={5} maxLength={MAX_TITLE} value={fields.title} onChange={(e) => set("title", e.target.value)} placeholder="Judul ceritamu" />
      </label>
      <fieldset className="field">
        <legend>Kategori</legend>
        <div className="row">
          {STORY_CATEGORIES.map((c) => (
            <label key={c} className="chip press chip-radio">
              <input type="radio" name="kategori" required value={c} checked={fields.category === c} onChange={() => set("category", c)} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>Ringkasan</span>
        <textarea rows={2} required minLength={10} maxLength={MAX_EXCERPT} value={fields.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Satu atau dua kalimat yang membuat orang ingin membaca" />
        <small>{fields.excerpt.length}/{MAX_EXCERPT}</small>
      </label>
      <div className="field">
        <span>Isi cerita</span>
        <div className="editor">
          {editor && <Toolbar editor={editor} onFiles={addImages} />}
          <EditorContent editor={editor} />
        </div>
      </div>
      <div className="story-submit">
        <button type="submit" className="btn btn-gold press" disabled={Boolean(busy)}>
          {busy || (storyId ? "Ajukan lagi" : "Ajukan cerita")} {!busy && <Icon icon={faPaperPlane} size={14} />}
        </button>
        <small role="status">
          {saved === "yes" && "Draf tersimpan di perangkat ini."}
          {saved === "failed" && "Draf tidak bisa disimpan di perangkat ini. Ajukan sebelum menutup halaman."}
        </small>
      </div>
      <p role="alert" className="form-error">{error}</p>
    </form>
  );
}

const never = () => () => {};

/** The draft lives in the browser, so the form appears once the page is running there. */
export default function StoryEditor(props: Props) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return ready ? <EditorForm {...props} /> : <div className="story-form-loading" aria-hidden />;
}
