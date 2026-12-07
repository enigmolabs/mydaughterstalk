import { useEffect, useState } from "react";
import { getBootstrapData, resolveImageUrl } from "../lib/api";
import type { DynamicSettings, EventItem } from "../types";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { EnigmoDock } from "../components/EnigmoDock";

const VERIFIED_KEY_PREFIX = "mdt_verified_update_code_";

function parseEventId(path: string): string | null {
  const base = path.split("?")[0];
  const parts = base.split("/").filter(Boolean);
  const idx = parts.indexOf("event-updates");
  return idx !== -1 && parts[idx + 1] ? parts[idx + 1] : null;
}

function briefFor(event: EventItem): string {
  return event.description || `Join us for ${event.title} on ${event.date} at ${event.time} in ${event.location}.`;
}

function scheduleFor(event: EventItem): string {
  return `${event.date} at ${event.time}`;
}

function checklistFor(event: EventItem, settings?: DynamicSettings | null): string[] {
  const perEvent = (event.prep_checklist || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (perEvent.length > 0) return perEvent;
  const custom = (settings?.prepChecklist || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (custom.length > 0) return custom;
  const items: string[] = [
    "A notebook and pen for session notes",
    event.fee_type === "PAID" ? "Proof of M-Pesa payment (if your registration is not yet verified)" : "Your RSVP confirmation",
    "Arrive 15 minutes before the session starts",
  ];
  const t = event.title.toLowerCase();
  items.push(t.includes("mother") || t.includes("daughter") ? "Bring your daughter or a young woman you mentor" : "Bring your daughter or a mentee");
  return items;
}

function venueFor(event: EventItem): string {
  return `The session will be held at ${event.location}. Please arrive 10–15 minutes early to settle in and check in at the reception desk on arrival. For directions or questions, reach us on WhatsApp or by phone.`;
}

export function EventUpdatesPage({ onDataReady }: { onDataReady: () => void }) {
  const [path, setPath] = useState(window.location.hash.replace("#", "") || "/");
  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace("#", "") || "/");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const id = parseEventId(path);
  const [data, setData] = useState<{ settings: DynamicSettings; events: EventItem[]; eventUpdates: any[]; eventAccessCodes: any[] } | null>(null);
  const [event, setEvent] = useState<EventItem | null>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [codes, setCodes] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  const key = id ? `${VERIFIED_KEY_PREFIX}${id}` : "";
  const storageVerified = id ? !!(sessionStorage.getItem(key) || localStorage.getItem(key)) : false;

  useEffect(() => {
    if (!id) { setLoading(false); onDataReady(); return; }
    getBootstrapData().then((d: any) => {
      setData(d);
      const found = (d.events || []).find((e: EventItem) => e.id === id) || null;
      setEvent(found);
      setUpdates((d.eventUpdates || []).filter((u: any) => (u.eventId || u.event_id) === id));
      setCodes((d.eventAccessCodes || []).filter((c: any) => (c.eventId || c.event_id) === id));
      setLoading(false);
      onDataReady();
    });
  }, [id, onDataReady]);

  if (loading || !id) return <div className="min-h-screen bg-canvas" />;
  if (!event) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-8 lg:px-12">
          <a href="#/events" className="font-ui text-sm text-plum">&larr; Back to Events</a>
          <section className="mt-6 rounded-[22px] border border-sand bg-white p-6 md:p-8 max-w-lg">
            <h2 className="font-heading text-xl text-ink">Event not found</h2>
            <p className="mt-2 font-sans text-sm text-muted">We couldn&rsquo;t find an event matching that link.</p>
          </section>
        </div>
      </div>
    );
  }

  const settings = data?.settings;

  function verifyCode() {
    const match = codes.find((c: any) => c.active && String(c.code).trim().toUpperCase() === code.trim().toUpperCase());
    if (!match) { setCodeError("Invalid or inactive code for this event."); return; }
    try {
      sessionStorage.setItem(key, code.trim().toUpperCase());
      localStorage.setItem(key, code.trim().toUpperCase());
    } catch {}
    setVerified(true);
    setCodeError("");
  }

  if (!verified && !storageVerified) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-8 lg:px-12">
          <a href="#/events" className="font-ui text-sm text-plum">&larr; Back to Events</a>
          <section className="mt-6 rounded-[22px] border border-sand bg-white p-6 md:p-8 max-w-lg">
            <h2 className="font-heading text-xl text-ink">Access Code Required</h2>
            <p className="mt-2 font-sans text-sm text-muted">Enter the access code for <strong className="font-ui text-ink">{event.title}</strong> to view updates.</p>
            <input
              value={code}
              onChange={(e) => { setCode(e.target.value); setCodeError(""); }}
              placeholder="Enter access code"
              className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm"
            />
            {codeError && <p className="mt-1 text-sm text-red-600">{codeError}</p>}
            <button onClick={verifyCode} className="mt-3 w-full rounded-full bg-plum py-3 font-ui text-sm text-white hover:bg-plum-dark">
              Verify Code
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
        {event.banner_url ? (
          <div className="mb-6 rounded-2xl overflow-hidden border border-[#E8DFD5] bg-[#F3ECE4] shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)] w-full max-h-[360px] flex items-center justify-center p-2 md:p-4">
            <img
              src={resolveImageUrl(event.banner_url)}
              alt={event.title}
              className="w-full max-h-[340px] object-contain"
              onError={(ev) => { (ev.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        ) : null}
        <a href="#/events" className="inline-flex items-center gap-1.5 font-ui text-sm text-plum hover:underline">&larr; Back to Events</a>
        <div className="mt-6 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <p className="font-ui text-xs uppercase tracking-widest text-terracotta-text">{event.date} &bull; {event.time}</p>
            <h1 className="mt-1 font-heading text-3xl text-ink">{event.title}</h1>
            <p className="mt-2 font-sans text-sm text-muted">{event.location}</p>
          </div>
          <span className={`rounded-full px-3 py-1 font-ui text-xs ${event.fee_type === "PAID" ? "bg-plum text-white" : "bg-terracotta-soft text-terracotta-text"}`}>
            {event.fee_type === "PAID" ? `KES ${event.amount}` : "Free RSVP"}
          </span>
        </div>

        <section className="mt-10 rounded-[22px] border border-sand bg-white p-6 md:p-8">
          <h2 className="font-heading text-xl text-ink">Event Brief &amp; Schedule Details</h2>
          <p className="mt-2 font-sans text-sm text-muted">{briefFor(event)}</p>
          <dl className="mt-4 grid gap-2 md:grid-cols-4">
            <div className="border-b border-sand pb-2 md:border-b-0 md:border-r md:pr-4">
              <dt className="font-ui text-xs uppercase tracking-wider text-muted">Date</dt>
              <dd className="font-ui text-sm text-ink">{event.date}</dd>
            </div>
            <div className="border-b border-sand pb-2 md:border-b-0 md:border-r md:pr-4">
              <dt className="font-ui text-xs uppercase tracking-wider text-muted">Time</dt>
              <dd className="font-ui text-sm text-ink">{event.time}</dd>
            </div>
            <div className="border-b border-sand pb-2 md:border-b-0 md:border-r md:pr-4">
              <dt className="font-ui text-xs uppercase tracking-wider text-muted">Location</dt>
              <dd className="font-ui text-sm text-ink">{event.location}</dd>
            </div>
            <div>
              <dt className="font-ui text-xs uppercase tracking-wider text-muted">Admission</dt>
              <dd className="font-ui text-sm text-ink">{event.fee_type === "PAID" ? `KES ${event.amount}` : "Free RSVP"}</dd>
            </div>
          </dl>
          <p className="mt-4 font-ui text-xs text-muted text-terracotta-text">Schedule: {scheduleFor(event)}</p>
        </section>

        <section className="mt-10 rounded-[22px] border border-sand bg-white p-6 md:p-8">
          <h2 className="font-heading text-xl text-ink">Session &amp; Program Notes</h2>
          {updates.length > 0 ? (
            <div className="mt-4 space-y-3">
              {updates.map((u) => (
                <div key={u.id} className="rounded-2xl border border-sand bg-cream p-4">
                  {u.title && <p className="font-ui text-sm font-semibold text-ink">{u.title}</p>}
                  {u.message && <p className="mt-1 font-sans text-sm text-muted">{u.message}</p>}
                  <p className="mt-2 font-ui text-xs text-muted">{u.createdAt || u.created_at ? new Date(u.createdAt || u.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : ""}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 font-sans text-sm text-muted">No program notes have been posted yet. Check back closer to the event date for session details.</p>
          )}
        </section>

        <section className="mt-10 rounded-[22px] border border-sand bg-white p-6 md:p-8">
          <h2 className="font-heading text-xl text-ink">Preparation Checklist / What to Bring</h2>
          <ul className="mt-4 list-disc pl-6 space-y-2 font-sans text-sm text-muted">
            {checklistFor(event, settings).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10 rounded-[22px] border border-sand bg-white p-6 md:p-8 mb-12">
          <h2 className="font-heading text-xl text-ink">Venue &amp; Arrival Information</h2>
          <p className="mt-2 font-sans text-sm text-muted">{venueFor(event)}</p>
          {settings && <p className="mt-3 font-ui text-xs text-muted text-terracotta-text">Questions? Reach us on WhatsApp or call {settings.callPhone}.</p>}
        </section>
      </div>
      {settings && <Footer settings={settings} />}
      {settings && <EnigmoDock settings={settings} />}
    </div>
  );
}
