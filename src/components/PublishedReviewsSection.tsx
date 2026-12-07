import type { FeedbackItem } from "../types";

export function PublishedReviewsSection({ feedback }: { feedback: FeedbackItem[] }) {
  const published = feedback.filter((f) => f.status === "PUBLISHED" && f.kind === "REVIEW");
  if (!published.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 lg:px-12">
      <h2 className="font-heading text-3xl text-ink">Published Reviews</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {published.map((f) => (
          <div key={f.id} className="rounded-[24px] border border-sand bg-white p-5">
            <p className="font-sans text-sm text-ink leading-relaxed">“{f.message}”</p>
            <div className="mt-3 flex items-center gap-2">
              <p className="font-ui text-sm text-ink">{f.author_name}</p>
              <span className="rounded-full bg-cream px-2 py-0.5 font-ui text-xs text-muted">{f.role}</span>
            </div>
            {f.reply && <p className="mt-2 font-ui text-xs text-plum">Reply: {f.reply}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}