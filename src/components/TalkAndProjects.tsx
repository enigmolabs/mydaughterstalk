import { useState } from "react";
import type { PostItem } from "../types";
import { resolveImageUrl, formatRelativeTime } from "../lib/api";

export function TalkAndProjects({ posts }: { posts: PostItem[] }) {
  const ordered = [...posts].sort((a, b) => (b.published_at || "").localeCompare(a.published_at || ""));
  const [spotlight, setSpotlight] = useState<PostItem | null>(ordered[0] ?? null);
  const [open, setOpen] = useState<PostItem | null>(null);
  const current = spotlight ?? ordered[0];
  const feed = ordered.filter((p) => p.id !== current?.id).slice(0, 4);

  return (
    <section id="journal" className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 lg:px-12">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          {current && (
            <div className="group relative min-h-[420px] max-h-[560px] overflow-hidden rounded-[22px] border border-sand">
              {current.image_url ? (
                <img src={resolveImageUrl(current.image_url)} alt={current.title} className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
              ) : (
                <div className="h-full w-full bg-plum flex items-center justify-center"><span className="font-heading text-2xl text-white">{current.title}</span></div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D3A3A]/85 via-[#2D3A3A]/30 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-6">
                <span className="font-ui text-xs text-[#F0B49F]">{current.category === "PROJECT" ? "Latest Project" : "Latest Note"}</span>
                <h3 className="font-heading text-2xl text-white">{current.title}</h3>
                <p className="mt-1 font-sans text-sm text-white/90">{current.excerpt}</p>
                <button onClick={() => setOpen(current)} className="mt-3 w-fit font-ui text-sm text-white underline">Read full note →</button>
              </div>
            </div>
          )}
        </div>
        <div className="lg:col-span-6 space-y-4">
          <h3 className="font-heading text-xl text-ink">From her desk & recent talks</h3>
          {feed.map((p) => (
            <div key={p.id} className="flex gap-3 rounded-[16px] border border-sand bg-white p-3">
              {p.image_url && <img src={resolveImageUrl(p.image_url)} alt={p.title} className="h-16 w-16 rounded-lg border border-sand object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />}
              <div className="flex-1">
                <p className="font-ui text-xs text-terracotta-text">{p.category}</p>
                <p className="font-ui text-sm text-ink">{p.title}</p>
                <p className="font-sans text-xs text-muted">{p.excerpt}</p>
                <div className="mt-1 flex gap-3">
                  <button onClick={() => setOpen(p)} className="font-ui text-xs text-plum">Read full note →</button>
                  <button onClick={() => setSpotlight(p)} className="font-ui text-xs text-muted">Make main</button>
                </div>
              </div>
            </div>
          ))}
          <a href="#/talk-and-projects" className="inline-block mt-4 rounded-full bg-plum px-4 py-2 font-ui text-xs text-white">See more →</a>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4" onClick={() => setOpen(null)}>
          <div className="max-w-4xl w-full bg-white rounded-[28px] border border-sand overflow-hidden shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)]" onClick={(e) => e.stopPropagation()}>
            {open.image_url ? (
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-6 bg-canvas p-4 sm:p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-sand">
                  <img src={resolveImageUrl(open.image_url)} alt={open.title} className="max-h-[75vh] w-auto max-w-full object-contain rounded-2xl" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                </div>
                <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
                  <div>
                    <span className="rounded-full bg-terracotta-soft px-3 py-1 font-ui text-xs text-terracotta-text">{open.category}</span>
                    <h3 className="mt-2 font-heading text-2xl sm:text-3xl text-ink">{open.title}</h3>
                    {open.published_at && <p className="mt-1 text-xs text-muted">{formatRelativeTime(open.published_at)}</p>}
                    {open.excerpt && open.excerpt !== open.content && <p className="mt-4 font-sans text-sm text-ink leading-relaxed">{open.excerpt}</p>}
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-ink space-y-3">{open.content || (open.excerpt && !open.content ? open.excerpt : "")}</p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-sand flex justify-end">
                    <button onClick={() => setOpen(null)} className="rounded-full bg-plum px-6 py-2 font-ui text-sm text-white hover:bg-plum-dark">Close</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
                <span className="rounded-full bg-terracotta-soft px-3 py-1 font-ui text-xs text-terracotta-text">{open.category}</span>
                <h3 className="mt-2 font-heading text-2xl sm:text-3xl text-ink">{open.title}</h3>
                {open.published_at && <p className="mt-1 text-xs text-muted">{formatRelativeTime(open.published_at)}</p>}
                {open.excerpt && open.excerpt !== open.content && <p className="mt-4 font-sans text-sm text-ink leading-relaxed">{open.excerpt}</p>}
                <p className="mt-4 whitespace-pre-line leading-relaxed text-ink">{open.content || (open.excerpt && !open.content ? open.excerpt : "")}</p>
                <div className="pt-6 mt-6 border-t border-sand flex justify-end">
                  <button onClick={() => setOpen(null)} className="rounded-full bg-plum px-6 py-2 font-ui text-sm text-white hover:bg-plum-dark">Close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}