// Keyframes Tailwind can't express inline. Injected once by CartPage.
export const CART_STYLES = `
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }

@keyframes cartIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.animate-cart-in { animation: cartIn .45s cubic-bezier(.16,1,.3,1) both; }

@keyframes qtyBump { from { opacity: 0; transform: translateY(-45%); } to { opacity: 1; transform: none; } }
.animate-qty { animation: qtyBump .22s ease-out; }

@keyframes sheetUp { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
.animate-sheet { animation: sheetUp .28s cubic-bezier(.16,1,.3,1) both; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.animate-fade { animation: fadeIn .2s ease-out both; }

@keyframes cartShimmer { 0% { background-position: -480px 0; } 100% { background-position: 480px 0; } }
.cart-shimmer {
  background: #E7E7E4 linear-gradient(90deg, rgba(255,255,255,0) 0, rgba(255,255,255,.7) 50%, rgba(255,255,255,0) 100%) no-repeat;
  background-size: 480px 100%;
  animation: cartShimmer 1.4s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-cart-in, .animate-qty, .animate-sheet, .animate-fade, .cart-shimmer { animation: none !important; }
}
`;

// Shared class strings so every surface/button/focus ring stays consistent
export const ui = {
  card: "rounded-2xl bg-surface border border-ink/8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-16px_rgba(0,0,0,0.18)]",
  focus: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
  input: "h-11 w-full rounded-xl bg-surface border border-ink/12 px-3.5 text-sm text-ink placeholder:text-ink/40 outline-none transition duration-200 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/40",
  primaryBtn: "inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-cream font-semibold transition duration-200 hover:bg-primary-hover active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
  ghostBtn: "inline-flex items-center justify-center gap-2 rounded-xl border border-ink/12 text-ink/85 font-medium transition duration-200 hover:border-primary/50 hover:text-primary disabled:opacity-50 disabled:pointer-events-none",
  textBtn: "inline-flex items-center gap-1.5 rounded-lg text-sm text-ink/60 transition duration-200 hover:text-primary",
};
