import { useState } from "react";
import type { EventItem } from "../../types";
import { uploadImage, createEvent, updateEvent, toggleEventStatus, deleteEvent, resolveImageUrl } from "../../lib/api";
import { ImageDropzone } from "./ImageDropzone";

export function EventsTab({ events, password, onRefresh }: { events: EventItem[]; password: string; onRefresh: () => void }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [feeType, setFeeType] = useState<"PAID" | "FREE">("PAID");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [flyerUploadError, setFlyerUploadError] = useState("");
  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerFileName, setBannerFileName] = useState("");
  const [bannerUploadError, setBannerUploadError] = useState("");
  const [prepChecklist, setPrepChecklist] = useState("");
  const [openChecklistId, setOpenChecklistId] = useState<string | null>(null);
  const [checklistDraft, setChecklistDraft] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function publish() {
    if (busy) return;
    setBusy("publish");
    try {
      await createEvent({ title, date, time, location, feeType, amount, description, imageUrl, bannerUrl, prepChecklist, password });
      setTitle(""); setDate(""); setTime(""); setLocation(""); setAmount(""); setDescription(""); setImageUrl(""); setFileName(""); setFlyerUploadError(""); setBannerUrl(""); setBannerFileName(""); setBannerUploadError(""); setPrepChecklist("");
      setDone("Event published!");
      onRefresh();
    } finally { setBusy(null); }
  }

  async function saveChecklist(id: string) {
    if (busy) return;
    setBusy("checklist");
    try {
      await updateEvent({ id, prepChecklist: checklistDraft, password });
      setOpenChecklistId(null);
      setDone("Checklist saved!");
      onRefresh();
    } finally { setBusy(null); }
  }

  async function toggle(id: string, status: "OPEN" | "CLOSED") {
    if (busy) return;
    setBusy("toggle");
    try {
      await toggleEventStatus(id, status === "OPEN" ? "CLOSED" : "OPEN", password);
      setDone(status === "OPEN" ? "Event closed." : "Event reopened.");
      onRefresh();
    } finally { setBusy(null); }
  }

  async function remove(id: string) {
    if (busy) return;
    setBusy("delete");
    try {
      await deleteEvent(id);
      setDeletingId(null);
      setDone("Event deleted.");
      onRefresh();
    } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      {done && <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">{done}</div>}
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <p className="font-ui text-xs text-muted text-terracotta-text mb-1">Event Flyer / Poster</p>
        <ImageDropzone onFiles={async (files) => {
          const file = files[0]; if (!file) return;
          setUploading(true); setFlyerUploadError(""); setFileName(file.name);
          const res: any = await uploadImage(file);
          if (res?.url) setImageUrl(res.url); else setFlyerUploadError("Upload failed");
          setUploading(false);
        }} />
        {uploading && <p className="mt-2 text-xs text-muted">Uploading flyer...</p>}
        {flyerUploadError && <p className="mt-2 text-xs text-red-600">{flyerUploadError}</p>}
        {imageUrl && (
          <div className="mt-3 flex items-center gap-3">
            <img src={resolveImageUrl(imageUrl)} alt="preview" className="h-20 w-20 rounded-xl border border-sand object-cover" />
            <div>
              <p className="font-ui text-xs text-ink">{fileName}</p>
              <button onClick={() => { setImageUrl(""); setFileName(""); setFlyerUploadError(""); }} className="font-ui text-xs text-plum">Remove</button>
            </div>
          </div>
        )}
        <p className="font-ui text-xs text-muted text-terracotta-text mb-1">Banner Image (wide banner shown at the top of the event page)</p>
        <ImageDropzone onFiles={async (files) => {
          const file = files[0]; if (!file) return;
          setBannerUploading(true); setBannerUploadError(""); setBannerFileName(file.name);
          const res: any = await uploadImage(file);
          if (res?.url) setBannerUrl(res.url); else setBannerUploadError("Banner upload failed");
          setBannerUploading(false);
        }} />
        {bannerUploading && <p className="mt-2 text-xs text-muted">Uploading banner...</p>}
        {bannerUploadError && <p className="mt-2 text-xs text-red-600">{bannerUploadError}</p>}
        {bannerUrl && (
          <div className="mt-3 flex items-center gap-3">
            <img src={resolveImageUrl(bannerUrl)} alt="banner preview" className="h-20 w-20 rounded-xl border border-sand object-cover" />
            <div>
              <p className="font-ui text-xs text-ink">{bannerFileName}</p>
              <button onClick={() => { setBannerUrl(""); setBannerFileName(""); }} className="font-ui text-xs text-plum">Remove</button>
            </div>
          </div>
        )}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Date e.g. 24 AUG" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Time" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Venue/Location" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <div className="flex gap-2">
          <button onClick={() => setFeeType("PAID")} className={`rounded-full px-4 py-2 text-sm ${feeType === "PAID" ? "bg-plum text-white" : "border border-sand"}`}>Paid Workshop</button>
          <button onClick={() => setFeeType("FREE")} className={`rounded-full px-4 py-2 text-sm ${feeType === "FREE" ? "bg-plum text-white" : "border border-sand"}`}>Free Seminar</button>
        </div>
        {feeType === "PAID" && <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (KES)" className="w-full rounded-[12px] border border-sand px-4 py-2" />}
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full rounded-[12px] border border-sand px-4 py-2" />
        <div>
          <span className="font-ui text-sm text-ink">Preparation Checklist / What to Bring</span>
          <p className="font-ui text-xs text-muted">One item per line. Leave blank to use the default checklist.</p>
          <textarea value={prepChecklist} onChange={(e) => setPrepChecklist(e.target.value)} rows={4} placeholder={"A notebook and pen for session notes\nArrive 15 minutes before the session starts"} className="mt-1 w-full rounded-[12px] border border-sand px-4 py-2 font-sans text-sm" />
        </div>
        <button onClick={publish} disabled={!!busy} className="rounded-full bg-plum px-6 py-3 font-ui text-sm text-white disabled:opacity-60">{busy === "publish" ? "Publishing…" : "Publish Event"}</button>
      </div>
      <div className="space-y-3">
        <h3 className="font-heading text-lg text-ink">Existing Events</h3>
        {events.map((e) => {
          const isDeleting = deletingId === e.id;
          const isEditingChecklist = openChecklistId === e.id;
          return (
            <div key={e.id} className="rounded-[16px] border border-sand bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-ui text-sm">{e.title} — {e.status}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setOpenChecklistId(isEditingChecklist ? null : e.id); setChecklistDraft(e.prep_checklist || ""); }} className="rounded-full border border-sand px-3 py-1 text-xs">
                    Checklist
                  </button>
                  <button onClick={() => toggle(e.id, e.status)} disabled={!!busy} className="rounded-full border border-sand px-3 py-1 text-xs disabled:opacity-60">
                    {e.status === "OPEN" ? "Close Registration" : "Reopen"}
                  </button>
                  {isDeleting ? (
                    <>
                      <button onClick={() => remove(e.id)} disabled={!!busy} className="rounded-full bg-plum px-3 py-1 text-xs text-white disabled:opacity-60">{busy === "delete" ? "Deleting…" : "Delete"}</button>
                      <button onClick={() => setDeletingId(null)} className="rounded-full border border-sand px-3 py-1 text-xs text-muted">Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => setDeletingId(e.id)} className="rounded-full border border-[#D97757] px-3 py-1 text-xs text-[#D97757] hover:bg-[#D97757] hover:text-white">Delete</button>
                  )}
                </div>
              </div>
              {isEditingChecklist && (
                <div className="mt-3">
                  <p className="font-ui text-xs text-muted">One item per line. Leave blank to use the default checklist.</p>
                  <textarea value={checklistDraft} onChange={(ev) => setChecklistDraft(ev.target.value)} rows={4} className="mt-1 w-full rounded-[12px] border border-sand px-4 py-2 font-sans text-sm" />
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => saveChecklist(e.id)} disabled={!!busy} className="rounded-full bg-plum px-4 py-1.5 text-xs text-white disabled:opacity-60">{busy === "checklist" ? "Saving…" : "Save Checklist"}</button>
                    <button onClick={() => setOpenChecklistId(null)} className="rounded-full border border-sand px-4 py-1.5 text-xs text-muted">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}