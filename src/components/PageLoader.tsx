import { useEffect, useState } from "react";
import "./PageLoader.css";

interface PageLoaderProps {
  onFinish?: () => void;
}

export function PageLoader({ onFinish }: PageLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const mountTime = performance.now();
    let loadListener: (() => void) | null = null;
    let readyTimer: ReturnType<typeof setTimeout> | null = null;
    let unmountTimer: ReturnType<typeof setTimeout> | null = null;

    const beginExit = () => {
      setLeaving(true);
      unmountTimer = window.setTimeout(() => {
        setVisible(false);
        onFinish?.();
      }, 500);
    };

    const scheduleExit = () => {
      const elapsed = performance.now() - mountTime;
      const remaining = Math.max(0, 900 - elapsed);
      readyTimer = window.setTimeout(beginExit, remaining);
    };

    if (document.readyState === "complete") {
      scheduleExit();
    } else {
      loadListener = () => scheduleExit();
      window.addEventListener("load", loadListener);
    }

    return () => {
      if (loadListener) window.removeEventListener("load", loadListener);
      if (readyTimer) clearTimeout(readyTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
    };
  }, [onFinish]);

  if (!visible) return null;

  return (
    <div
      className={`page-loader${leaving ? " leaving" : ""}`}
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
