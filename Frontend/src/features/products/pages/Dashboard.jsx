import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hook/useProduct";
import { useAuth } from "../../auth/hook/useAuth";
import { getErrorMessage } from "../../../App/api.client";
import { PATHS } from "../../../App/paths";
import { toast as toastBus } from "../../../App/toast";

const LOW_STOCK = 5;
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "stock", label: "Lowest stock" },
  { value: "asc", label: "Price: low to high" },
  { value: "desc", label: "Price: high to low" },
];

const formatPrice = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount || 0);

/* ─── Icons ──────────────────────────────────────────────────────────── */
export const Icon = ({ d, className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
// eslint-disable-next-line react-refresh/only-export-components
export const I = {
  products: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  add: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8.5v7M8.5 12h7" /></>,
  store: <><path d="M4 9h16l-1-4H5L4 9Z" /><path d="M5 9v10h14V9M9 19v-5h6v5" /></>,
  logout: <><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  hanger: <><path d="M12 7a2 2 0 1 1 2-2" /><path d="M12 7v2L3 16h18l-9-7" /></>,
  boxes: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
  alert: <><path d="M12 4 2.5 20h19L12 4Z" /><path d="M12 10v4M12 17h.01" /></>,
  slash: <><circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" /></>,
};

/* ─── Shared seller styles (keyframes only — colours come from the theme) ─ */
export const SELLER_STYLES = `
@keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.animate-rise { opacity: 0; animation: rise .55s cubic-bezier(.16,1,.3,1) forwards; }
@keyframes pop-in { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: none; } }
.animate-pop-in { animation: pop-in .25s ease-out; }
@keyframes out { to { opacity: 0; transform: scale(.9); } }
.animate-out { animation: out .2s ease-out forwards; pointer-events: none; }
@keyframes draw { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
.check-draw { stroke-dasharray: 24; stroke-dashoffset: 24; animation: draw .5s .15s ease-out forwards; }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
.animate-fade { animation: fade .2s ease-out; }
.btn-press { transition: transform .2s ease-out, background-color .2s ease-out, border-color .2s ease-out, color .2s ease-out, opacity .2s ease-out; }
.btn-press:active { transform: scale(.97); }
.no-spin::-webkit-outer-spin-button, .no-spin::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.no-spin { -moz-appearance: textfield; }
@keyframes shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
.shimmer, .skeleton-block {
  background: #E7E7E4 linear-gradient(90deg, rgba(255,255,255,0) 0, rgba(255,255,255,.75) 50%, rgba(255,255,255,0) 100%) no-repeat;
  background-size: 400px 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; transition-delay: 0ms !important; }
  .animate-rise { opacity: 1; }
  .check-draw { stroke-dashoffset: 0; }
}
`;

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream";

/* ─── Sidebar ────────────────────────────────────────────────────────── */
const NAV = [
  { key: "products", label: "Products", to: PATHS.sellerDashboard, icon: I.products },
  { key: "add", label: "Add product", to: PATHS.createProduct, icon: I.add },
];

export const SidebarContent = ({ active, user, onNavigate }) => {
  const navigate = useNavigate();
  const { handleLogout } = useAuth();
  const name = user?.fullname || user?.name || "Seller";

  return (
    <div className="h-full flex flex-col bg-primary text-cream">
      <div className="px-6 h-20 flex flex-col justify-center">
        <Link to="/" className="font-display font-extrabold text-[26px] tracking-tight text-cream rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">SNITCH</Link>
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">Seller Studio</span>
      </div>

      <nav className="mt-4 px-3 flex flex-col gap-1" aria-label="Seller">
        {NAV.map((n) => {
          const isActive = n.key === active;
          return (
            <Link key={n.key} to={n.to} onClick={onNavigate} aria-current={isActive ? "page" : undefined}
              className={`relative h-11 px-4 flex items-center gap-3 rounded-xl text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isActive ? "bg-accent text-ink font-semibold" : "text-cream/65 hover:text-cream hover:bg-cream/6"}`}>
              <Icon d={n.icon} className="w-[18px] h-[18px]" />
              {n.label}
            </Link>
          );
        })}
        <div className="my-3 mx-4 h-px bg-cream/10" />
        <Link to="/" onClick={onNavigate}
          className="h-11 px-4 flex items-center gap-3 rounded-xl text-sm font-medium text-cream/65 hover:text-cream hover:bg-cream/6 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Icon d={I.store} className="w-[18px] h-[18px]" /> View storefront
        </Link>
      </nav>

      <div className="mt-auto m-3 p-3 rounded-2xl bg-cream/8 flex items-center gap-3">
        <span className="w-10 h-10 shrink-0 rounded-full bg-accent text-ink grid place-items-center font-display font-bold uppercase">{name.charAt(0)}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">{name}</p>
          <p className="text-[11px] text-cream/55 truncate">{user?.email || "Seller account"}</p>
        </div>
        <button aria-label="Log out" title="Log out"
          onClick={async () => { await handleLogout(); navigate("/login", { replace: true }); }}
          className="btn-press w-10 h-10 grid place-items-center rounded-xl text-cream/60 hover:text-cream hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Icon d={I.logout} className="w-[18px] h-[18px]" />
        </button>
      </div>
    </div>
  );
};

/* ─── Seller shell (sidebar on desktop, top bar + drawer on mobile) ──── */
export const SellerShell = ({ active, children }) => {
  const user = useSelector((state) => state.auth?.user);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (!drawer) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [drawer]);

  return (
    <div className="min-h-screen bg-cream text-ink font-sans overflow-x-hidden">
      <style>{SELLER_STYLES}</style>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        <SidebarContent active={active} user={user} />
      </aside>

      <header className="lg:hidden sticky top-0 z-30 h-14 px-2 flex items-center justify-between bg-primary text-cream">
        <button onClick={() => setDrawer(true)} aria-label="Open menu" className="btn-press w-11 h-11 grid place-items-center rounded-xl hover:bg-cream/10"><Icon d={I.menu} /></button>
        <Link to={PATHS.sellerDashboard} className="font-display font-extrabold text-xl tracking-tight">SNITCH</Link>
        <Link to={PATHS.createProduct} aria-label="Add product" className="btn-press w-11 h-11 grid place-items-center rounded-xl hover:bg-cream/10"><Icon d={I.plus} /></Link>
      </header>

      <div className={`lg:hidden fixed inset-0 z-50 ${drawer ? "" : "pointer-events-none"}`} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-ink/45 transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute inset-y-0 left-0 w-[82%] max-w-[288px] shadow-2xl transition-transform duration-300 ease-out ${drawer ? "translate-x-0" : "-translate-x-full"}`}>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute top-4 right-3 w-11 h-11 grid place-items-center z-10 text-cream rounded-xl hover:bg-cream/10"><Icon d={I.close} /></button>
          <SidebarContent active={active} user={user} onNavigate={() => setDrawer(false)} />
        </aside>
      </div>

      <main className="lg:pl-64">{children}</main>
    </div>
  );
};

// Pages hand messages over through state; they now show on the app-wide toast bus
export const Toast = ({ message }) => {
  useEffect(() => {
    if (message) toastBus.info(message);
  }, [message]);
  return null;
};

// eslint-disable-next-line react-refresh/only-export-components
export const stockSummary = (p) => {
  const count = p.variants?.length || 0;
  if (!count) return null;
  const stock = p.totalStock ?? p.variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);
  return `${count} ${count === 1 ? "variant" : "variants"} · ${stock.toLocaleString("en-IN")} in stock`;
};

/* ─── Product health ─────────────────────────────────────────────────── */
const totalStockOf = (p) => p.totalStock ?? (p.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0);
const statusOf = (p) => {
  const variants = p.variants || [];
  if (!variants.length) return "draft"; // no variants → nothing to sell yet
  if (totalStockOf(p) <= 0) return "soldout";
  if (variants.some((v) => Number(v.stock) > 0 && Number(v.stock) <= LOW_STOCK)) return "low";
  return "live";
};
const STATUS = {
  live: { label: "Live", cls: "bg-emerald-600/10 text-emerald-800", dot: "bg-emerald-600" },
  low: { label: "Low stock", cls: "bg-warn-soft text-warn", dot: "bg-warn" },
  soldout: { label: "Sold out", cls: "bg-[#A8443C]/10 text-[#8F372F]", dot: "bg-[#A8443C]" },
  draft: { label: "Needs variants", cls: "bg-sand/60 text-ink", dot: "bg-primary" },
};

const StatusBadge = ({ status, className = "" }) => {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${s.cls} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} /> {s.label}
    </span>
  );
};

/* ─── Hooks ──────────────────────────────────────────────────────────── */
const useInView = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
};

/* ─── KPI card ───────────────────────────────────────────────────────── */
const Kpi = ({ label, value, hint, icon, tone, active, onClick, delay }) => (
  <button type="button" onClick={onClick} aria-pressed={active}
    style={{ animationDelay: `${delay}ms` }}
    className={`animate-rise btn-press text-left rounded-2xl border p-4 sm:p-5 flex flex-col gap-3 ${focusRing} ${
      active ? "bg-accent border-accent text-ink shadow-[0_14px_28px_-18px_rgba(107,122,18,0.55)]" : "bg-surface border-ink/8 hover:border-ink/25"}`}>
    <span className={`w-9 h-9 rounded-xl grid place-items-center ${active ? "bg-ink text-accent" : tone}`}>
      <Icon d={icon} className="w-[18px] h-[18px]" />
    </span>
    <span>
      <span className={`block font-display text-2xl sm:text-3xl font-semibold tabular-nums leading-none text-ink`}>{value}</span>
      <span className={`mt-1.5 block text-xs font-medium ${active ? "text-ink/80" : "text-ink/60"}`}>{label}</span>
      {hint && <span className={`block text-[11px] ${active ? "text-ink/65" : "text-ink/40"}`}>{hint}</span>}
    </span>
  </button>
);

/* ─── Product card ───────────────────────────────────────────────────── */
const SellerCard = ({ product, index }) => {
  const [ref, visible] = useInView();
  const images = product.images?.filter((i) => i?.url) || [];
  const status = statusOf(product);
  const stock = totalStockOf(product);
  const variants = product.variants?.length || 0;

  return (
    <Link ref={ref} to={PATHS.sellerProduct(product._id)}
      style={{ transitionDelay: `${(index % 4) * 60}ms` }}
      className={`group h-full flex flex-col rounded-2xl bg-surface border border-ink/8 overflow-hidden transition-all duration-500 ease-out hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.45)] ${focusRing} ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
      <div className="relative aspect-[3/4] overflow-hidden bg-sand/40">
        {images[0] ? (
          <>
            <img src={images[0].url} alt={product.title} loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${images[1] ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"}`} />
            {images[1] && <img src={images[1].url} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-[1.04]" />}
          </>
        ) : (
          <span className="absolute inset-0 grid place-items-center text-primary/30"><Icon d={I.hanger} className="w-10 h-10" /></span>
        )}
        <StatusBadge status={status} className="absolute top-2.5 left-2.5 shadow-sm" />
        <span className="absolute bottom-2.5 right-2.5 h-8 px-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 text-[12px] font-semibold text-primary opacity-0 translate-y-1 transition duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <Icon d={I.edit} className="w-3.5 h-3.5" /> Manage
        </span>
      </div>
      <div className="flex flex-col flex-1 p-3.5">
        <h3 className="text-sm font-semibold text-ink line-clamp-1 group-hover:text-primary transition-colors">{product.title}</h3>
        <p className="mt-1 text-xs text-ink/55 tabular-nums">
          {variants ? `${variants} ${variants === 1 ? "variant" : "variants"} · ${stock.toLocaleString("en-IN")} units` : "Add sizes & stock to start selling"}
        </p>
        <p className="mt-auto pt-3 text-[15px] font-semibold tabular-nums text-ink">
          {product.hasVariants && product.minPrice != null && product.minPrice !== product.price?.amount && <span className="text-xs font-normal text-ink/50">From </span>}
          {formatPrice(product.minPrice ?? product.price?.amount, product.price?.currency)}
        </p>
      </div>
    </Link>
  );
};

const SkeletonCard = () => (
  <div className="rounded-2xl bg-surface border border-ink/8 overflow-hidden">
    <div className="aspect-[3/4] shimmer" />
    <div className="p-3.5 space-y-2">
      <div className="h-4 w-3/4 rounded shimmer" />
      <div className="h-3 w-1/2 rounded shimmer" />
      <div className="h-4 w-1/3 mt-4 rounded shimmer" />
    </div>
  </div>
);

const EmptyState = ({ icon, title, body, action }) => (
  <div className="flex flex-col items-center text-center px-6 py-16 sm:py-20 rounded-2xl bg-surface border border-dashed border-line-strong">
    <span className="w-16 h-16 rounded-full bg-accent-soft text-accent-strong grid place-items-center"><Icon d={icon} className="w-8 h-8" /></span>
    <h3 className="mt-5 font-display text-2xl font-semibold text-ink">{title}</h3>
    <p className="mt-2 max-w-sm text-sm text-ink/60 leading-relaxed">{body}</p>
    {action}
  </div>
);

/* ─── Dashboard ──────────────────────────────────────────────────────── */
const FILTERS = [
  { key: "all", label: "All" },
  { key: "live", label: "Live" },
  { key: "low", label: "Low stock" },
  { key: "soldout", label: "Sold out" },
  { key: "draft", label: "Needs variants" },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleGetSellerProducts } = useProduct();
  const user = useSelector((state) => state.auth?.user);
  const sellerProducts = useSelector((state) => state.products.sellerProducts);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [filter, setFilter] = useState("all");
  const [handover] = useState(location.state?.toast || "");

  // Always refetch so variant and stock changes made on the product page show up here
  const fetchProducts = useCallback(() =>
    handleGetSellerProducts()
      .then(() => setLoadError(""))
      .catch((err) => setLoadError(getErrorMessage(err, "Couldn't load your products.")))
      .finally(() => setLoading(false)), [handleGetSellerProducts]);
  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  const load = () => { setLoading(true); fetchProducts(); };

  // A toast handed over by the previous page is shown once, then dropped from history state
  useEffect(() => {
    if (location.state?.toast) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const products = useMemo(() => sellerProducts || [], [sellerProducts]);
  const counts = useMemo(() => {
    const c = { all: products.length, live: 0, low: 0, soldout: 0, draft: 0, units: 0 };
    products.forEach((p) => { c[statusOf(p)] += 1; c.units += totalStockOf(p); });
    return c;
  }, [products]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const priceOf = (p) => p.minPrice ?? p.price?.amount ?? 0;
    let list = products.filter((p) =>
      (filter === "all" || statusOf(p) === filter) &&
      (!q || `${p.title} ${p.description}`.toLowerCase().includes(q))
    );
    if (sort === "asc") list = [...list].sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === "desc") list = [...list].sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === "stock") list = [...list].sort((a, b) => totalStockOf(a) - totalStockOf(b));
    return list;
  }, [products, search, sort, filter]);

  const firstName = (user?.fullname || "").split(" ")[0];
  const attention = counts.low + counts.soldout + counts.draft;
  const toggle = (key) => setFilter((f) => (f === key ? "all" : key));

  return (
    <SellerShell active="products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        {/* Header */}
        <section className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="animate-rise">
            <p className="text-sm text-ink/60">{firstName ? `Welcome back, ${firstName}` : "Welcome back"}</p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-ink">Your products</h1>
            {!loading && !loadError && (
              <p className="mt-2 text-sm text-ink/60">
                {attention > 0
                  ? <><span className="font-semibold text-warn">{attention} {attention === 1 ? "product needs" : "products need"} attention</span> — restock or add variants to keep them selling.</>
                  : products.length ? "Everything is stocked and live on the storefront." : "List your first piece to open your store."}
              </p>
            )}
          </div>
          <Link to={PATHS.createProduct}
            className={`animate-rise [animation-delay:80ms] btn-press hidden sm:inline-flex h-12 px-6 items-center justify-center gap-2 rounded-xl bg-primary text-cream text-sm font-semibold hover:bg-primary-hover shadow-[0_10px_24px_-14px_rgba(0,0,0,0.9)] ${focusRing}`}>
            <Icon d={I.plus} className="w-4 h-4" /> Add product
          </Link>
        </section>

        {/* KPIs double as filters */}
        <section aria-label="Inventory overview" className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[136px] rounded-2xl shimmer" />)
          ) : (
            <>
              <Kpi delay={0} label="Products listed" value={counts.all} hint={`${counts.units.toLocaleString("en-IN")} units in stock`} icon={I.products} tone="bg-sand/60 text-primary" active={filter === "all"} onClick={() => setFilter("all")} />
              <Kpi delay={60} label="Live" value={counts.live} hint="Selling normally" icon={I.boxes} tone="bg-emerald-600/10 text-emerald-800" active={filter === "live"} onClick={() => toggle("live")} />
              <Kpi delay={120} label="Low stock" value={counts.low} hint={`A size has ≤ ${LOW_STOCK} left`} icon={I.alert} tone="bg-warn-soft text-warn" active={filter === "low"} onClick={() => toggle("low")} />
              <Kpi delay={180} label="Sold out" value={counts.soldout} hint={counts.draft ? `${counts.draft} without variants` : "No units left"} icon={I.slash} tone="bg-[#A8443C]/10 text-[#8F372F]" active={filter === "soldout"} onClick={() => toggle("soldout")} />
            </>
          )}
        </section>

        {/* Toolbar */}
        <section className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto" role="group" aria-label="Filter products">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
                className={`btn-press shrink-0 h-9 px-3.5 rounded-full text-[13px] font-medium border ${focusRing} ${
                  filter === f.key ? "bg-ink text-cream border-ink" : "bg-surface text-ink/70 border-ink/10 hover:border-primary/40 hover:text-primary"}`}>
                {f.label}{!loading && <span className={`ml-1.5 tabular-nums ${filter === f.key ? "text-cream/70" : "text-ink/40"}`}>{counts[f.key]}</span>}
              </button>
            ))}
          </div>
          <div className="flex gap-2 lg:ml-auto">
            <label className="relative flex-1 lg:w-64">
              <Icon d={I.search} className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 pointer-events-none" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" type="search"
                className="w-full h-10 pl-10 pr-3 rounded-xl border border-ink/10 bg-surface text-base sm:text-sm text-ink outline-none placeholder:text-ink/40 focus:border-primary focus:ring-4 focus:ring-primary/10 transition" />
            </label>
            <div className="relative shrink-0">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products"
                className="appearance-none h-10 pl-3.5 pr-9 rounded-xl border border-ink/10 bg-surface text-sm text-ink outline-none cursor-pointer focus:border-primary focus:ring-4 focus:ring-primary/10">
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <Icon d={I.chevron} className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink/50" />
            </div>
          </div>
        </section>

        <section className="pt-6" aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : loadError ? (
            <EmptyState icon={I.alert} title="Couldn't load your products" body={loadError}
              action={<button onClick={load} className={`btn-press mt-7 h-11 px-6 rounded-xl bg-primary text-cream text-sm font-semibold hover:bg-primary-hover ${focusRing}`}>Try again</button>} />
          ) : visible.length === 0 ? (
            products.length === 0 ? (
              <EmptyState icon={I.hanger} title="No products yet" body="Add your first piece — give it a title, price and photos, then add sizes and stock."
                action={<Link to={PATHS.createProduct} className={`btn-press mt-7 h-11 px-6 inline-flex items-center gap-2 rounded-xl bg-primary text-cream text-sm font-semibold hover:bg-primary-hover ${focusRing}`}><Icon d={I.plus} className="w-4 h-4" /> Add product</Link>} />
            ) : (
              <EmptyState icon={I.search} title="Nothing matches" body={search ? `No products match “${search}” in this view.` : "No products in this view right now."}
                action={<button onClick={() => { setSearch(""); setFilter("all"); }} className={`btn-press mt-7 h-11 px-6 rounded-xl border border-ink/15 text-sm font-semibold text-ink hover:border-primary hover:text-primary ${focusRing}`}>Show all products</button>} />
            )
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-5">
              {visible.map((p, i) => <SellerCard key={p._id} product={p} index={i} />)}
            </div>
          )}
        </section>
      </div>
      <Toast message={handover} />
    </SellerShell>
  );
};

export default Dashboard;
