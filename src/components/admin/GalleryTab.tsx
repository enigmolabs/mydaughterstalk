import { useRef, useState } from "react";
import { uploadImage, addGalleryItem, deleteGalleryItem, resolveImageUrl, formatRelativeTime } from "../../lib/api";
import type { GalleryItem } from "../../types";

type Staged = { file: File; url: string };

export function GalleryTab({ gallery, password, onRefresh }: { gallery: GalleryItem[]; password: string; onRefresh?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [staged, setStaged] = useState<Staged[]>([]);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function stageFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    setError(null);
    const newStaged: Staged[] = [];
    for (const file of Array.from(files)) {
      const res: any = await uploadImage(file);
      if (!res?.url) {
        setError("Image upload failed. Please try again.");
        setUploading(false);
        return;
      }
      newStaged.push({ file, url: res.url });
    }
    setStaged((prev) => [...prev, ...newStaged]);
    setUploading(false);
  }

  async function publish() {
    if (uploading) return;
    setUploading(true);
    setError(null);
    try {
      const n = staged.length;
      let failed = 0;
      for (const s of staged) {
        const res = await addGalleryItem({ caption, location, imageUrl: resolveImageUrl(s.url), password });
        if (!res) { failed += 1; }
      }
      if (failed > 0) {
        setError(`${failed} photo${failed > 1 ? "s" : ""} failed to upload. Please try again.`);
        return;
      }
      setStaged([]);
      setCaption("");
      setLocation("");
      setDone(`${n} photo${n > 1 ? "s" : ""} added to the collage!`);
      onRefresh?.();
    } finally {
      setUploading(false);
    }
  }

  async function remove(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await deleteGalleryItem(id);
      setDone("Photo deleted.");
      onRefresh?.();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 font-semibold">{error}</div>}
      {done && <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">{done}</div>}
      <div
        className={`rounded-[22px] border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${dragging ? "border-plum bg-cream" : "border-plum/45 bg-canvas hover:border-plum hover:bg-cream/60"}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); stageFiles(e.dataTransfer.files); }}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => stageFiles(e.target.files)} />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-terracotta">📷</div>
        <h3 className="font-heading text-lg text-ink">Tap or drag photos here to add to your collage</h3>
        <p className="mt-1 font-sans text-sm text-muted">Select one or multiple travel, event & behind-the-scenes photos (JPG, PNG, WebP)</p>
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 rounded-full bg-plum px-6 py-2 font-ui text-sm text-white">Select Photos</button>
      </div>

      {uploading && <p className="text-sm text-muted">Uploading...</p>}

      {staged.length > 0 && (
        <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
          <p className="font-ui text-sm text-ink">{staged.length} photo{staged.length > 1 ? "s" : ""} ready to post</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {staged.map((s, i) => (
              <div key={i} className="relative">
                <img src={resolveImageUrl(s.url)} alt={s.file.name} className="h-24 w-full rounded-xl border border-sand object-cover" />
                <button onClick={() => setStaged((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 rounded-full bg-white/80 px-2 text-xs">✕</button>
              </div>
            ))}
          </div>
          <button onClick={() => inputRef.current?.click()} className="font-ui text-xs text-plum">+ Add more photos</button>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" className="w-full rounded-[12px] border border-sand px-4 py-2" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="w-full rounded-[12px] border border-sand px-4 py-2" />
          <button onClick={publish} disabled={uploading} className="rounded-full bg-plum px-6 py-3 font-ui text-sm text-white disabled:opacity-60">
            {uploading ? "Adding…" : `Add ${staged.length} Photo${staged.length > 1 ? "s" : ""} to Collage`}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {gallery.map((g) => (
          <div key={g.id} className="relative flex flex-col">
            <img src={resolveImageUrl(g.image_url)} alt={g.caption} className="rounded-xl border border-sand object-cover" />
            <p className="font-sans text-xs text-muted mt-1">{formatRelativeTime(g.created_at)}</p>
            <button onClick={async () => { await remove(g.id); }} disabled={!!deletingId} className="absolute top-1 right-1 rounded-full bg-white/80 px-2 text-xs disabled:opacity-60">{deletingId === g.id ? "…" : "✕"}</button>
          </div>
        ))}
      </div>
    </div>
  );
}