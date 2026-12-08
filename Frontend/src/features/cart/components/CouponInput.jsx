import { useId, useState } from "react";
import { ui } from "./cartStyles";
import { TagIcon, CloseIcon, CheckIcon, Spinner } from "./icons";
import { COUPONS, formatINR, validateCoupon } from "../utils/cart.utils";

/**
 * Promo code field with success/error feedback and a removable list of applied codes.
 * `applied` comes from selectCartTotals().appliedCoupons: [{ code, amount, eligible }]
 */
const CouponInput = ({ applied, amount, onApply, onRemove }) => {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // { ok, message }
  const inputId = useId();
  const msgId = useId();
  const appliedCodes = applied.map((c) => c.code);

  const apply = async (raw = code) => {
    setBusy(true);
    setFeedback(null);
    // API: POST /api/coupons/validate { code, cartTotal: amount } → { valid, discount, message }
    await new Promise((r) => setTimeout(r, 350));
    const result = validateCoupon(raw, amount, appliedCodes);
    setBusy(false);
    setFeedback(result);
    if (result.ok) {
      onApply(result.code);
      setCode("");
    }
  };

  const suggestions = Object.entries(COUPONS).filter(([c]) => !appliedCodes.includes(c));

  return (
    <div>
      <label htmlFor={inputId} className="flex items-center gap-2 text-sm font-medium text-ink">
        <TagIcon className="w-4 h-4 text-primary" /> Apply coupon
      </label>
      <form
        className="mt-2.5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <input
          id={inputId}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setFeedback(null);
          }}
          placeholder="Enter code"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={feedback && !feedback.ok ? true : undefined}
          aria-describedby={feedback ? msgId : undefined}
          className={`${ui.input} uppercase tracking-wider ${feedback && !feedback.ok ? "border-[#A8443C]/60" : ""}`}
        />
        <button type="submit" disabled={busy || !code.trim()} className={`${ui.ghostBtn} h-11 px-4 text-sm shrink-0 ${ui.focus}`}>
          {busy ? <Spinner /> : "Apply"}
        </button>
      </form>

      <p id={msgId} role="status" className={`min-h-0 text-xs mt-2 ${feedback ? "" : "hidden"} ${feedback?.ok ? "text-emerald-700" : "text-[#A8443C]"}`}>
        {feedback?.message}
      </p>

      {applied.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Applied coupons">
          {applied.map((c) => (
            <li key={c.code} className="animate-cart-in flex items-center gap-2 rounded-xl border border-dashed border-emerald-700/30 bg-emerald-600/5 pl-3 pr-1 py-1.5">
              <CheckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold tracking-wider text-ink">{c.code}</span>
                <span className={`block text-xs ${c.eligible ? "text-emerald-700" : "text-warn"}`}>
                  {c.eligible ? `−${formatINR(c.amount)}` : `Add ${formatINR(COUPONS[c.code].min - amount)} more to use this`}
                </span>
              </span>
              <button type="button" onClick={() => onRemove(c.code)} aria-label={`Remove coupon ${c.code}`}
                className={`grid place-items-center w-8 h-8 rounded-lg text-ink/60 hover:text-ink hover:bg-primary/8 transition duration-200 ${ui.focus}`}>
                <CloseIcon className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map(([c, meta]) => (
            <button key={c} type="button" onClick={() => apply(c)} disabled={busy} title={meta.label}
              className={`h-7 px-2.5 rounded-lg border border-dashed border-ink/20 text-[11px] font-semibold tracking-wider text-ink/75 hover:border-primary hover:text-primary transition duration-200 ${ui.focus}`}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CouponInput;
