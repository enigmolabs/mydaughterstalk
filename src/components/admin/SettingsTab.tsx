import { useState } from "react";
import type { DynamicSettings } from "../../types";
import { updateSettings, resetPreviewData, uploadImage, resolveImageUrl } from "../../lib/api";
import { ImageDropzone } from "./ImageDropzone";
import { HeroImageEditor } from "./HeroImageEditor";

export function SettingsTab({ settings, password, onRefresh }: { settings: DynamicSettings; password: string; onRefresh: () => void }) {
  const [form, setForm] = useState<DynamicSettings>({ ...settings });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editorSrc, setEditorSrc] = useState<string | null>(null);
  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      await updateSettings({ ...form, password } as any);
      setSaved(true);
      onRefresh();
    } finally { setBusy(false); }
  }
  const field = (key: keyof DynamicSettings, label: string) => (
    <label className="block">
      <span className="font-ui text-sm text-ink">{label}</span>
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 w-full rounded-[12px] border border-sand px-4 py-2" />
    </label>
  );
  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Hero Image</h3>
        <ImageDropzone onFiles={(files) => {
          const file = files[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = () => setEditorSrc(String(reader.result));
          reader.readAsDataURL(file);
        }} />
        {form.heroImageUrl && <img src={resolveImageUrl(form.heroImageUrl)} alt="hero" className="h-24 rounded-lg mt-2" />}
        {editorSrc && <HeroImageEditor src={editorSrc} onApply={async (dataUrl) => {
          setEditorSrc(null);
          let url = dataUrl;
          try {
            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], "hero-image.jpg", { type: blob.type || "image/jpeg" });
            const res: any = await uploadImage(file);
            if (res?.url) url = res.url;
          } catch {}
          const next = { ...form, heroImageUrl: url };
          setForm(next);
          await updateSettings({ ...next, password } as any);
          onRefresh();
        }} onClose={() => setEditorSrc(null)} />}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">M-Pesa Payment Details</h3>
        <label className="block">
          <span className="font-ui text-sm text-ink">Payment Method</span>
          <select value={form.mpesaMethod} onChange={(e) => setForm({ ...form, mpesaMethod: e.target.value as any })} className="mt-1 w-full rounded-[12px] border border-sand px-4 py-2">
            <option value="Paybill">Paybill</option>
            <option value="Till">Till</option>
            <option value="Phone">Phone (Send Money)</option>
          </select>
        </label>
        {field("mpesaPaybillOrTill", `${form.mpesaMethod} Number`)}
        {field("mpesaAccountName", "M-Pesa Account Name")}
        {field("mpesaInstructions", "M-Pesa Instructions")}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Direct Contact</h3>
        {field("whatsappPhone", "WhatsApp Phone")}
        {field("callPhone", "Direct Call Phone")}
        {field("email", "Email")}
        {field("location", "Location")}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Social Media</h3>
        {field("instagramUrl", "Instagram URL")}
        {field("tiktokUrl", "TikTok URL")}
        {field("facebookUrl", "Facebook URL")}
        {field("youtubeUrl", "YouTube URL")}
      </div>
      <div className="rounded-[22px] border border-sand bg-white p-5 space-y-3">
        <h3 className="font-heading text-lg text-ink">Preparation Checklist / What to Bring</h3>
        <p className="font-ui text-xs text-muted">One item per line. Shown on each event's updates page.</p>
        <textarea
          value={form.prepChecklist}
          onChange={(e) => setForm({ ...form, prepChecklist: e.target.value })}
          rows={6}
          className="w-full rounded-[12px] border border-sand px-4 py-2 font-sans text-sm"
        />
      </div>
      <div className="flex gap-3">
        <button onClick={save} disabled={busy} className="rounded-full bg-plum px-6 py-3 font-ui text-sm text-white disabled:opacity-60">{busy ? "Saving…" : saved ? "Saved!" : "Save Settings"}</button>
        <button onClick={() => { resetPreviewData(); window.location.reload(); }} className="rounded-full border border-sand px-6 py-3 font-ui text-sm text-ink">Reset Demo Data</button>
      </div>
    </div>
  );
}