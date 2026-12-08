import { useEffect, useId, useRef } from "react";
import { ui } from "./cartStyles";
import { CloseIcon } from "./icons";

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal: bottom sheet on mobile, centred card from sm up.
 * Traps Tab, closes on Escape / backdrop, and returns focus to the trigger.
 */
const Dialog = ({ open, onClose, title, description, children, footer }) => {
  const panelRef = useRef(null);
  const titleId = useId();
  const descId = useId();
  // Callers pass inline handlers; read the latest through a ref so the effect only runs on open/close
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement;
    const panel = panelRef.current;
    panel?.querySelector(FOCUSABLE)?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab" || !panel) return;
      const nodes = [...panel.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-fade" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="relative w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-surface border border-ink/12 shadow-2xl p-5 sm:p-6 animate-sheet"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-display text-lg font-semibold tracking-tight text-ink">{title}</h2>
            {description && <p id={descId} className="mt-1 text-sm text-ink/60 leading-relaxed">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog"
            className={`-mr-2 -mt-1 grid place-items-center w-9 h-9 rounded-lg text-ink/60 hover:text-ink hover:bg-primary/8 transition duration-200 ${ui.focus}`}>
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        {children && <div className="mt-5">{children}</div>}
        {footer && <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
};

export default Dialog;

export const ConfirmDialog = ({ open, title, description, confirmLabel = "Remove", onConfirm, onCancel }) => (
  <Dialog
    open={open}
    onClose={onCancel}
    title={title}
    description={description}
    footer={
      <>
        <button type="button" onClick={onCancel} className={`${ui.ghostBtn} h-11 px-5 text-sm ${ui.focus}`}>Cancel</button>
        <button type="button" onClick={onConfirm}
          className={`inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#A8443C] text-cream text-sm font-semibold hover:bg-[#8F372F] transition duration-200 ${ui.focus}`}>
          {confirmLabel}
        </button>
      </>
    }
  />
);
