import type { EventItem, DynamicSettings } from "../types";
import { resolveImageUrl } from "../lib/api";

export function Hero({ events, settings }: { events: EventItem[]; settings: DynamicSettings }) {
  const next = events?.find((e) => e.status === "OPEN");
  const nextLabel = next ? `${next.date} • ${next.title}` : "24 August • Limited seats";
  const heroImg = resolveImageUrl(settings.heroImageUrl || events?.find((e) => e.image_url)?.image_url || "");
  return (
    <section id="about" className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 lg:px-12">
      <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <span className="inline-block w-fit rounded-full bg-terracotta-soft px-4 py-1 font-ui text-xs text-terracotta-text uppercase tracking-widest">MENTORSHIP · SEMINARS · SAFE SPACES</span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.1] tracking-tight text-[#2D3A3A]">Raising confident, grounded & <span className="italic text-plum">fearless</span> young women.</h1>
          <p className="text-base sm:text-lg text-[#5C6B6B] leading-relaxed max-w-xl">A thoughtful space for young women and the people raising them—to talk honestly, grow courageously, and walk into the future with confidence.</p>
          <div className="flex flex-wrap gap-4">
            <a href="#events" className="rounded-full bg-plum px-6 py-3 font-ui text-sm text-white hover:bg-plum-dark hover:-translate-y-0.5 transition">Explore Workshops</a>
            <a href="#journal" className="rounded-full border border-sand bg-cream px-6 py-3 font-ui text-sm text-ink">Read Her Journal</a>
          </div>
        </div>
        <div className="lg:col-span-6 relative">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-full bg-terracotta/30" />
          <div className="relative overflow-hidden rounded-[28px] border border-sand shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)] bg-cream max-h-[500px] sm:max-h-[540px] lg:h-[540px] w-full flex items-center justify-center">
            {heroImg ? (
              <img src={resolveImageUrl(heroImg)} alt="Mentorship" className="h-full w-full object-cover object-top" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
            ) : (
              <span className="font-heading text-2xl text-plum">My Daughter’s Talk</span>
            )}
          </div>
          <div className="absolute -bottom-6 left-6 rounded-2xl border border-white/60 bg-white/85 p-4 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="text-terracotta">📅</span>
              <div>
                <p className="font-ui text-xs text-terracotta-text">Next Private Workshop</p>
                <p className="font-heading text-sm text-ink">{nextLabel}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}