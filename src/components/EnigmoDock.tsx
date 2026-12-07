import type { DynamicSettings } from "../types";
import { buildWhatsAppUrl } from "../lib/phone";

export function EnigmoDock({ settings }: { settings: DynamicSettings }) {
  return (
    <div className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-24px)] max-w-[430px] -translate-x-1/2 md:hidden">
      <div className="flex items-center justify-between gap-2 rounded-full border border-white/80 bg-canvas/90 px-3 py-2 backdrop-blur-md">
        <a href={buildWhatsAppUrl(settings.whatsappPhone, "Hi")} className="rounded-full bg-plum px-4 py-2 font-ui text-xs text-white">Chat on WhatsApp</a>
        <a href={`tel:${settings.callPhone}`} aria-label="Call My Daughter's Talk" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-plum shadow">📞</a>
        <a href="https://www.enigmolabs.co.ke" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-ink">⚡ Built by Enigmo Labs</a>
      </div>
    </div>
  );
}