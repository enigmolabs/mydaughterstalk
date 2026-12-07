import { useEffect, useState } from "react";
import { MessageSquareHeart } from "lucide-react";
import { getBootstrapData } from "../lib/api";
import type { DynamicSettings, EventItem, PostItem, GalleryItem, FeedbackItem } from "../types";
import { FeedbackCorner } from "../components/FeedbackCorner";
import { PublishedReviewsSection } from "../components/PublishedReviewsSection";
import { GalleryCollage } from "../components/GalleryCollage";
import { Navbar } from "../components/Navbar";
import { Hero } from "../components/Hero";
import { MissionStrip } from "../components/MissionStrip";
import { EventsSection } from "../components/EventsSection";
import { TalkAndProjects } from "../components/TalkAndProjects";
import { Footer } from "../components/Footer";
import { EnigmoDock } from "../components/EnigmoDock";
import { RegistrationModal } from "../components/RegistrationModal";

export function HomePage() {
  const [settings, setSettings] = useState<DynamicSettings | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBootstrapData().then((d: any) => {
      setSettings(d.settings); setEvents(d.events); setPosts(d.posts); setGallery(d.gallery || []); setFeedback(d.feedback || []); setLoading(false);
    });
  }, []);

  if (loading || !settings) return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="w-20 h-1 bg-sand rounded-full animate-pulse" />
        <div className="w-48 h-8 bg-sand rounded-lg animate-pulse" />
        <div className="space-y-2 w-full max-w-xs">
          <div className="h-4 bg-sand rounded animate-pulse" />
          <div className="h-3 bg-sand rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-sand rounded animate-pulse" />
          <div className="h-3 bg-sand rounded w-1/2 animate-pulse" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="overflow-x-clip">
      <Navbar />
      <Hero events={events} settings={settings} />
      <MissionStrip />
      <EventsSection events={events} onRegister={setSelected} />
      <TalkAndProjects posts={posts} />
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
        <GalleryCollage items={gallery} limit={8} />
      </div>
      <button onClick={() => setFeedbackOpen(true)} aria-label="Send us feedback" className="feedback-btn">
        <MessageSquareHeart className="feedback-icon w-4 h-4 text-white shrink-0" strokeWidth={1.8} /> Feedback
      </button>
      <PublishedReviewsSection feedback={feedback} />
      <Footer settings={settings} />
      {feedbackOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4" onClick={() => setFeedbackOpen(false)}>
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-sand bg-white p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setFeedbackOpen(false)} className="absolute right-4 top-4 text-xl text-muted">×</button>
            <FeedbackCorner feedback={feedback} />
            <button onClick={() => setFeedbackOpen(false)} className="mt-4 rounded-full bg-plum px-6 py-2 font-ui text-sm text-white">Close</button>
          </div>
        </div>
      )}
      <EnigmoDock settings={settings} />
      {selected && <RegistrationModal event={selected} settings={settings} onClose={() => setSelected(null)} />}
    </div>
  );
}