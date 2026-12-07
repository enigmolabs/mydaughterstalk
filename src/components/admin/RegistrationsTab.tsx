import { useState, useEffect } from "react";
import type { RegistrationItem } from "../../types";
import { verifyRegistration, getBootstrapData, createEventAccessCode, formatRelativeTime } from "../../lib/api";
import { buildWhatsAppUrl } from "../../lib/phone";

export function RegistrationsTab({ registrations, password, onRefresh }: { registrations: RegistrationItem[]; password: string; onRefresh: () => void }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const pendingCount = registrations.filter((r) => r.status === "PENDING").length;
  const verifiedCount = registrations.filter((r) => r.status === "VERIFIED").length;
  useEffect(() => {
    getBootstrapData().then((d: any) => {
      const map: Record<string, string> = {};
      (d.eventAccessCodes || []).forEach((c: any) => { if (c.active) map[c.eventId || c.event_id] = c.code; });
      setCodes(map);
    });
  }, [registrations]);
  const list = registrations
    .filter((r) => {
      if (filter === "pending" && r.status !== "PENDING") return false;
      if (filter === "verified" && r.status !== "VERIFIED") return false;
      const s = q.toLowerCase();
      return !s || r.payer_name.toLowerCase().includes(s) || r.attendee_name.toLowerCase().includes(s) || r.mpesa_code.toLowerCase().includes(s);
    })
    .sort((a, b) => {
      const aVerified = a.status === "VERIFIED";
      const bVerified = b.status === "VERIFIED";
      if (aVerified && !bVerified) return -1;
      if (!aVerified && bVerified) return 1;
      if (aVerified && bVerified) {
        return new Date(b.verified_at || b.submitted_at).getTime() - new Date(a.verified_at || a.submitted_at).getTime();
      }
      return new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime();
    });
  function ensureCode(r: RegistrationItem): string {
    const existing = codes[r.event_id];
    if (existing) return existing;
    const code = `MDT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    // persist to the backend (Sheets) so the updates page can validate it
    createEventAccessCode({ eventId: r.event_id, code, label: r.attendee_name, password }).catch(() => {});
    setCodes((prev) => ({ ...prev, [r.event_id]: code }));
    return code;
  }
  async function verify(id: string) {
    const r = registrations.find((x) => x.id === id);
    await verifyRegistration(id, "VERIFIED", password);
    if (r) ensureCode(r);
    onRefresh();
  }
  async function copy(text: string, id: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "all", count: registrations.length },
          { label: "Pending", value: "pending", count: pendingCount },
          { label: "Verified", value: "verified", count: verifiedCount },
        ].map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)} className={`rounded-full border border-sand px-3 py-1 font-ui text-xs ${filter === f.value ? "bg-plum text-white" : "text-ink"}`}>{f.label} ({f.count})</button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="rounded-[12px] border border-sand px-3 py-1 font-sans text-sm" />
      </div>
       {list.map((r) => {
        const code = r.status === "VERIFIED" ? ensureCode(r) : (codes[r.event_id] || "—");
        const msg = `Hello ${r.payer_name}! Your registration for ${r.attendee_name} at My Daughter's Talk (${r.event_title}) is CONFIRMED. Your seat is booked. Verification code: ${code}. To view event updates, click "View Updates" on the event card and enter this code. We look forward to welcoming you!`;
        return (
          <div key={r.id} className="rounded-[22px] border border-sand bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-cream px-3 py-1 font-ui text-xs">{r.event_title}</span>
              <span className={`rounded-full px-3 py-1 font-ui text-xs ${r.status === "PENDING" ? "bg-terracotta-soft text-terracotta-text" : "bg-plum/10 text-plum"}`}>{r.status}</span>
            </div>
            <div className="mt-3 rounded-xl bg-canvas p-3">
              <p className="font-ui text-sm">Paid by: {r.payer_name} ({r.payer_phone})</p>
              <p className="font-mono text-lg font-bold text-ink">{r.mpesa_code}</p>
              <p className="font-sans text-xs text-muted">{formatRelativeTime(r.submitted_at)}</p>
            </div>
            <p className="mt-2 font-sans text-sm text-muted">Seat For: {r.attendee_name} • WhatsApp: {r.contact_whatsapp}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.status === "PENDING" && (
                <button onClick={() => verify(r.id)} className="rounded-full bg-plum px-4 py-2 font-ui text-xs text-white">{r.mpesa_code === "FREE_RSVP" ? "Confirm Seat" : "Verify Payment"}</button>
              )}
              <a href={buildWhatsAppUrl(r.contact_whatsapp || r.payer_phone, msg)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-sand px-4 py-2 font-ui text-xs text-plum">Send WhatsApp Confirmation</a>
              <button onClick={() => copy(msg, r.id)} className="rounded-full border border-sand px-4 py-2 font-ui text-xs text-plum">{copiedId === r.id ? "Copied" : "Copy Message"}</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}