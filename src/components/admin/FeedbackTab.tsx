import { useState } from "react";
import type { FeedbackItem } from "../../types";
import { updateFeedbackStatus, replyToFeedback, formatRelativeTime } from "../../lib/api";

export function FeedbackTab({ feedback, onRefresh }: { feedback: FeedbackItem[]; onRefresh?: () => void }) {
  const [filter, setFilter] = useState("all");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const [replySentId, setReplySentId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const list = feedback.filter((f) => {
    if (filter === "reviews") return f.kind === "REVIEW";
    if (filter === "concerns") return f.kind === "CONCERN" && !f.reply;
    if (filter === "pending") return f.status === "PENDING" && !f.reply;
    if (filter === "published") return f.status === "PUBLISHED";
    if (filter === "replied") return !!f.reply;
    return true;
  });
  async function update(id: string, status: "PUBLISHED" | "RESOLVED" | "PENDING") {
    if (busy) return;
    setBusy(id);
    try {
      const res = await updateFeedbackStatus(id, status);
      if (!res) throw new Error("Failed to update status");
      setDone(status === "PUBLISHED" ? "Published on site!" : status === "RESOLVED" ? "Marked as addressed." : "Hidden from site.");
      onRefresh?.();
    } catch (e) {
      setDone((e as Error).message || "Failed to update");
    } finally { setBusy(null); }
  }
  async function sendReply(id: string) {
    if (replying) return;
    setReplying(true);
    try {
      const res = await replyToFeedback(id, replyText);
      if (!res) throw new Error("Failed to send reply");
      setReplySentId(id); setReplyId(null); setReplyText("");
      onRefresh?.();
      setTimeout(() => setReplySentId(null), 4000);
    } catch (e) {
      setDone((e as Error).message || "Failed to send reply");
    } finally {
      setReplying(false);
    }
  }
  return (
    <div className="space-y-4">
      {done && <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">{done}</div>}
      <div className="flex gap-2">
{["all", "reviews", "concerns", "pending", "published", "replied"].map((f) => {
    const count = f === "all" ? feedback.length : f === "reviews" ? feedback.filter(x=>x.kind==="REVIEW").length : f === "concerns" ? feedback.filter(x=>x.kind==="CONCERN" && !x.reply).length : f === "pending" ? feedback.filter(x=>x.status==="PENDING" && !x.reply).length : f === "published" ? feedback.filter(x=>x.status==="PUBLISHED").length : feedback.filter(x=>!!x.reply).length;
      return (
      <button key={f} onClick={() => setFilter(f)} className={`rounded-full border border-sand px-3 py-1 font-ui text-xs ${filter === f ? "bg-plum text-white" : "text-ink bg-white"}`}>{f} ({count})</button>
    );
  })}
      </div>
      {list.map((f) => (
        <div key={f.id} className="rounded-[22px] border border-sand bg-white p-5">
          <p className="font-ui text-sm text-ink">{f.author_name} <span className="text-xs text-muted">({f.role})</span> {f.status === "PUBLISHED" && <span className="rounded-full bg-terracotta-soft px-2 py-0.5 font-ui text-xs text-terracotta-text">Published on Site</span>}</p>
          <p className="font-sans text-sm text-muted">{f.message}</p>
          <p className="font-sans text-xs text-muted">{formatRelativeTime(f.created_at)}</p>
          {f.reply && <p className="font-ui text-xs text-plum">Reply: {f.reply}</p>}
          {replySentId === f.id && <p className="font-ui text-xs text-green-600 font-semibold">Replied! Delivered to the sender.</p>}
          {replyId === f.id && (
            <div className="mt-2 space-y-2">
              <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} className="w-full rounded-[12px] border border-sand px-3 py-2" placeholder="Reply" />
              <button onClick={() => sendReply(f.id)} disabled={replying} className="rounded-full bg-plum px-3 py-1 text-xs text-white disabled:opacity-60">{replying ? "Sending…" : "Send Reply"}</button>
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <button onClick={() => update(f.id, "PUBLISHED")} disabled={!!busy} className="rounded-full bg-plum px-3 py-1 text-xs text-white disabled:opacity-60">Publish on Site</button>
            <button onClick={() => update(f.id, "RESOLVED")} disabled={!!busy} className="rounded-full border border-sand px-3 py-1 text-xs disabled:opacity-60">Mark Addressed</button>
            <button onClick={() => update(f.id, "PENDING")} disabled={!!busy} className="rounded-full border border-sand px-3 py-1 text-xs disabled:opacity-60">Unpublish / Hide</button>
            <button onClick={() => setReplyId(f.id)} className="rounded-full border border-sand px-3 py-1 text-xs">Reply</button>
          </div>
        </div>
      ))}
    </div>
  );
}