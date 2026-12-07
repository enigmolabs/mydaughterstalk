import { useEffect, useState } from "react";
import { getBootstrapData } from "../lib/api";
import type { GalleryItem, DynamicSettings } from "../types";
import { GalleryCollage } from "../components/GalleryCollage";
import { Footer } from "../components/Footer";
import { EnigmoDock } from "../components/EnigmoDock";

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<DynamicSettings | null>(null);
  useEffect(() => { getBootstrapData().then((d: any) => { setItems(d.gallery || []); setSettings(d.settings); }); }, []);
  if (!settings) return <div className="min-h-screen bg-canvas" />;
  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
        <a href="#/" className="font-ui text-sm text-plum">← Back to home</a>
        <h1 className="mt-4 font-heading text-3xl text-ink">Gallery</h1>
        <p className="font-sans text-sm text-muted">Travels, behind-the-scenes, and everyday consistency.</p>
      </div>
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-12">
        <GalleryCollage items={items} />
      </div>
      <Footer settings={settings} />
      <EnigmoDock settings={settings} />
    </div>
  );
}