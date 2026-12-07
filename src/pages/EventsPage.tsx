import { useEffect, useState } from "react";
import { getBootstrapData } from "../lib/api";
import type { EventItem, DynamicSettings } from "../types";
import { EventsSection } from "../components/EventsSection";
import { Footer } from "../components/Footer";
import { EnigmoDock } from "../components/EnigmoDock";
import { RegistrationModal } from "../components/RegistrationModal";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [settings, setSettings] = useState<DynamicSettings | null>(null);
  const [selected, setSelected] = useState<EventItem | null>(null);

  useEffect(() => {
    getBootstrapData().then((d: any) => { setEvents(d.events || []); setSettings(d.settings); });
  }, []);

  if (!settings) return <div className="min-h-screen bg-canvas" />;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
        <a href="#/" className="font-ui text-sm text-plum">← Back to home</a>
        <h1 className="mt-4 font-heading text-3xl text-ink">Upcoming seminars & workshops</h1>
        <p className="font-sans text-sm text-muted">Browse all scheduled mentorship sessions, workshops, and community dialogues.</p>
      </div>
      <EventsSection events={events} onRegister={setSelected} />
      {selected && <RegistrationModal event={selected} settings={settings} onClose={() => setSelected(null)} />}
      <Footer settings={settings} />
      <EnigmoDock settings={settings} />
    </div>
  );
}