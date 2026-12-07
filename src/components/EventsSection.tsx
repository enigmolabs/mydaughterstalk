import { useState, useEffect } from "react";
import type { EventItem } from "../types";
import { getBootstrapData, resolveImageUrl } from "../lib/api";

export function EventsSection({ events, onRegister }: { events: EventItem[]; onRegister: (e: EventItem) => void }) {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<EventItem | null>(null);
  const [codes, setCodes] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const filtered = events.filter((e) => (filter === "all" ? true : filter === "paid" ? e.fee_type === "PAID" : e.fee_type === "FREE"));
  const list = filtered.slice(0, 3);
  useEffect(() => {
    if (!open) return;
    setCode(""); setCodeError("");
    const key = `mdt_verified_update_code_${open.id}`;
    const stored = sessionStorage.getItem(key) || localStorage.getItem(key);
    if (stored) {
      window.location.hash = `#/event-updates/${open.id}`;
      setOpen(null);
      return;
    }
    getBootstrapData().then((d: any) => {
      setCodes((d.eventAccessCodes || []).filter((c: any) => (c.eventId || c.event_id) === open.id));
    });
  }, [open]);
  return (
    <section id="events" className="bg-cream py-16">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-ui text-xs uppercase tracking-widest text-terracotta-text">Come sit with us</p>
            <h2 className="mt-2 font-heading text-3xl text-ink">Upcoming seminars & workshops</h2>
          </div>
          <p className="max-w-md font-sans text-sm text-muted">Curated spaces for honest conversations, practical learning, and meaningful connection.</p>
        </div>
        <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar">
          {[{ id: "all", label: "All Events" }, { id: "paid", label: "Paid Workshops" }, { id: "free", label: "Free Seminars" }].map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-4 py-2 font-ui text-sm ${filter === f.id ? "bg-plum text-white" : "border border-sand bg-white text-ink"}`}>{f.label}</button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e) => (
            <div key={e.id} className="flex flex-col rounded-[22px] border border-sand bg-white p-4 shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)] transition hover:-translate-y-1">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] bg-plum">
                {e.image_url ? <img src={resolveImageUrl(e.image_url)} alt={e.title} className="h-full w-full object-cover" onError={(ev) => { (ev.currentTarget as HTMLImageElement).style.display = "none"; }} /> : <div className="flex h-full items-center justify-center p-4 text-center text-white"><span className="font-heading text-lg">{e.title}</span></div>}
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1 font-ui text-xs text-white ${e.fee_type === "PAID" ? "bg-plum" : "bg-terracotta"}`}>{e.fee_type === "PAID" ? `KES ${e.amount}` : "Free RSVP"}</span>
              </div>
              <div className="mt-4 flex-1">
                <p className="font-ui text-xs text-muted">{e.date} • {e.time}</p>
                <h3 className="mt-1 font-heading text-xl text-ink">{e.title}</h3>
                <p className="mt-2 font-sans text-sm text-muted line-clamp-2">{e.description}</p>
              </div>
              <div className="mt-4 flex items-center gap-2.5">
                <button disabled={e.status === "CLOSED"} onClick={() => onRegister(e)} className="flex-1 whitespace-nowrap rounded-full bg-plum py-3 font-ui text-sm text-white hover:bg-plum-dark disabled:opacity-50">
                  {e.status === "CLOSED" ? "Registrations Closed" : "Reserve a Seat"}
                </button>
                <button onClick={() => {
                  const key = `mdt_verified_update_code_${e.id}`;
                  const stored = sessionStorage.getItem(key) || localStorage.getItem(key);
                  if (stored) { window.location.hash = `#/event-updates/${e.id}`; return; }
                  setOpen(e);
                }} className="flex-1 whitespace-nowrap rounded-full border border-[#D8C7B8] bg-white/80 py-3 font-ui text-sm text-[#3D2C2E] hover:bg-[#FAF7F2]">
                  View Updates
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <a href="#/events" className="inline-block rounded-full border border-sand bg-white px-6 py-3 font-ui text-sm text-ink hover:border-plum hover:text-plum">View more events →</a>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg rounded-[28px] border border-sand bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl text-ink">{open.title} — Updates</h3>
              <button onClick={() => setOpen(null)} className="text-muted">✕</button>
            </div>
            <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
              <div className="space-y-3">
                <p className="font-ui text-sm text-muted">Enter the access code to view updates for this event.</p>
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter access code" className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm" />
                {codeError && <p className="text-sm text-red-600">{codeError}</p>}
                <button onClick={() => {
                  const match = codes.find((c: any) => c.active && String(c.code).trim().toUpperCase() === code.trim().toUpperCase());
                  if (!match) { setCodeError("Invalid or inactive code for this event."); return; }
                  const key = `mdt_verified_update_code_${open.id}`;
                  sessionStorage.setItem(key, code.trim().toUpperCase());
                  localStorage.setItem(key, code.trim().toUpperCase());
                  setOpen(null);
                  window.location.hash = `#/event-updates/${open.id}`;
                }} className="w-full rounded-full bg-plum py-3 font-ui text-sm text-white">Verify Code</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}