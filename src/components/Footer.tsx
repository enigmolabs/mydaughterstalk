import type { DynamicSettings } from "../types";

export function Footer({ settings }: { settings: DynamicSettings }) {
  return (
    <footer className="border-t border-sand pb-28 md:pb-12">
      <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-8 lg:px-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="font-heading text-xl text-ink">My Daughter’s Talk.</h3>
            <p className="mt-2 font-sans text-sm text-muted">Empowering young women.</p>
          </div>
          <div className="flex flex-col gap-2 font-ui text-sm text-muted">
            {settings.instagramUrl && <a href={settings.instagramUrl}>Instagram</a>}
            {settings.tiktokUrl && <a href={settings.tiktokUrl}>TikTok</a>}
            {settings.facebookUrl && <a href={settings.facebookUrl}>Facebook</a>}
            {settings.youtubeUrl && <a href={settings.youtubeUrl}>YouTube</a>}
          </div>
          <div className="font-ui text-sm text-muted">
            <p>{settings.email}</p>
            <p>{settings.callPhone}</p>
            <p>{settings.location}</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-1 border-t border-sand pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-ui text-xs text-muted">© 2025 My Daughter’s Talk. All rights reserved.</p>
          <p className="font-ui text-xs text-muted">Developed by <span className="font-semibold text-ink">Enigmo Labs</span></p>
        </div>
      </div>
    </footer>
  );
}