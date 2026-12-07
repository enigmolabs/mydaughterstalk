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

  // Reset loader when navigating INTO a data route (home or admin)
  useEffect(() => {
    const isDataRoute = path === "" || path === "/" || path.startsWith("/admin") || path.startsWith("/event-updates");
    if (isDataRoute && loaderStage === "gone") {
      setDataReady(false);
      setLoaderStage("show");
    }
  }, [path]); // only run on path change, not loaderStage

  // Exit loader once current route's data is ready
  useEffect(() => {
    if (dataReady && loaderStage === "show") {
      setLoaderStage("exiting");
    }
  }, [dataReady, loaderStage]);

  const onLoaderExited = () => setLoaderStage("gone");

  const pageContent = (
    <>
      {path.startsWith("/admin") && <AdminPage onDataReady={() => setDataReady(true)} setLoaderStage={setLoaderStage} />}
      {path.startsWith("/talk-and-projects") && <TalkAndProjectsPage />}
      {path.startsWith("/gallery") && <GalleryPage />}
      {path.startsWith("/event-updates") && <EventUpdatesPage onDataReady={() => setDataReady(true)} />}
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
