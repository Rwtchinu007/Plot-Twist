import { useEffect, useRef, useState } from "react";
import { toast as toastBus } from "./toast";

const MAX_VISIBLE = 3;
const TONES = {
  default: "bg-ink border-transparent",
  success: "bg-ink border-transparent",
  error: "bg-[#8F372F] border-transparent",
  info: "bg-primary border-transparent",
};
const DOTS = { default: "bg-cream/60", success: "bg-emerald-400", error: "bg-white", info: "bg-accent" };

// Renders toasts from the app-wide bus (App/toast.js). Sits above the mobile checkout bar.
const ToastViewport = () => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  useEffect(() => {
    const map = timers.current;
    const dismiss = (id) => {
      clearTimeout(map.get(id));
      map.delete(id);
      setToasts((t) => t.filter((x) => x.id !== id));
    };
    const unsubscribe = toastBus.subscribe((event) => {
      if (event.type === "dismiss") return dismiss(event.id);
      const t = event.toast;
      setToasts((list) => [...list, t].slice(-MAX_VISIBLE));
      map.set(t.id, setTimeout(() => dismiss(t.id), t.duration));
    });
    return () => {
      unsubscribe();
      map.forEach(clearTimeout);
      map.clear();
    };
  }, []);

  return (
    <div className="fixed z-[70] inset-x-0 bottom-24 lg:bottom-6 flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => (
        <div key={t.id} role={t.tone === "error" ? "alert" : "status"}
          className={`animate-fade-slide-up pointer-events-auto w-full max-w-sm flex items-center gap-3 rounded-xl border px-4 py-3 text-sm text-cream shadow-[0_16px_40px_-16px_rgba(0,0,0,0.6)] ${TONES[t.tone] || TONES.default}`}>
          <span className={`w-2 h-2 rounded-full shrink-0 ${DOTS[t.tone] || DOTS.default}`} aria-hidden="true" />
          <span className="flex-1 leading-snug">{t.message}</span>
          {t.action && (
            <button type="button"
              onClick={() => { t.action.onClick(); toastBus.dismiss(t.id); }}
              className="shrink-0 h-8 px-3 rounded-lg text-sm font-semibold text-accent hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              {t.action.label}
            </button>
          )}
          <button type="button" onClick={() => toastBus.dismiss(t.id)} aria-label="Dismiss notification"
            className="shrink-0 -mr-1 grid place-items-center w-7 h-7 rounded-md text-cream/60 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastViewport;
