import { useState } from "react";
import type { PostItem } from "../../types";
import { uploadImage, createPost, deletePost, resolveImageUrl, formatRelativeTime } from "../../lib/api";
import { ImageDropzone } from "./ImageDropzone";

export function PostsTab({ posts, password, onRefresh }: { posts: PostItem[]; password: string; onRefresh: () => void }) {
  const [category, setCategory] = useState<"JOURNAL" | "PROJECT">("JOURNAL");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  async function publish() {
    if (busy || !title.trim()) return;
    setBusy(true);
    try {
      await createPost({ category, title, excerpt, content, imageUrl, password });
      setTitle(""); setExcerpt(""); setContent(""); setImageUrl(""); setFileName("");
      setDone("Post published!");
      onRefresh();
    } finally { setBusy(false); }
  };

  async function removePost(id: string) {
    if (busy) return;
    setDeleteConfirm(id);
    setDone(null);
    try {
      await deletePost(id);
      setDone("Post deleted!");
      onRefresh();
    } finally {
      setDeleteConfirm(null);
    }
  }

  return (
    <div className="space-y-6">
      {done && <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">{done}</div>}
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <div className="flex gap-2">
          <button onClick={() => setCategory("JOURNAL")} className={`rounded-full px-4 py-2 text-sm ${category === "JOURNAL" ? "bg-plum text-white" : "border border-sand"}`}>Journal Note</button>
          <button onClick={() => setCategory("PROJECT")} className={`rounded-full px-4 py-2 text-sm ${category === "PROJECT" ? "bg-plum text-white" : "border border-sand"}`}>Past Project</button>
        </div>
        <ImageDropzone onFiles={(files) => {
          const file = files[0]; if (!file) return;
          setFileName(file.name);
          const reader = new FileReader();
          reader.onload = async () => {
            const dataUrl = String(reader.result);
            if (import.meta.env.VITE_APPS_SCRIPT_URL) {
              const res: any = await uploadImage(file);
              setImageUrl(res?.url || dataUrl);
            } else setImageUrl(dataUrl);
          };
          reader.readAsDataURL(file);
        }} />
        {imageUrl && (
          <div className="mt-3 flex items-center gap-3">
            <img src={resolveImageUrl(imageUrl)} alt="preview" className="h-20 w-20 rounded-xl border border-sand object-cover" />
            <div>
              <p className="font-ui text-xs text-ink">{fileName}</p>
              <button onClick={() => { setImageUrl(""); setFileName(""); }} className="font-ui text-xs text-plum">Remove</button>
            </div>
          </div>
        )}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short Summary/Impact Caption" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Full Note" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <button onClick={publish} disabled={busy} className="rounded-full bg-plum px-6 py-3 font-ui text-sm text-white disabled:opacity-60">{busy ? "Publishing…" : "Publish Post"}</button>
      </div>
      <div className="space-y-3">
        <h3 className="font-heading text-lg text-ink">Published Posts</h3>
        {posts.map((p) => (
          <div key={p.id} className="rounded-[16px] border border-sand bg-white p-4 flex items-center justify-between gap-3">
            <div>
            <span className="font-ui text-xs text-terracotta-text">{p.category}</span>
            <p className="font-ui text-sm text-ink">{p.title}</p>
            <p className="font-sans text-xs text-muted">{p.excerpt}</p>
            <p className="font-sans text-xs text-muted">{formatRelativeTime(p.published_at)}</p>
            </div>
            <div className="flex items-center gap-2">
              {deleteConfirm === p.id ? (
                <>
                  <button onClick={() => removePost(p.id)} className="rounded-full bg-red-600 px-3 py-1.5 text-xs text-white">Delete</button>
                  <button onClick={() => setDeleteConfirm(null)} className="rounded-full border border-sand px-3 py-1.5 text-xs text-muted">Cancel</button>
                </>
              ) : (
                <button onClick={() => setDeleteConfirm(p.id)} className="rounded-full border border-sand px-3 py-1.5 text-xs text-muted hover:bg-terracotta-soft">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}