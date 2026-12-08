import { useId } from "react";
import { Link } from "react-router";
import CouponInput from "./CouponInput";
import FreeDeliveryProgress from "./FreeDeliveryProgress";
import { ui } from "./cartStyles";
import { ArrowLeftIcon, LockIcon, ShieldIcon, ReturnIcon, BadgeIcon, GiftIcon, Spinner, PaymentMarks } from "./icons";
import { formatINR, GIFT_WRAP_FEE, DELIVERY_FEE } from "../utils/cart.utils";

const Row = ({ label, children, tone = "text-ink/85" }) => (
  <div className="flex items-center justify-between gap-4 text-sm">
    <dt className="text-ink/60">{label}</dt>
    <dd className={`tabular-nums font-medium ${tone}`}>{children}</dd>
  </div>
);

export const CheckoutButton = ({ onClick, loading, disabled, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={`${ui.primaryBtn} ${ui.focus} h-12 px-5 text-[15px] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)] hover:from-primary-hover hover:to-primary-hover ${className}`}
  >
    {loading ? <><Spinner /> Processing…</> : <><LockIcon className="w-4 h-4" /> Proceed to Checkout</>}
  </button>
);

const TRUST = [
  { icon: ShieldIcon, label: "Secure payment" },
  { icon: ReturnIcon, label: "Easy 7-day returns" },
  { icon: BadgeIcon, label: "100% genuine products" },
];

const OrderSummary = ({ totals, coupons, onApplyCoupon, onRemoveCoupon, giftWrap, onGiftWrap, note, onNote, onCheckout, checkingOut }) => {
  const giftId = useId();
  const noteId = useId();
  const nothingPayable = totals.itemCount === 0;

  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-4">
      <div className={`${ui.card} p-4 sm:p-6 flex flex-col gap-5`}>
        <h2 id="summary-title" className="font-display text-lg font-semibold tracking-tight text-ink">Order summary</h2>

        <CouponInput applied={coupons} amount={totals.sellingTotal} onApply={onApplyCoupon} onRemove={onRemoveCoupon} />

        <div className="h-px bg-ink/5" />

        <dl className="flex flex-col gap-3">
          <Row label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})`}>{formatINR(totals.mrpTotal)}</Row>
          {totals.productDiscount > 0 && <Row label="Discount on MRP" tone="text-emerald-700">−{formatINR(totals.productDiscount)}</Row>}
          {totals.couponTotal > 0 && <Row label="Coupon savings" tone="text-emerald-700">−{formatINR(totals.couponTotal)}</Row>}
          <Row label="Delivery charges" tone={totals.delivery ? "text-ink/85" : "text-emerald-700"}>
            {totals.delivery ? formatINR(totals.delivery) : nothingPayable ? "—" : (
              <span><span className="mr-1.5 text-ink/45 line-through font-normal">{formatINR(DELIVERY_FEE)}</span>FREE</span>
            )}
          </Row>
          {totals.giftWrapFee > 0 && <Row label="Gift wrap">{formatINR(totals.giftWrapFee)}</Row>}
          <Row label={<span>Estimated GST <span className="text-ink/45">(incl.)</span></span>} tone="text-ink/60">{formatINR(totals.gst)}</Row>
        </dl>

        <div className="h-px bg-ink/10" />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-ink/60">Total amount</p>
            <p className="text-xs text-ink/45">Inclusive of all taxes</p>
          </div>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-ink tabular-nums" aria-live="polite" aria-atomic="true">
            {formatINR(totals.total)}
          </p>
        </div>

        {totals.savings > 0 && (
          <p className="rounded-xl bg-accent-soft border border-accent-ink/10 px-3.5 py-2.5 text-sm font-medium text-accent-ink" aria-live="polite">
            You saved <span className="tabular-nums">{formatINR(totals.savings)}</span> on this order
          </p>
        )}

        {!nothingPayable && <FreeDeliveryProgress remaining={totals.freeDeliveryRemaining} progress={totals.freeDeliveryProgress} />}

        {/* Gift wrap + order note */}
        <div className="flex flex-col gap-3">
          <label htmlFor={giftId} className="flex items-start gap-3 cursor-pointer select-none">
            <input id={giftId} type="checkbox" checked={giftWrap} onChange={(e) => onGiftWrap(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded accent-primary focus-visible:ring-2 focus-visible:ring-primary/60" />
            <span className="text-sm text-ink/75 leading-relaxed">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink"><GiftIcon className="w-4 h-4 text-primary" /> Add gift wrap</span>
              <span className="block text-xs text-ink/60">Premium wrap with a handwritten note · {formatINR(GIFT_WRAP_FEE)}</span>
            </span>
          </label>
          {giftWrap && (
            <div className="animate-fade">
              <label htmlFor={noteId} className="sr-only">Gift note</label>
              <textarea id={noteId} value={note} onChange={(e) => onNote(e.target.value.slice(0, 200))} rows={2}
                placeholder="Write a short note (optional)" className={`${ui.input} h-auto py-2.5 resize-none leading-relaxed`} />
              <p className="mt-1 text-right text-[11px] text-ink/45 tabular-nums">{note.length}/200</p>
            </div>
          )}
        </div>

        {/* On mobile the sticky bottom bar carries the CTA */}
        <div className="hidden lg:block">
          <CheckoutButton onClick={onCheckout} loading={checkingOut} disabled={nothingPayable} className="w-full" />
        </div>
        {nothingPayable && <p className="text-xs text-warn text-center">None of your items are in stock right now.</p>}

        <Link to="/" className={`${ui.textBtn} self-center h-9 px-2 ${ui.focus}`}>
          <ArrowLeftIcon className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>

      <div className={`${ui.card} p-4 sm:p-5 flex flex-col gap-4`}>
        <ul className="grid grid-cols-3 gap-2">
          {TRUST.map(({ icon: I, label }) => (
            <li key={label} className="flex flex-col items-center text-center gap-1.5">
              <span className="grid place-items-center w-9 h-9 rounded-full bg-primary/10 text-primary"><I className="w-[18px] h-[18px]" /></span>
              <span className="text-[11px] leading-tight text-ink/60">{label}</span>
            </li>
          ))}
        </ul>
        <div className="h-px bg-ink/5" />
        <div>
          <p className="mb-2 text-xs text-ink/45">We accept</p>
          <PaymentMarks />
        </div>
      </div>
    </section>
  );
};

export default OrderSummary;
