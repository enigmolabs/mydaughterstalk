import { useEffect, useState } from "react";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`sticky top-0 z-40 h-[72px] border-b border-sand/80 bg-[#FAF7F2]/95 backdrop-blur-md transition-shadow duration-200 ${scrolled ? "shadow-sm" : ""}`}>
      <div className="mx-auto grid h-full max-w-[1280px] grid-cols-3 items-center px-5 md:px-8 lg:px-12">
        <a href="#" className="font-heading text-xl text-ink justify-self-start">My Daughter’s Talk<span className="text-plum">.</span></a>
        <nav className="hidden items-center justify-center gap-6 lg:gap-8 md:flex">
          <a href="#about" className="whitespace-nowrap font-ui text-sm text-ink hover:text-plum">About</a>
          <a href="#events" className="whitespace-nowrap font-ui text-sm text-ink hover:text-plum">Events & Workshops</a>
          <a href="#journal" className="whitespace-nowrap font-ui text-sm text-ink hover:text-plum">Talk & Projects</a>
          <a href="#/gallery" className="whitespace-nowrap font-ui text-sm text-ink hover:text-plum">Gallery</a>
        </nav>
        <div className="hidden justify-self-end md:block">
          <a href="#events" className="rounded-full bg-plum px-5 py-2 font-ui text-sm text-white hover:bg-plum-dark">Upcoming Events</a>
        </div>
        <button className="md:hidden col-start-3 justify-self-end" onClick={() => setOpen(!open)} aria-label="Menu">{open ? "✕" : "☰"}</button>
      </div>
      {open && (
        <div className="border-t border-sand bg-canvas md:hidden">
          <div className="flex flex-col gap-4 px-5 py-4">
            <a href="#about" onClick={() => setOpen(false)} className="font-ui text-sm">About</a>
            <a href="#events" onClick={() => setOpen(false)} className="font-ui text-sm">Events & Workshops</a>
            <a href="#journal" onClick={() => setOpen(false)} className="font-ui text-sm">Talk & Projects</a>
          </div>
        </div>
      )}
    </header>
  );
}