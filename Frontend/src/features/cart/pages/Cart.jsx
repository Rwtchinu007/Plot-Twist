import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import CartItem from "../components/CartItem";
import OrderSummary, { CheckoutButton } from "../components/OrderSummary";
import SavedForLater from "../components/SavedForLater";
import RecommendedProducts from "../components/RecommendedProducts";
import PincodeCheck from "../components/PincodeCheck";
import VariantModal from "../components/VariantModal";
import { ConfirmDialog } from "../components/Dialog";
import { EmptyCart, CartError, CartSkeleton } from "../components/CartStates";
import { CART_STYLES, ui } from "../components/cartStyles";
import { ChevronRightIcon, InfoIcon, AlertIcon, CloseIcon, LockIcon } from "../components/icons";
import { useCart } from "../hook/useCart";
import { useProduct } from "../../products/hook/useProduct";
import {
  selectCartLines,
  selectCartTotals,
  selectSavedLines,
  selectPriceChanges,
  applyCoupon,
  removeCoupon,
  setGiftWrap,
  setNote,
  setPincode,
  dismissPriceNotice,
} from "../state/cart.slice";
import { formatINR, estimateDelivery } from "../utils/cart.utils";
import { MOCK_CART, MOCK_RECOMMENDATIONS } from "../data/mockCart";
import { toast } from "../../../App/toast";
import { PATHS } from "../../../App/paths";

const DEFAULT_DELIVERY_DAYS = 4;

const Notice = ({ tone = "info", children, onDismiss }) => (
  <div role="status" className={`animate-cart-in flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
    tone === "warn" ? "bg-warn-soft border-warn/25 text-warn" : "bg-accent-soft border-accent/40 text-ink/85"
  }`}>
    {tone === "warn" ? <AlertIcon className="w-5 h-5 shrink-0 text-warn" /> : <InfoIcon className="w-5 h-5 shrink-0 text-primary" />}
    <div className="flex-1">{children}</div>
    {onDismiss && (
      <button type="button" onClick={onDismiss} aria-label="Dismiss notice"
        className={`-mr-1 grid place-items-center w-7 h-7 rounded-md text-ink/60 hover:text-ink ${ui.focus}`}>
        <CloseIcon className="w-4 h-4" />
      </button>
    )}
  </div>
);

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const cart = useCart();
  const { handleGetAllProducts } = useProduct();

  const user = useSelector((s) => s.auth.user);
  const { status, error, source, giftWrap, note, pincode, priceNoticeDismissed } = useSelector((s) => s.cart);
  const catalogue = useSelector((s) => s.products.products);
  const lines = useSelector(selectCartLines);
  const saved = useSelector(selectSavedLines);
  const totals = useSelector(selectCartTotals);
  const priceChanges = useSelector(selectPriceChanges);

  const [modal, setModal] = useState(null); // { mode: "edit", line } | { mode: "add", product }
  const [confirm, setConfirm] = useState(null); // { type: "last", id } | { type: "all" }
  const [checkingOut, setCheckingOut] = useState(false);

  const deliveryDays = (pincode && estimateDelivery(pincode).days) || DEFAULT_DELIVERY_DAYS;
  const demo = params.get("demo") === "1";
  const unitCount = lines.reduce((n, l) => n + l.quantity, 0);

  useEffect(() => {
    document.title = "Shopping Cart | Snitch";
  }, []);

  // Recommendations come from the storefront catalogue
  useEffect(() => {
    handleGetAllProducts().catch(() => {});
  }, [handleGetAllProducts]);

  // /cart?demo=1 shows realistic mock data for guests (never persisted)
  const demoLoaded = useRef(false);
  useEffect(() => {
    if (demo && !demoLoaded.current && status === "ready" && source !== "server") {
      demoLoaded.current = true;
      cart.loadDemoCart(MOCK_CART);
    }
  }, [demo, status, source, cart]);

  const recommendations = useMemo(() => {
    const inCart = new Set(lines.map((l) => l.product._id));
    const real = (catalogue || []).filter((p) => !inCart.has(String(p._id))).slice(0, 10);
    return real.length ? real : source === "demo" ? MOCK_RECOMMENDATIONS : [];
  }, [catalogue, lines, source]);

  /* ─── Handlers ─────────────────────────────────────────────────────── */
  const onLimit = (max) => toast.info(max === 1 ? "Only 1 piece available in this option" : `You can add up to ${max} of this item — that's all we have`);

  const quickAdd = async (product) => {
    const variants = product.variants || [];
    if (variants.length > 1) {
      setModal({ mode: "add", product });
      return false;
    }
    const result = await cart.addToCart({ product, variant: variants[0] || null });
    if (result.ok) toast.success(`Added “${product.title}” to cart`);
    else toast.error(result.message);
    return result.ok;
  };

  const confirmModal = async (variant) => {
    if (modal.mode === "edit") {
      const result = await cart.changeVariant(modal.line._id, variant);
      if (result.ok) toast.success("Item updated");
      return result;
    }
    const result = await cart.addToCart({ product: modal.product, variant });
    if (result.ok) toast.success(`Added “${modal.product.title}” to cart`);
    return result;
  };

  const runConfirm = () => {
    if (confirm.type === "all") cart.clearCart();
    else cart.removeItem(confirm.id, { undo: false });
    toast.success(confirm.type === "all" ? "Your cart has been cleared" : "Item removed");
    setConfirm(null);
  };

  const checkout = async () => {
    if (source === "demo") return toast.info("This is a demo cart — add real products to check out");
    if (!user) {
      toast.info("Sign in to complete your order — your cart will be saved");
      return navigate(PATHS.login, { state: { from: { pathname: "/cart" } } });
    }
    setCheckingOut(true);
    // API: POST /api/orders/checkout { coupons, giftWrap, note, pincode } → { orderId, paymentSession }
    // then navigate(`/checkout/${orderId}`) or open the payment gateway.
    await new Promise((r) => setTimeout(r, 900));
    setCheckingOut(false);
    toast.info("Checkout is coming soon");
  };

  /* ─── Render ───────────────────────────────────────────────────────── */
  const loading = status === "idle" || status === "loading";
  const hasItems = lines.length > 0;

  return (
    <div className="min-h-screen bg-cream text-ink/75 font-sans antialiased">
      <style>{CART_STYLES}</style>

      <header className="bg-primary text-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight text-cream rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">SNITCH</Link>
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-cream/80">
            <LockIcon className="w-4 h-4 text-accent" /> 100% secure checkout
          </span>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 ${hasItems ? "pb-32 lg:pb-12" : ""}`}>
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-sm text-ink/60">
            <li><Link to="/" className={`rounded hover:text-primary transition duration-200 ${ui.focus}`}>Home</Link></li>
            <li aria-hidden="true"><ChevronRightIcon className="w-3.5 h-3.5" /></li>
            <li aria-current="page" className="text-ink/85">Cart</li>
          </ol>
        </nav>

        <div className="mt-3 mb-8 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">Shopping Cart</h1>
          {!loading && hasItems && (
            <span className="inline-flex items-center h-7 px-3 rounded-full bg-primary/10 text-primary text-sm font-medium tabular-nums">
              {unitCount} {unitCount === 1 ? "item" : "items"}
            </span>
          )}
          {source === "demo" && <span className="inline-flex items-center h-7 px-3 rounded-full bg-accent-soft text-accent-ink text-xs font-medium">Demo data</span>}
        </div>

        {loading ? (
          <CartSkeleton />
        ) : status === "error" ? (
          <CartError message={error} onRetry={cart.loadCart} />
        ) : !hasItems ? (
          <EmptyCart>
            <SavedForLater lines={saved} onMoveToCart={cart.moveToCart} onWishlist={cart.moveSavedToWishlist} onRemove={cart.removeSaved} />
            <RecommendedProducts products={recommendations} onAdd={quickAdd} title="Popular right now" />
          </EmptyCart>
        ) : (
          <div className="flex flex-col gap-12">
            <div className="grid lg:grid-cols-3 gap-6 items-start">
              {/* ─── Items ─── */}
              <div className="lg:col-span-2 flex flex-col gap-6 min-w-0">
                {priceChanges.length > 0 && !priceNoticeDismissed && (
                  <Notice onDismiss={() => dispatch(dismissPriceNotice())}>
                    <span className="font-medium text-ink">Price updated for {priceChanges.length} {priceChanges.length === 1 ? "item" : "items"}</span>
                    {" "}since you added {priceChanges.length === 1 ? "it" : "them"}:{" "}
                    {priceChanges.map((l) => `${l.product.title} (${l.priceChange < 0 ? "−" : "+"}${formatINR(Math.abs(l.priceChange))})`).join(", ")}.
                  </Notice>
                )}
                {totals.unavailableCount > 0 && (
                  <Notice tone="warn">
                    {totals.unavailableCount} {totals.unavailableCount === 1 ? "item is" : "items are"} out of stock and won't be included in your total.
                  </Notice>
                )}

                <PincodeCheck pincode={pincode} onChange={(code) => dispatch(setPincode(code))} />

                <section aria-labelledby="items-title">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 id="items-title" className="text-sm font-medium text-ink/60">
                      {lines.length} {lines.length === 1 ? "product" : "products"} in your bag
                    </h2>
                    <button type="button" onClick={() => setConfirm({ type: "all" })} className={`${ui.textBtn} h-8 px-2 hover:text-[#A8443C] ${ui.focus}`}>
                      Remove all
                    </button>
                  </div>
                  <ul className="flex flex-col">
                    {lines.map((line, i) => (
                      <CartItem
                        key={line._id}
                        line={line}
                        index={i}
                        deliveryDays={deliveryDays}
                        isLast={lines.length === 1}
                        onQuantity={cart.changeQuantity}
                        onLimit={onLimit}
                        onRemove={cart.removeItem}
                        onConfirmRemove={(id) => setConfirm({ type: "last", id })}
                        onSaveForLater={cart.saveForLater}
                        onWishlist={cart.moveToWishlist}
                        onEdit={(l) => setModal({ mode: "edit", line: l })}
                      />
                    ))}
                  </ul>
                </section>

                <SavedForLater lines={saved} onMoveToCart={cart.moveToCart} onWishlist={cart.moveSavedToWishlist} onRemove={cart.removeSaved} />
              </div>

              {/* ─── Summary ─── */}
              <aside id="order-summary" className="lg:sticky lg:top-24 scroll-mt-6">
                <OrderSummary
                  totals={totals}
                  coupons={totals.appliedCoupons}
                  onApplyCoupon={(code) => {
                    dispatch(applyCoupon(code));
                    toast.success(`Coupon ${code} applied`);
                  }}
                  onRemoveCoupon={(code) => dispatch(removeCoupon(code))}
                  giftWrap={giftWrap}
                  onGiftWrap={(v) => dispatch(setGiftWrap(v))}
                  note={note}
                  onNote={(v) => dispatch(setNote(v))}
                  onCheckout={checkout}
                  checkingOut={checkingOut}
                />
              </aside>
            </div>

            <RecommendedProducts products={recommendations} onAdd={quickAdd} />
          </div>
        )}
      </main>

      {/* ─── Mobile sticky checkout bar ─── */}
      {!loading && status !== "error" && hasItems && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-ink/12 bg-surface/95 backdrop-blur-md px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="max-w-7xl mx-auto flex items-center gap-4">
            <div className="min-w-0">
              <p className="text-lg font-bold text-ink tabular-nums leading-tight" aria-live="polite">{formatINR(totals.total)}</p>
              <a href="#order-summary" className={`text-xs font-medium text-primary rounded ${ui.focus}`}>View price details</a>
            </div>
            <CheckoutButton onClick={checkout} loading={checkingOut} disabled={totals.itemCount === 0} className="flex-1 text-sm" />
          </div>
        </div>
      )}

      {modal && (
        <VariantModal
          key={`${modal.mode}:${modal.line?._id || modal.product._id}`}
          product={modal.line?.product || modal.product}
          current={modal.line?.variant}
          mode={modal.mode}
          onClose={() => setModal(null)}
          onConfirm={confirmModal}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.type === "all" ? "Remove all items?" : "Remove the last item?"}
        description={confirm?.type === "all"
          ? "Every item will be removed from your cart. Saved for later items stay where they are."
          : "Your cart will be empty after this. You can always add it again later."}
        confirmLabel={confirm?.type === "all" ? "Remove all" : "Remove"}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
};

export default CartPage;
