import { useState } from "react";
import type { GalleryItem } from "../types";
import { resolveImageUrl } from "../lib/api";

const FALLBACK = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600";

export function GalleryCollage({ items, limit }: { items: GalleryItem[]; limit?: number }) {
  const [open, setOpen] = useState<GalleryItem | null>(null);
  const list = limit ? items.slice(0, limit) : items;
  if (!list.length) return <p className="text-center font-sans text-muted">No gallery photos yet. Upload in /admin.</p>;
  return (
    <>
      <div className="columns-2 sm:columns-3 lg:columns-4 gap-4">
        {list.map((g) => (
          <div key={g.id} className="mb-4 break-inside-avoid rounded-[20px] overflow-hidden border border-sand bg-white shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)] cursor-pointer" onClick={() => setOpen(g)}>
            <img src={resolveImageUrl(g.image_url) || FALLBACK} alt={g.caption} className="w-full h-auto object-cover block" loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK; }} />
          </div>
        ))}
      </div>
      {limit && items.length > limit && <div className="mt-6 text-center"><a href="#/gallery" className="inline-block rounded-full bg-plum px-6 py-3 font-ui text-sm text-white">View full gallery →</a></div>}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4" onClick={() => setOpen(null)}>
          <div className="max-w-3xl w-full bg-white rounded-[28px] border border-sand p-4" onClick={(e) => e.stopPropagation()}>
            <img src={resolveImageUrl(open.image_url) || FALLBACK} alt={open.caption} className="w-full max-h-[75vh] object-contain rounded-2xl" onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK; }} />
            <p className="mt-3 font-ui text-sm text-ink">{open.caption}</p>
            <p className="font-ui text-xs text-muted">{open.location}</p>
            <button onClick={() => setOpen(null)} className="mt-4 rounded-full bg-plum px-6 py-2 font-ui text-sm text-white">Close</button>
          </div>
        </div>
      )}
    </>
  );
}