import { useEffect, useState } from "react";
import { submitFeedback, getBootstrapData, getMyFeedback } from "../lib/api";
import type { FeedbackItem } from "../types";
import { MessageSquareHeart } from "lucide-react";

export function FeedbackCorner({ feedback }: { feedback: FeedbackItem[] }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("Parent / Guardian");
  const [kind, setKind] = useState<"REVIEW" | "CONCERN">("REVIEW");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastCode, setLastCode] = useState("");
  const [published, setPublished] = useState<FeedbackItem[]>(feedback);
  const [mine, setMine] = useState<FeedbackItem[]>([]);
  const [lookupCode, setLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState<FeedbackItem[]>([]);

  function myFeedbackCodes() {
    try { return JSON.parse(localStorage.getItem("mdt_feedback_codes") || "[]"); } catch { return []; }
  }
  function loadMine() {
    const codes = myFeedbackCodes();
    if (codes.length) getMyFeedback(codes).then(setMine).catch(() => {});
  }
  useEffect(() => { getBootstrapData().then((d: any) => setPublished(d.feedback || [])).catch(() => {}); }, []);
  useEffect(() => { loadMine(); }, []);

  const threads = mine;
  const publishedComments = published.filter((f) => f.status === "PUBLISHED");

  async function submit() {
    if (sending || !message.trim()) return;
    setSending(true);
    try {
      const res: any = await submitFeedback({ authorName: name || "Anonymous", contact, role, kind, message });
      setSent(true); setLastCode(res?.reference_code || ""); setName(""); setContact(""); setMessage("");
      getBootstrapData().then((d: any) => setPublished(d.feedback || [])).catch(() => {});
      loadMine();
    } finally {
      setSending(false);
    }
  }

  async function lookupByCode() {
    const code = (lookupCode || "").trim();
    if (!code) return;
    const items = await getMyFeedback(code);
    setLookupResult(items);
  }

  return (
    <div className="w-full min-w-0">
      <h2 className="font-heading text-2xl text-ink">Feedback Corner</h2>
      <p className="font-sans text-sm text-muted">Share a reflection, review, or private concern with us.</p>
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full">
        <div className="lg:col-span-6 w-full min-w-0">
          <div className="bg-canvas border border-sand rounded-2xl p-5 sm:p-6 w-full min-w-0">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-4 py-2.5 rounded-xl bg-white border border-sand" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Optional contact for reply" className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white border border-sand" />
            <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white border border-sand">
              <option>Parent / Guardian</option><option>Young Woman / Mentee</option><option>Community Member</option>
            </select>
            <div className="mt-3 grid grid-cols-2 gap-2 w-full">
              <button onClick={() => setKind("REVIEW")} className={`rounded-full px-4 py-2 text-sm ${kind === "REVIEW" ? "bg-plum text-white" : "border border-sand"}`}>Review / Encouragement</button>
              <button onClick={() => setKind("CONCERN")} className={`rounded-full px-4 py-2 text-sm ${kind === "CONCERN" ? "bg-plum text-white" : "border border-sand"}`}>Private Concern</button>
            </div>
            <textarea value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }} placeholder="Message" rows={5} className="mt-3 w-full min-h-[130px] px-4 py-3 rounded-xl bg-white border border-sand resize-y" />
            <button onClick={submit} disabled={sending} className="mt-4 w-full py-3 rounded-full bg-plum hover:bg-plum-dark text-white font-medium disabled:opacity-60">{sending ? "Sending…" : "Send Message"}</button>
            {sent && (
              <div className="mt-3 rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                <p className="font-ui font-semibold">Sent! Your message was delivered privately.</p>
                {lastCode && <p className="mt-1 font-ui text-xs">Reference code: <span className="font-mono">{lastCode}</span> — save this to view your replies later.</p>}
              </div>
            )}
            {lastCode && !sent && (
              <div className="mt-3 rounded-xl bg-plum/10 border border-plum/30 p-3 text-sm text-plum">
                <p className="font-ui font-semibold">Reference code: <span className="font-mono">{lastCode}</span> — save this to view your replies later.</p>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-6 w-full min-w-0 space-y-4">
          <h3 className="font-heading text-xl text-ink">Retrieve a past message</h3>
          <div className="rounded-2xl border border-sand bg-canvas p-4 space-y-3">
            <input value={lookupCode} onChange={(e) => setLookupCode(e.target.value)} placeholder="Enter your reference code (e.g. MDT-XXXX)" className="w-full px-4 py-2.5 rounded-xl bg-white border border-sand" />
            <button onClick={lookupByCode} className="w-full py-2.5 rounded-full bg-plum text-white font-medium text-sm">Retrieve my message</button>
            {lookupResult.length > 0 && (
              <div className="space-y-2">
                {lookupResult.map((f) => (
                  <div key={f.id} className="self-start max-w-[85%] bg-white border border-sand text-ink rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <p className="font-ui text-xs text-muted">{f.author_name} · {f.role}</p>
                    <p className="font-sans text-sm">{f.message}</p>
                    <p className="font-ui text-[10px] text-muted mt-1">{f.created_at?.slice(0,16).replace("T"," ")}</p>
                    {f.reply ? (
                      <div className="self-end max-w-[85%] bg-plum text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm ml-auto mt-2">
                        <p className="font-ui text-xs text-white/80">My Daughter's Talk Team</p>
                        <p className="font-sans text-sm">{f.reply}</p>
                        <p className="font-ui text-[10px] text-white/70 mt-1">{f.replied_at?.slice(0,16).replace("T"," ")}</p>
                      </div>
                    ) : (
                      <div className="self-end text-xs text-muted bg-white/80 border border-sand rounded-full px-3 py-1 ml-auto mt-2">Sent privately · Awaiting reply</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <h3 className="font-heading text-xl text-ink">Your Private Messages &amp; Replies</h3>
          <div className="rounded-2xl border border-sand bg-canvas p-4 space-y-3" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239E4770' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3E%3E/svg%3E\")" }}>
            {threads.length === 0 && (
              <div className="text-center py-6">
                <MessageSquareHeart className="mx-auto w-6 h-6 text-plum" />
                <p className="mt-2 font-sans text-sm text-muted">Messages are private. Send a message to get your reference code, then retrieve your replies here.</p>
              </div>
            )}
            {threads.map((f) => (
              <div key={f.id} className="space-y-2">
                <div className="self-start max-w-[85%] bg-white border border-sand text-ink rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <p className="font-ui text-xs text-muted">{f.author_name} · {f.role}</p>
                  <p className="font-sans text-sm">{f.message}</p>
                  <p className="font-ui text-[10px] text-muted mt-1">{f.created_at?.slice(0,16).replace("T"," ")}</p>
                </div>
                {f.reply ? (
                  <div className="self-end max-w-[85%] bg-plum text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm ml-auto">
                    <p className="font-ui text-xs text-white/80">My Daughter's Talk Team</p>
                    <p className="font-sans text-sm">{f.reply}</p>
                    <p className="font-ui text-[10px] text-white/70 mt-1">{f.replied_at?.slice(0,16).replace("T"," ")}</p>
                  </div>
                ) : (
                  <div className="self-end text-xs text-muted bg-white/80 border border-sand rounded-full px-3 py-1 ml-auto">Sent privately · Awaiting reply</div>
                )}
              </div>
            ))}
          </div>
          <h3 className="font-heading text-xl text-ink">Published Comments</h3>
          <div className="rounded-2xl border border-sand bg-white p-4 space-y-3">
            {publishedComments.length === 0 ? (
              <div className="text-center py-6">
                <p className="font-sans text-sm text-muted">No published comments yet.</p>
              </div>
            ) : (
              publishedComments.map((f) => (
                <div key={f.id} className="rounded-xl border border-sand bg-canvas p-3">
                  <p className="font-sans text-sm text-ink leading-relaxed">“{f.message}”</p>
                  <div className="mt-2 flex items-center gap-2">
                    <p className="font-ui text-xs text-ink">{f.author_name}</p>
                    <span className="rounded-full bg-cream px-2 py-0.5 font-ui text-xs text-muted">{f.role}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
