import { useState } from "react";
import type { DynamicSettings, EventItem, PostItem, RegistrationItem, GalleryItem, FeedbackItem } from "../../types";
import { getAdminBootstrap } from "../../lib/api";
import { RegistrationsTab } from "./RegistrationsTab";
import { EventsTab } from "./EventsTab";
import { PostsTab } from "./PostsTab";
import { SettingsTab } from "./SettingsTab";
import { FeedbackTab } from "./FeedbackTab";
import { EventGroupsTab } from "./EventGroupsTab";
import { GalleryTab } from "./GalleryTab";

type Data = { settings: DynamicSettings; events: EventItem[]; posts: PostItem[]; registrations: RegistrationItem[]; gallery: GalleryItem[]; feedback: FeedbackItem[]; eventUpdates: any[]; eventAccessCodes: any[] };

export function AdminDashboard({ data, password, onLogout, setLoaderStage }: { data: Data; password: string; onLogout: () => void; setLoaderStage: (stage: "show" | "exiting" | "gone") => void }) {
  const [tab, setTab] = useState("registrations");
  const [d, setD] = useState(data);
  const refresh = async () => {
    setLoaderStage("show");
    try {
      const nd = await getAdminBootstrap();
      if (nd) setD(nd as Data);
    } catch {
      // Keep current data on failure; the shell loader still exits below so
      // the dashboard never spins forever on a backend error.
    } finally {
      setLoaderStage("exiting");
      window.setTimeout(() => setLoaderStage("gone"), 500);
    }
  };
  const pending = d.registrations.filter((r) => r.status === "PENDING").length;
  const tabs = [
    { id: "registrations", label: `Verify Payments (${pending})` },
    { id: "events", label: "Events & Workshops" },
    { id: "posts", label: "My Talk & Projects" },
    { id: "settings", label: "Contact & M-Pesa Settings" },
    { id: "gallery", label: "Gallery" },
    { id: "feedback", label: "Feedback" },
{ id: "eventGroups", label: "Event Groups" },
  ];
  return (
    <div className="min-h-screen bg-canvas">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-sand bg-white px-5 py-4">
        <h1 className="font-heading text-xl text-ink">My Daughter’s Talk — Admin</h1>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-terracotta-soft px-3 py-1 font-ui text-xs text-terracotta-text">{pending} Pending</span>
          <a href="#/" className="font-ui text-sm text-plum">View Live Site ↗</a>
          <button onClick={() => window.location.reload()} className="font-ui text-sm text-muted">Refresh</button>
          <button onClick={onLogout} className="font-ui text-sm text-muted">Log out</button>
        </div>
      </header>
      <div className="mx-auto max-w-[1280px] px-5 py-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-full px-4 py-2 font-ui text-sm whitespace-nowrap ${tab === t.id ? "bg-plum text-white" : "border border-sand bg-white text-ink"}`}>{t.label}</button>
          ))}
        </div>
        <div className="mt-6">
          {tab === "registrations" && <RegistrationsTab registrations={d.registrations} password={password} onRefresh={refresh} />}
          {tab === "events" && <EventsTab events={d.events} password={password} onRefresh={refresh} />}
          {tab === "posts" && <PostsTab posts={d.posts} password={password} onRefresh={refresh} />}
          {tab === "settings" && <SettingsTab settings={d.settings} password={password} onRefresh={refresh} />}
          {tab === "gallery" && <GalleryTab gallery={d.gallery || []} password={password} onRefresh={refresh} />}
          {tab === "feedback" && <FeedbackTab feedback={d.feedback || []} onRefresh={refresh} />}
 {tab === "eventGroups" && <EventGroupsTab events={d.events} registrations={d.registrations} updates={d.eventUpdates || []} accessCodes={d.eventAccessCodes || []} password={password} onRefresh={refresh} />}
        </div>
      </div>
    </div>
  );
}