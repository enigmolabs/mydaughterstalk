import { useEffect, useState } from "react";
import { PageLoader } from "./components/PageLoader";
import { HomePage } from "./pages/HomePage";
import { AdminPage } from "./pages/AdminPage";
import { TalkAndProjectsPage } from "./pages/TalkAndProjectsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { EventsPage } from "./pages/EventsPage";
import { EventUpdatesPage } from "./pages/EventUpdatesPage";

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [path, setPath] = useState(window.location.hash.replace("#", "") || "");
  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace("#", "") || "");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  if (showLoader) return <PageLoader onFinish={() => setShowLoader(false)} />;
  if (path.startsWith("/admin")) return <AdminPage />;
  if (path.startsWith("/talk-and-projects")) return <TalkAndProjectsPage />;
  if (path.startsWith("/gallery")) return <GalleryPage />;
  if (path.startsWith("/event-updates")) return <EventUpdatesPage />;
  if (path.startsWith("/events")) return <EventsPage />;
  return <HomePage />;
}