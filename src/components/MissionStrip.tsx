export function MissionStrip() {
  const items = [
    { n: "01", t: "Moral Uprightness", d: "To help our daughters to be morally upright." },
    { n: "02", t: "Teenage Pregnancy Prevention", d: "To campaign against teenage pregnancies." },
    { n: "03", t: "Empowering Ages 11–19", d: "To interact and empower girls aged 11yrs–19 years." },
    { n: "04", t: "Godly Daughters", d: "To raise a godly daughter in the community." },
  ];
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 lg:px-12">
      <div className="rounded-[28px] border border-sand bg-white shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)]">
        <div className="border-b border-sand px-6 py-4">
          <p className="text-xs font-semibold tracking-widest uppercase text-terracotta-text">Objectives of this forum</p>
        </div>
        <div className="grid divide-y divide-sand sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {items.map((it) => (
            <div key={it.n} className="p-6 sm:p-7">
              <p className="font-ui text-xs text-terracotta">{it.n}</p>
              <h3 className="mt-2 font-heading text-xl text-ink">{it.t}</h3>
              <p className="mt-1 font-sans text-sm text-muted">{it.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}