import React, { useEffect, useRef, useState } from "react";
import { Users, Activity, Droplets } from "lucide-react";

const COUNT_UP_MS = 500;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Counts from the previously shown number to `value` over ~500ms using requestAnimationFrame.
// With prefers-reduced-motion, the value is shown immediately.
function AnimatedNumber({ value }) {
  const reduced = prefersReducedMotion();
  // Start from 0 so the first mount counts up too; reduced motion renders `value` directly.
  const [display, setDisplay] = useState(0);
  const shownRef = useRef(0);

  useEffect(() => {
    let frame;
    if (reduced || typeof value !== "number") {
      if (typeof value === "number") {
        shownRef.current = value;
        frame = requestAnimationFrame(() => setDisplay(value));
        return () => cancelAnimationFrame(frame);
      }
      return;
    }
    const from = shownRef.current;
    if (from === value) {
      frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / COUNT_UP_MS, 1);
      const eased = 1 - (1 - t) ** 3;
      const next = Math.round(from + (value - from) * eased);
      shownRef.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);

  return reduced || typeof value !== "number" ? value : display;
}

function StatsBar({ total, available, bloodGroups }) {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-head">
          <Users size={20} className="stat-icon" aria-hidden="true" />
          <div className="stat-value"><AnimatedNumber value={total} /></div>
        </div>
        <div className="stat-label">Registered Donors</div>
      </div>
      <div className="stat-card">
        <div className="stat-head">
          <Activity size={20} className="stat-icon stat-icon-red" aria-hidden="true" />
          <div className="stat-value red"><AnimatedNumber value={available} /></div>
        </div>
        <div className="stat-label">Available Now</div>
      </div>
      <div className="stat-card">
        <div className="stat-head">
          <Droplets size={20} className="stat-icon stat-icon-green" aria-hidden="true" />
          <div className="stat-value green"><AnimatedNumber value={bloodGroups} /></div>
        </div>
        <div className="stat-label">Blood Types Covered</div>
      </div>
    </div>
  );
}

export default React.memo(StatsBar);
