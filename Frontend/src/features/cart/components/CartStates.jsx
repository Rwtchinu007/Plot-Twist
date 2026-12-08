import { Link } from "react-router";
import { ui } from "./cartStyles";
import { RefreshIcon } from "./icons";

/* ─── Empty cart ─────────────────────────────────────────────────────── */
export const EmptyCart = ({ children }) => (
  <div className="flex flex-col gap-12">
    <section className={`${ui.card} px-6 py-14 sm:py-20 flex flex-col items-center text-center animate-cart-in`}>
      <svg viewBox="0 0 160 140" className="w-40 h-36" aria-hidden="true">
        <defs>
          <linearGradient id="bagGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#373634" />
            <stop offset="1" stopColor="#373634" />
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="128" rx="46" ry="6" fill="#E7E7E4" />
        <path d="M38 48h84l-7 72a8 8 0 0 1-8 7H53a8 8 0 0 1-8-7l-7-72Z" fill="url(#bagGrad)" opacity=".18" stroke="url(#bagGrad)" strokeWidth="2.5" />
        <path d="M60 58V40a20 20 0 0 1 40 0v18" fill="none" stroke="#373634" strokeWidth="3" strokeLinecap="round" />
        <circle cx="66" cy="84" r="3" fill="#373634" />
        <circle cx="94" cy="84" r="3" fill="#373634" />
        <path d="M68 102q12-8 24 0" fill="none" stroke="#373634" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-ink">Your cart is empty</h2>
      <p className="mt-2 max-w-sm text-sm text-ink/60 leading-relaxed">
        Looks like you haven't added anything yet. Explore new drops and fill it with pieces you love.
      </p>
      <Link to="/" className={`${ui.primaryBtn} ${ui.focus} mt-8 h-12 px-8 text-sm`}>
        Start Shopping
      </Link>
    </section>
    {children}
  </div>
);

/* ─── Error ──────────────────────────────────────────────────────────── */
export const CartError = ({ message, onRetry }) => (
  <section role="alert" className={`${ui.card} px-6 py-14 flex flex-col items-center text-center`}>
    <span className="grid place-items-center w-14 h-14 rounded-full bg-[#A8443C]/10 text-[#A8443C] text-2xl font-semibold" aria-hidden="true">!</span>
    <h2 className="mt-5 font-display text-xl font-semibold text-ink">We couldn't load your cart</h2>
    <p className="mt-2 max-w-sm text-sm text-ink/60 leading-relaxed">{message || "Something went wrong on our side."} Your items are safe — please try again.</p>
    <button type="button" onClick={onRetry} className={`${ui.primaryBtn} ${ui.focus} mt-6 h-11 px-6 text-sm`}>
      <RefreshIcon className="w-4 h-4" /> Try again
    </button>
  </section>
);

/* ─── Skeleton ───────────────────────────────────────────────────────── */
const Bar = ({ className }) => <div className={`cart-shimmer rounded-lg ${className}`} />;

export const CartSkeleton = () => (
  <div className="grid lg:grid-cols-3 gap-6" role="status" aria-label="Loading your cart">
    <div className="lg:col-span-2 flex flex-col gap-4">
      <Bar className="h-14 rounded-2xl" />
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${ui.card} p-4 sm:p-6 flex gap-4 sm:gap-5`}>
          <Bar className="w-24 sm:w-32 aspect-[3/4] rounded-xl shrink-0" />
          <div className="flex-1 flex flex-col gap-3 pt-1">
            <Bar className="h-3 w-20" />
            <Bar className="h-4 w-3/4" />
            <Bar className="h-3 w-1/2" />
            <div className="flex gap-2"><Bar className="h-7 w-16" /><Bar className="h-7 w-20" /></div>
            <Bar className="h-5 w-28" />
            <div className="mt-auto flex justify-between"><Bar className="h-10 w-28 rounded-xl" /><Bar className="h-9 w-32" /></div>
          </div>
        </div>
      ))}
    </div>
    <div className={`${ui.card} p-4 sm:p-6 flex flex-col gap-4 h-fit`}>
      <Bar className="h-5 w-32" />
      <Bar className="h-11 rounded-xl" />
      {[0, 1, 2, 3].map((i) => <div key={i} className="flex justify-between"><Bar className="h-4 w-28" /><Bar className="h-4 w-16" /></div>)}
      <Bar className="h-8 w-full" />
      <Bar className="h-12 rounded-xl" />
    </div>
    <span className="sr-only">Loading…</span>
  </div>
);
