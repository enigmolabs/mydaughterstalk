import { useEffect, useState } from "react";
import { PageLoader } from "./components/PageLoader";
import { HomePage } from "./pages/HomePage";
import { AdminPage } from "./pages/AdminPage";
import { TalkAndProjectsPage } from "./pages/TalkAndProjectsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { EventsPage } from "./pages/EventsPage";
import { EventUpdatesPage } from "./pages/EventUpdatesPage";

export default function App() {
  const [loaderStage, setLoaderStage] = useState<"show" | "exiting" | "gone">("show");
  const [dataReady, setDataReady] = useState(false);
  const [path, setPath] = useState(window.location.hash.replace("#", "") || "");

  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace("#", "") || "");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // When HomePage data is ready and loader is still showing, start exit
  useEffect(() => {
    if (dataReady && loaderStage === "show") {
      setLoaderStage("exiting");
    }
  }, [dataReady, loaderStage]);

  const onLoaderExited = () => setLoaderStage("gone");

  const pageContent = (
    <>
      {path.startsWith("/admin") && <AdminPage />}
      {path.startsWith("/talk-and-projects") && <TalkAndProjectsPage />}
      {path.startsWith("/gallery") && <GalleryPage />}
      {path.startsWith("/event-updates") && <EventUpdatesPage />}
      {path.startsWith("/events") && <EventsPage />}
      {!path.startsWith("/admin") &&
        !path.startsWith("/talk-and-projects") &&
        !path.startsWith("/gallery") &&
        !path.startsWith("/event-updates") &&
        !path.startsWith("/events") && (
          <HomePage onDataReady={() => setDataReady(true)} />
        )}
    </>
  );

  return (
    <div className="relative min-h-screen bg-canvas">
      {pageContent}
      {loaderStage !== "gone" && (
        <PageLoader exiting={loaderStage === "exiting"} onExited={onLoaderExited} />
      )}
    </div>
  );
}
