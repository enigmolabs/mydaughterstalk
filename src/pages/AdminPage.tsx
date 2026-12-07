import { useState, useEffect } from "react";
import { getAdminBootstrap } from "../lib/api";
import type { DynamicSettings, EventItem, PostItem, RegistrationItem, GalleryItem, FeedbackItem } from "../types";
import { AdminDashboard } from "../components/admin/AdminDashboard";

type BootstrapData = { settings: DynamicSettings; events: EventItem[]; posts: PostItem[]; registrations: RegistrationItem[]; gallery: GalleryItem[]; feedback: FeedbackItem[]; eventUpdates: any[]; eventAccessCodes: any[] };

export function AdminPage({ onDataReady, setLoaderStage }: { onDataReady: () => void; setLoaderStage: (stage: "show" | "exiting" | "gone") => void }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("mdt_admin_auth") === "1");
  const [password, setPassword] = useState(() => sessionStorage.getItem("mdt_admin_pw") || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BootstrapData | null>(null);

  // Always resolve the shell loader: unauthenticated visitors see the login
  // screen immediately instead of a spinner that never exits.
  useEffect(() => {
    if (!authed) onDataReady();
  }, [authed, onDataReady]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    getAdminBootstrap()
      .then((d: BootstrapData) => { if (!cancelled) setData(d); })
      .catch(() => { if (!cancelled) setError("Could not load admin data. Check the Apps Script URL and deployment access."); })
      .finally(() => { if (!cancelled) { setLoading(false); onDataReady(); } });
    return () => { cancelled = true; };
  }, [authed, onDataReady]);

  function login() {
    const expected = import.meta.env.VITE_ADMIN_PASSWORD || "mdt-admin-2025";
    if (password === expected) {
      sessionStorage.setItem("mdt_admin_auth", "1");
      sessionStorage.setItem("mdt_admin_pw", password);
      setAuthed(true);
    } else setError("Incorrect password. Please try again.");
  }

  function logout() {
    sessionStorage.removeItem("mdt_admin_auth");
    sessionStorage.removeItem("mdt_admin_pw");
    setAuthed(false); setData(null); setPassword("");
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="w-full max-w-md rounded-[24px] border border-sand bg-white p-8 shadow-[0_10px_30px_-10px_rgba(45,58,58,0.08)]">
          <h1 className="font-heading text-2xl text-ink">My Daughter's Talk<span className="text-plum">.</span></h1>
          <p className="mt-1 font-ui text-sm text-muted">Admin Portal</p>
          <form onSubmit={(e) => { e.preventDefault(); login(); }} className="mt-6 space-y-4">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-[12px] border border-sand px-4 py-3" placeholder="Password" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="w-full rounded-full bg-plum py-3 font-ui text-sm text-white">Open Dashboard</button>
          </form>
          <a href="/" className="mt-4 block text-center font-ui text-xs text-muted">&larr; Back to website</a>
        </div>
      </div>
    );
  }
  if (loading) {
    return <div className="min-h-screen bg-canvas flex items-center justify-center"><div className="font-ui text-sm text-muted">Loading admin data&hellip;</div></div>;
  }
  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="w-full max-w-md rounded-[24px] border border-sand bg-white p-8 text-center">
          <p className="text-red-600 font-ui">{error}</p>
          <button onClick={logout} className="mt-4 font-ui text-sm text-plum">Log out &amp; retry</button>
        </div>
      </div>
    );
  }
  if (!data) return <div className="min-h-screen bg-canvas" />;
  return <AdminDashboard data={data} password={password} onLogout={logout} setLoaderStage={setLoaderStage} />;
}