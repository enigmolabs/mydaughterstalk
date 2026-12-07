import { useEffect, useState } from "react";
import { getBootstrapData, resolveImageUrl, formatRelativeTime } from "../lib/api";
import type { PostItem, DynamicSettings } from "../types";
import { Footer } from "../components/Footer";
import { EnigmoDock } from "../components/EnigmoDock";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900";

export function TalkAndProjectsPage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [settings, setSettings] = useState<DynamicSettings | null>(null);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<PostItem | null>(null);

  useEffect(() => {
    getBootstrapData().then((d: any) => { setPosts(d.posts || []); setSettings(d.settings); });
  }, []);

  const filtered = posts.filter((p) => (filter === "all" ? true : filter === "journal" ? p.category === "JOURNAL" : p.category === "PROJECT"));

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
        <a href="#/" className="font-ui text-sm text-plum">← Back to home</a>
        <h1 className="mt-4 font-heading text-3xl text-ink">My Talk & Projects</h1>
        <p className="font-sans text-sm text-muted">All notes, reflections & community projects</p>
        <div className="mt-6 flex gap-2">
          {["all", "journal", "project"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 font-ui text-sm ${filter === f ? "bg-plum text-white" : "border border-sand bg-white text-ink"}`}>
              {f === "all" ? "All" : f === "journal" ? "Journal Notes" : "Past Projects"}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="rounded-[22px] border border-sand bg-white p-4">
              <img src={resolveImageUrl(p.image_url) || FALLBACK_IMG} alt={p.title} className="mb-3 max-h-52 w-full rounded-xl border border-sand object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }} />
              <span className="font-ui text-xs text-terracotta-text">{p.category}</span>
              <h3 className="font-heading text-lg text-ink">{p.title}</h3>
              <p className="font-sans text-sm text-muted">{p.excerpt}</p>
              <button onClick={() => setOpen(p)} className="mt-2 font-ui text-sm text-plum">Read full note →</button>
            </div>
          ))}
        </div>
      </div>
      {settings && <Footer settings={settings} />}
      {settings && <EnigmoDock settings={settings} />}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4" onClick={() => setOpen(null)}>
          <div className="max-w-4xl w-full bg-white rounded-[28px] border border-sand overflow-hidden shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)]" onClick={(e) => e.stopPropagation()}>
            {open.image_url ? (
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-6 bg-canvas p-4 sm:p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-sand">
                  <img src={resolveImageUrl(open.image_url) || FALLBACK_IMG} alt={open.title} className="max-h-[75vh] w-auto max-w-full object-contain rounded-2xl" onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }} />
                </div>
                <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
                  <div>
                    <span className="rounded-full bg-terracotta-soft px-3 py-1 font-ui text-xs text-terracotta-text">{open.category}</span>
                    <h3 className="mt-2 font-heading text-2xl sm:text-3xl text-ink">{open.title}</h3>
                    {open.published_at && <p className="mt-1 text-xs text-muted">{formatRelativeTime(open.published_at)}</p>}
                    {open.excerpt && open.excerpt !== open.content && <p className="mt-4 font-sans text-sm text-ink leading-relaxed">{open.excerpt}</p>}
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-ink">{open.content || (open.excerpt && !open.content ? open.excerpt : "")}</p>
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
    </div>
  );
}