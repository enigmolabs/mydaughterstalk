import { useEffect, useState } from "react";
import "./PageLoader.css";

interface PageLoaderProps {
  exiting: boolean;
  onExited: () => void;
}

export function PageLoader({ exiting, onExited }: PageLoaderProps) {
  const [leaving, setLeaving] = useState(false);
  const mountTime = performance.now();

  useEffect(() => {
    if (!exiting || leaving) return;

    const startExit = () => {
      setLeaving(true);
      const timer = window.setTimeout(onExited, 500);
      return () => window.clearTimeout(timer);
    };

    const elapsed = performance.now() - mountTime;
    const remaining = Math.max(0, 900 - elapsed);
    const timer = window.setTimeout(startExit, remaining);
    return () => window.clearTimeout(timer);
  }, [exiting, leaving, onExited, mountTime]);

  const isExiting = exiting || leaving;

  return (
    <div
      className={`page-loader${isExiting ? " leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading My Daughter's Talk"
    >
      <div className="loader-halo" aria-hidden="true" />
      <div className="loader-stack" style={{ width: "min(78vw, 360px)" }}>
        <div className="loader-voice-mark" aria-hidden="true">
          <div
            className="loader-bar"
            style={{ height: "26px", backgroundColor: "#9E4770", animationDelay: "0ms" }}
          />
          <div
            className="loader-bar"
            style={{ height: "19px", backgroundColor: "#D97757", animationDelay: "120ms" }}
          />
          <div
            className="loader-bar"
            style={{ height: "23px", backgroundColor: "#9E4770", animationDelay: "240ms" }}
          />
        </div>
        <div className="loader-wordmark">
          My Daughter's Talk<span className="loader-period">.</span>
        </div>
        <div className="loader-support">Creating space for her voice</div>
        <div className="loader-track" aria-hidden="true">
          <div className="loader-pill" />
        </div>
      </div>
    </div>
  );
}
