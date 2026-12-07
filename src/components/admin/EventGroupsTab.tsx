import { useState } from "react";
import type { EventItem, RegistrationItem, EventUpdate, EventAccessCode } from "../../types";
import { verifyRegistration, createEventUpdate, deleteEventUpdate, createEventAccessCode, deleteEventAccessCode, formatRelativeTime } from "../../lib/api";

export function EventGroupsTab({ events, registrations, updates, accessCodes, password, onRefresh }: { events: EventItem[]; registrations: RegistrationItem[]; updates: EventUpdate[]; accessCodes: EventAccessCode[]; password: string; onRefresh: () => void }) {
  const [selected, setSelected] = useState(events[0]?.id || "");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [codeValue, setCodeValue] = useState("");
  const [codeLabel, setCodeLabel] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const ev = events.find(e => e.id === selected);
  const pending = registrations.filter(r => r.event_id === selected && r.status === "PENDING");
  const verified = registrations.filter(r => r.event_id === selected && r.status !== "PENDING");
  const evUpdates = updates.filter(u => u.event_id === selected);
  const evCodes = accessCodes.filter(c => (c.eventId || c.event_id) === selected);
  async function verify(id: string) {
    if (busy) return; setBusy("verify");
    try { await verifyRegistration(id, "VERIFIED", password); setDone("Registration verified!"); onRefresh(); }
    finally { setBusy(null); }
  }
  async function post() {
    if (busy || !title.trim()) return; setBusy("post");
    try { await createEventUpdate({ eventId: selected, title, message, password }); setTitle(""); setMessage(""); setDone("Update posted!"); onRefresh(); }
    finally { setBusy(null); }
  }
  async function del(id: string) {
    if (busy) return; setBusy("del");
    try { await deleteEventUpdate(id); setDone("Update deleted."); onRefresh(); }
    finally { setBusy(null); }
  }
  function genCode() {
    if (evCodes.some((c: any) => c.active)) return;
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    setCodeValue(out);
  }
  async function addCode() {
    if (busy || !codeValue.trim()) return; setBusy("addCode");
    try {
      const existingActive = evCodes.find((c: any) => c.active);
      if (existingActive) {
        setCodeValue(existingActive.code);
        setCodeLabel(existingActive.label || "");
        setDone("Access code already exists for this event!");
        onRefresh();
        return;
      }
      await createEventAccessCode({ eventId: selected, code: codeValue.trim().toUpperCase(), label: codeLabel, password }); setCodeValue(""); setCodeLabel(""); setDone("Access code added!"); onRefresh();
    } finally { setBusy(null); }
  }
  async function delCode(id: string) {
    if (busy) return; setBusy("delCode");
    try { await deleteEventAccessCode(id); setDone("Access code deleted."); onRefresh(); }
    finally { setBusy(null); }
  }
  return (
    <div className="space-y-6">
      {done && <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">{done}</div>}
      <select value={selected} onChange={e => setSelected(e.target.value)} className="rounded-[12px] border border-sand px-4 py-2">
        {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
      </select>
      {ev && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-[16px] border border-sand bg-white p-4">Pending: {pending.length}</div>
          <div className="rounded-[16px] border border-sand bg-white p-4">Verified: {verified.length}</div>
          <div className="rounded-[16px] border border-sand bg-white p-4">Updates: {evUpdates.length}</div>
        </div>
      )}
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Pending Verification</h3>
        {pending.map(r => (
          <div key={r.id} className="flex items-center justify-between">
            <span className="text-sm">{r.attendee_name} — {r.payer_phone}</span>
            <button onClick={() => verify(r.id)} disabled={!!busy} className="rounded-full bg-plum px-3 py-1 text-xs text-white disabled:opacity-60">{busy === "verify" ? "…" : "Verify"}</button>
          </div>
        ))}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Verified</h3>
        {verified.map(r => <p key={r.id} className="text-sm">{r.attendee_name} — {r.contact_whatsapp}</p>)}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">View-Updates Access Code</h3>
        <p className="font-ui text-xs text-muted">Generate a code attendees enter to view this event's updates.</p>
        <div className="flex flex-wrap gap-2">
          <input value={codeValue} onChange={e => setCodeValue(e.target.value.toUpperCase())} placeholder="CODE" className="flex-1 rounded-[12px] border border-sand px-4 py-2 font-ui tracking-widest" />
          <button onClick={genCode} className="rounded-full border border-sand px-4 py-2 text-sm">Generate</button>
          <input value={codeLabel} onChange={e => setCodeLabel(e.target.value)} placeholder="Label (optional)" className="flex-1 rounded-[12px] border border-sand px-4 py-2 text-sm" />
          <button onClick={addCode} disabled={!!busy} className="rounded-full bg-plum px-5 py-2 text-sm text-white disabled:opacity-60">{busy === "addCode" ? "Adding…" : "Add Code"}</button>
        </div>
        {evCodes.length > 0 ? (
          <div className="space-y-2">
            {evCodes.filter((c: any) => c.active).slice(0, 1).map(c => (
              <div key={c.id} className="flex items-center justify-between rounded-[12px] border border-sand bg-cream px-4 py-2">
                <span className="font-ui text-sm tracking-widest">{c.code} <span className="text-xs text-muted">{c.label}</span></span>
                <button onClick={() => delCode(c.id)} disabled={!!busy} className="text-xs text-plum disabled:opacity-60">Delete</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="font-ui text-xs text-muted">No codes yet for this event.</p>
        )}
        {ev && <a href={`#/event-updates/${ev.id}`} className="inline-block font-ui text-sm text-plum">&rarr; Open updates page</a>}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Session & Preparation Updates</h3>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Message" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <button onClick={post} disabled={!!busy} className="rounded-full bg-plum px-6 py-2 text-white text-sm disabled:opacity-60">{busy === "post" ? "Posting…" : "Post Update"}</button>
        {evUpdates.map(u => (
          <div key={u.id} className="rounded-[16px] border border-sand bg-white p-4">
            <p className="font-ui text-sm text-ink">{u.title}</p>
            <p className="font-sans text-xs text-muted">{u.message}</p>
            <p className="font-sans text-xs text-muted">{formatRelativeTime(u.created_at)}</p>
            <button onClick={() => del(u.id)} disabled={!!busy} className="text-xs text-plum disabled:opacity-60">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}