import { useState, useEffect } from "react";
import type { RegistrationItem } from "../../types";
import { verifyRegistration, getBootstrapData, createEventAccessCode, formatRelativeTime } from "../../lib/api";
import { buildWhatsAppUrl } from "../../lib/phone";

export function RegistrationsTab({ registrations, password, onRefresh }: { registrations: RegistrationItem[]; password: string; onRefresh: () => void }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
    createEventAccessCode({ eventId: r.event_id, code, label: r.attendee_name, password }).catch(() => {});
    setCodes((prev) => ({ ...prev, [r.event_id]: code }));
    return code;
  }
  async function verify(id: string) {
    if (busyId) return;
    const r = registrations.find((x) => x.id === id);
    if (!r) return;
    setBusyId(id);
    setErrorId(null);
    setErrorMsg(null);
    setDoneId(null);
    try {
      await verifyRegistration(id, "VERIFIED", password);
      ensureCode(r);
      setDoneId(id);
      onRefresh();
    } catch (err: any) {
      setErrorId(id);
      setErrorMsg(err.message || "Failed to verify payment");
    } finally {
      setBusyId(null);
      window.setTimeout(() => setDoneId(null), 3000);
    }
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
      {list.length === 0 && (
        <div className="rounded-[22px] border border-sand bg-white p-10 text-center">
          <p className="font-ui text-sm text-muted">No registrations found.</p>
        </div>
      )}
      {list.map((r) => {
        const code = r.status === "VERIFIED" ? (codes[r.event_id] || ensureCode(r)) : (codes[r.event_id] || "—");
        const isVerified = r.status === "VERIFIED";
        const isBusy = busyId === r.id;
        const isDone = doneId === r.id;
        const isError = errorId === r.id;
        const msg = `Hello ${r.payer_name}! Your registration for ${r.attendee_name} at My Daughter's Talk (${r.event_title}) is CONFIRMED. Your seat is booked. Verification code: ${code}. To view event updates, click "View Updates" on the event card and enter this code. We look forward to welcoming you!`;
        return (
          <div key={r.id} className={`rounded-[22px] border border-sand bg-white p-5 ${isVerified ? "bg-green-50 border-green-200" : ""}`}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <span className="rounded-full bg-cream px-3 py-1 font-ui text-xs">{r.event_title}</span>
                <span className={`ml-2 rounded-full px-3 py-1 font-ui text-xs ${isVerified ? "bg-green-100 text-green-700" : "bg-terracotta-soft text-terracotta-text"}`}>{isVerified ? "Verified" : "Pending"}</span>
              </div>
              {isDone ? (
                <span className="rounded-full bg-green-100 px-3 py-1 font-ui text-xs text-green-700">Confirmed ✓</span>
              ) : null}
            </div>
            <div className="mt-3 rounded-xl bg-canvas p-3">
              <p className="font-ui text-sm text-ink">Paid by: {r.payer_name}</p>
              <p className="font-mono text-lg font-bold text-ink">{r.mpesa_code}</p>
              <p className="font-sans text-xs text-muted">{formatRelativeTime(r.submitted_at)}</p>
            </div>
            <p className="mt-2 font-sans text-sm text-muted">Seat For: {r.attendee_name} • WhatsApp: {r.contact_whatsapp}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {r.status === "PENDING" && (
                <>
                  <button onClick={() => verify(r.id)} disabled={isBusy} className={`rounded-full px-4 py-2 font-ui text-xs ${isBusy ? "opacity-60 cursor-not-allowed" : "bg-plum text-white"}`}>{isBusy ? "Verifying…" : r.mpesa_code === "FREE_RSVP" ? "Confirm Seat" : "Verify Payment"}</button>
                  {isError && <span className="font-sans text-xs text-red-600">{errorMsg || "Failed"}</span>}
                </>
              )}
              <a href={buildWhatsAppUrl(r.contact_whatsapp || r.payer_phone, msg)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-sand px-4 py-2 font-ui text-xs text-plum">Send WhatsApp Confirmation</a>
              <button onClick={() => copy(msg, r.id)} className="rounded-full border border-sand px-4 py-2 font-ui text-xs text-plum">{copiedId === r.id ? "Copied" : "Copy Message"}</button>
            </div>
            {isVerified && code !== "—" && (
              <div className="mt-3 flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5">
                <span className="text-[10px] text-green-600 font-bold">Code:</span>
                <span className="font-mono text-xs text-green-700">{code}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
