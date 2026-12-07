import { useEffect, useState } from "react";
import type { EventItem, DynamicSettings } from "../types";
import { registerEvent } from "../lib/api";

export function RegistrationModal({ event, settings, onClose }: { event: EventItem; settings: DynamicSettings; onClose: () => void }) {
  const [payerName, setPayerName] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [attendeeName, setAttendeeName] = useState("");
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [mpesaCode, setMpesaCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (sameWhatsapp) setWhatsapp(payerPhone); }, [sameWhatsapp, payerPhone]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res: any = await registerEvent({ eventId: event.id, eventTitle: event.title, feeType: event.fee_type, payerName, payerPhone, attendeeName, contactWhatsapp: sameWhatsapp ? payerPhone : whatsapp, mpesaCode: event.fee_type === "PAID" ? mpesaCode : "" });
      if (res?.error) throw new Error(res.error);
      setSuccess(true);
    } catch (err: any) { setError(err.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="w-full max-h-[94vh] overflow-y-auto rounded-t-[28px] bg-white sm:max-w-[672px] sm:rounded-[28px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-sand bg-terracotta-cream p-6">
          <div>
            <p className="font-ui text-xs text-terracotta-text">Event registration</p>
            <h3 className="font-heading text-xl text-ink">{event.title}</h3>
            <p className="font-ui text-xs text-muted">{event.date} • {event.time} • {event.fee_type === "PAID" ? `KES ${event.amount}` : "Free"}</p>
          </div>
          <button onClick={onClose} aria-label="Close registration modal" className="rounded-full bg-cream p-2">✕</button>
        </div>
        <div className="p-6">
          {success ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-plum/10 text-plum">✓</div>
              <p className="mt-4 font-ui text-xs text-terracotta-text">Registration received</p>
              <h4 className="mt-2 font-heading text-2xl text-ink">You’re almost there.</h4>
              <p className="mt-2 font-sans text-sm text-muted">{event.fee_type === "PAID" ? "We'll verify your M-Pesa payment shortly." : "Your free seat request has been received."}</p>
              <button onClick={onClose} className="mt-6 rounded-full bg-plum px-6 py-3 font-ui text-sm text-white">Back to events</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {event.fee_type === "PAID" && (
                <div className="rounded-2xl border border-sand bg-canvas p-4">
                  <p className="font-ui text-xs text-ink">{settings.mpesaMethod}: {settings.mpesaPaybillOrTill} <button type="button" onClick={() => { navigator.clipboard.writeText(settings.mpesaPaybillOrTill); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="ml-2 text-plum">Copy</button>
{copied && <span className="ml-2 rounded-full bg-plum/10 px-2 py-0.5 text-xs text-plum">number copied</span>}</p>
                  <p className="font-ui text-xs text-ink">Account: {settings.mpesaAccountName}</p>
                  <div className="mt-2 rounded-xl bg-white p-3 font-ui text-sm">Amount: KES {event.amount}</div>
                  <ol className="mt-3 list-decimal space-y-1 pl-5 font-sans text-xs text-muted">
                    <li>Open M-Pesa and choose Lipa na M-Pesa</li>
                    <li>Enter the Paybill and account details above</li>
                    <li>Keep the SMS code for this form</li>
                  </ol>
                </div>
              )}
              <input required placeholder="Payer’s Full Name" value={payerName} onChange={(e) => setPayerName(e.target.value)} className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-plum" />
              <input required type="tel" placeholder="07XX XXX XXX" value={payerPhone} onChange={(e) => setPayerPhone(e.target.value)} className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-plum" />
              <input required placeholder="Attendee / Daughter’s Full Name" value={attendeeName} onChange={(e) => setAttendeeName(e.target.value)} className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-plum" />
              <div>
                <input type="tel" placeholder="07XX XXX XXX" value={sameWhatsapp ? payerPhone : whatsapp} disabled={sameWhatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-plum disabled:bg-cream" />
                <label className="mt-2 flex items-center gap-2 font-ui text-xs text-muted">
                  <input type="checkbox" checked={sameWhatsapp} onChange={(e) => setSameWhatsapp(e.target.checked)} />
                  Same as payer’s number
                </label>
              </div>
              {event.fee_type === "PAID" && (
                <input required placeholder="e.g. SL84K92X1P" value={mpesaCode} onChange={(e) => setMpesaCode(e.target.value.toUpperCase())} className="w-full rounded-[12px] border border-sand px-4 py-3 font-sans text-sm uppercase focus:outline-none focus:ring-2 focus:ring-plum" />
              )}
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button disabled={loading} className="w-full rounded-full bg-plum py-3 font-ui text-sm text-white hover:bg-plum-dark disabled:opacity-60">
                {loading ? "Submitting..." : event.fee_type === "PAID" ? "Submit & Verify Registration" : "Request My Free Seat"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}