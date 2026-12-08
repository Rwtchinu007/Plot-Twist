import { useSelector } from "react-redux";
import { selectCartCount } from "../../cart/state/cart.slice";
import { useCart } from "../../cart/hook/useCart";
import { toast } from "../../../App/toast";
import { useProduct } from "../hook/useProduct";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";
import { getErrorMessage } from "../../../App/api.client";
import { PATHS } from "../../../App/paths";
import { listingOptions, swatchColor, hasPriceRange } from "../utils/variants";

// Filter chips are built from the categories that actually have products, in this order
const CATEGORY_ORDER = ["T-Shirts", "Shirts", "Tops", "Dresses", "Jeans & Trousers", "Jackets & Sweatshirts", "Ethnic Wear", "Hoodies", "Jackets", "Pants", "Footwear", "Other"];
const GENDERS = ["Men", "Women"];
const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "asc", label: "Price low → high" },
  { value: "desc", label: "Price high → low" },
];
const PAGE_SIZE = 8;

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: price?.currency || "INR", maximumFractionDigits: 0 }).format(price?.amount ?? 0);

// Real products have no category field yet, so infer one from the title
const getCategory = (p) => {
  if (p.category) return p.category;
  const t = `${p.title} ${p.description}`.toLowerCase();
  const title = p.title.toLowerCase();
  if (/shoe|sneaker|heel|slipper|boot|sandal|loafer/.test(title)) return "Footwear";
  if (/dress|gown|frock/.test(title)) return "Dresses";
  if (/hood/.test(t)) return "Hoodies";
  if (/jacket|bomber|coat/.test(t)) return "Jackets";
  if (/pant|trouser|jean|cargo/.test(t)) return "Pants";
  if (/\btee\b|t-shirt|tshirt|polo/.test(title)) return "T-Shirts";
  if (/shirt/.test(title)) return "Shirts";
  if (/top|blouse|crop|cami|tank/.test(title)) return "Tops";
  return "Other";
};

/* ─── Icons ──────────────────────────────────────────────────────────── */
const Icon = ({ d, className = "w-5 h-5", fill = "none" }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const SearchIcon = (p) => <Icon {...p} d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>} />;
const HeartIcon = (p) => <Icon {...p} d={<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />} />;
const BagIcon = (p) => <Icon {...p} d={<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>} />;
const MenuIcon = (p) => <Icon {...p} d={<path d="M4 7h16M4 12h16M4 17h16" />} />;
const CloseIcon = (p) => <Icon {...p} d={<path d="M6 6l12 12M18 6 6 18" />} />;
const PlusIcon = (p) => <Icon {...p} d={<path d="M12 5v14M5 12h14" />} />;
const ChevronIcon = (p) => <Icon {...p} d={<path d="m6 9 6 6 6-6" />} />;

/* ─── Reveal on scroll ───────────────────────────────────────────────── */
const useInView = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
};

/* ─── Navbar ─────────────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "New In", to: "/" },
  { label: "Men", to: "/?gender=Men" },
  { label: "Women", to: "/?gender=Women" },
];

export const Navbar = ({ user, wishCount, search, setSearch }) => {
  const cartCount = useSelector(selectCartCount);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { handleLogout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const logout = async () => {
    setMenuOpen(false);
    await handleLogout();
    navigate("/", { replace: true });
  };
  const inputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const iconBtn = "relative grid place-items-center w-11 h-11 rounded-full text-ink hover:text-primary transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <>
      <header className={`sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-ink/10 transition-shadow duration-300 ${scrolled ? "shadow-[0_4px_20px_-12px_rgba(0,0,0,0.25)]" : ""}`}>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            <button className={`${iconBtn} md:hidden -ml-2`} onClick={() => setDrawer(true)} aria-label="Open menu">
              <MenuIcon />
            </button>
            <Link to="/" className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight text-ink">SNITCH</Link>
          </div>

          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => {
              const active = l.to === `${location.pathname}${location.search}`;
              return (
                <li key={l.label}>
                  <Link to={l.to} aria-current={active ? "page" : undefined}
                    className={`link-underline text-[13px] font-medium tracking-wide transition-colors ${active ? "text-ink" : "text-ink/65 hover:text-ink"}`}>{l.label}</Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center">
            <div className={`hidden sm:flex items-center overflow-hidden transition-all duration-300 ease-out ${searchOpen ? "w-48 lg:w-56 border border-ink/10 rounded-lg bg-surface mr-1" : "w-0"}`}>
              <input
                ref={inputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onBlur={() => !search && setSearchOpen(false)}
                placeholder="Search pieces…"
                className="w-full h-9 px-3 text-sm bg-transparent outline-none placeholder:text-ink/40"
              />
            </div>
            <button className={iconBtn} onClick={() => setSearchOpen((s) => !s)} aria-label="Search">
              <SearchIcon />
            </button>
            <button className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist">
              <HeartIcon />
              {wishCount > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />}
            </button>
            <Link to={PATHS.cart} className={iconBtn} aria-label={`Cart, ${cartCount} items`}>
              <BagIcon />
              {cartCount > 0 && (
                <span key={cartCount} className="animate-pop absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-ink text-[10px] font-semibold grid place-items-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <div className="relative ml-1">
                <button onClick={() => setMenuOpen((o) => !o)} onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
                  aria-label="Account menu" aria-expanded={menuOpen} className="w-11 h-11 grid place-items-center">
                  <span className="w-9 h-9 rounded-full bg-primary text-cream grid place-items-center text-sm font-semibold uppercase">
                    {(user.fullname || user.name || user.email || "U").charAt(0)}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 py-2 rounded-lg bg-surface border border-ink/10 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]">
                    <p className="px-4 pb-2 mb-1 border-b border-ink/10 text-xs text-ink/55 truncate">{user.email}</p>
                    {user.role === "seller" && (
                      <Link to={PATHS.sellerDashboard} onMouseDown={(e) => e.preventDefault()} onClick={() => setMenuOpen(false)} className="flex items-center h-11 px-4 text-sm hover:bg-cream hover:text-primary">Seller dashboard</Link>
                    )}
                    <button onMouseDown={(e) => e.preventDefault()} onClick={logout} className="w-full text-left flex items-center h-11 px-4 text-sm hover:bg-cream hover:text-primary">Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex ml-3 items-center h-9 text-sm font-semibold text-ink link-underline">
                Sign in
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile search */}
        {searchOpen && (
          <div className="sm:hidden px-4 pb-3">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pieces…"
              className="w-full h-11 px-4 text-sm rounded-lg border border-ink/10 bg-surface outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 md:hidden ${drawer ? "" : "pointer-events-none"}`}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute left-0 top-0 h-full w-[80%] max-w-xs bg-cream p-6 flex flex-col transition-transform duration-300 ease-out ${drawer ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between mb-10">
            <span className="font-display font-extrabold text-2xl tracking-tight">SNITCH</span>
            <button className={iconBtn} onClick={() => setDrawer(false)} aria-label="Close menu"><CloseIcon /></button>
          </div>
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} onClick={() => setDrawer(false)} className="flex items-center h-12 font-display text-2xl font-bold tracking-tight text-ink">{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3">
            {!user && (
              <Link to="/login" className="btn-press flex items-center justify-center h-12 rounded-lg bg-primary text-cream text-sm font-semibold uppercase tracking-widest">Sign in</Link>
            )}
            {user?.role === "seller" && (
              <Link to={PATHS.sellerDashboard} onClick={() => setDrawer(false)} className="btn-press flex items-center justify-center h-12 rounded-lg bg-primary text-cream text-sm font-semibold uppercase tracking-widest">Seller dashboard</Link>
            )}
            {user && (
              <button onClick={() => { setDrawer(false); logout(); }} className="btn-press flex items-center justify-center h-12 rounded-lg border border-ink/15 bg-surface text-sm font-semibold uppercase tracking-widest">Log out</button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};

/* ─── Product card ───────────────────────────────────────────────────── */
export const ProductCard = ({ product, index, wished, onWish, onAdd }) => {
  const [ref, visible] = useInView();
  const [hovered, setHovered] = useState(false);
  const images = product.images?.length ? product.images : [{ url: "" }];
  const hasSecond = images.length > 1;
  const isNew = index < 3;
  const soldOut = product.inStock === false;
  const { colors, count } = listingOptions(product);
  const swatches = colors.slice(0, 4).map((c) => ({ name: c, css: swatchColor(c) })).filter((c) => c.css);
  const price = hasPriceRange(product)
    ? `From ${formatPrice({ amount: product.minPrice, currency: product.price?.currency })}`
    : formatPrice(product.price);
  const href = PATHS.product(product._id);

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${(index % 4) * 80}ms` }}
      className={`group relative flex flex-col transition-all duration-700 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* The whole card opens the product; buttons sit above this link */}
      <Link to={href} aria-label={product.title} className="absolute inset-0 z-[1] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4" />

      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-line-strong">
        <img
          src={images[0].url || undefined}
          alt={product.title}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${soldOut ? "opacity-50 grayscale-[30%]" : hasSecond ? (hovered ? "opacity-0" : "opacity-100") : "group-hover:scale-[1.04]"}`}
        />
        {hasSecond && !soldOut && (
          <img
            src={images[1].url}
            alt=""
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${hovered ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"}`}
          />
        )}

        {soldOut ? (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface/90 text-ink/60 text-[10px] font-semibold uppercase tracking-widest">Sold out</span>
        ) : isNew && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-ink text-cream text-[10px] font-semibold uppercase tracking-widest">New</span>
        )}

        <button
          onClick={() => onWish(product._id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className="btn-press absolute z-[2] top-2 right-2 w-11 h-11 grid place-items-center"
        >
          <span className="w-9 h-9 rounded-full bg-surface/95 grid place-items-center shadow-sm">
            <HeartIcon
              key={wished ? "on" : "off"}
              className={`w-[18px] h-[18px] ${wished ? "text-primary animate-pop" : "text-ink"}`}
              fill={wished ? "currentColor" : "none"}
            />
          </span>
        </button>

        {/* Desktop quick add — products with options open the product page to choose one */}
        {!soldOut && (
          <button
            onClick={() => onAdd(product)}
            className="hidden lg:flex absolute z-[2] inset-x-3 bottom-3 h-11 items-center justify-center rounded-lg bg-primary text-cream text-[11px] font-semibold uppercase tracking-widest translate-y-[calc(100%+12px)] group-hover:translate-y-0 focus-visible:translate-y-0 transition-transform duration-300 ease-out active:scale-[0.98]"
          >
            {product.hasVariants ? "Choose options" : "Quick Add"}
          </button>
        )}
      </div>

      <div className="flex flex-col flex-1 pt-4">
        <h3 className="font-sans font-semibold text-[13px] sm:text-sm text-ink truncate">
          <span className="title-underline">{product.title}</span>
        </h3>
        {(swatches.length > 0 || count > 1) && (
          <div className="mt-2 flex items-center gap-1.5 h-4">
            {swatches.length > 0 ? (
              <>
                {swatches.map((c) => (
                  <span key={c.name} title={c.name} className="w-3.5 h-3.5 rounded-full border border-ink/15" style={{ background: c.css }} />
                ))}
                {colors.length > swatches.length && <span className="text-[11px] text-ink/50">+{colors.length - swatches.length}</span>}
              </>
            ) : (
              <span className="text-[11px] text-ink/50">{count} options</span>
            )}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className={`text-sm font-semibold tabular-nums tracking-wide transition-colors duration-200 ${soldOut ? "text-ink/45" : "text-ink group-hover:text-primary"}`}>
            {price}
          </span>
          {!soldOut && (
            <button
              onClick={() => onAdd(product)}
              aria-label={product.hasVariants ? `Choose options for ${product.title}` : `Add ${product.title} to cart`}
              className="btn-press relative z-[2] lg:hidden w-11 h-11 -mr-2 grid place-items-center"
            >
              <span className="w-8 h-8 rounded-full border border-ink/10 bg-surface grid place-items-center"><PlusIcon className="w-4 h-4" /></span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

const SkeletonCard = () => (
  <div className="flex flex-col">
    <div className="aspect-[3/4] rounded-md shimmer" />
    <div className="h-4 w-3/4 mt-4 rounded shimmer" />
    <div className="h-3 w-full mt-2 rounded shimmer" />
    <div className="h-3 w-1/3 mt-4 rounded shimmer" />
  </div>
);

/* ─── Footer ─────────────────────────────────────────────────────────── */
const FOOTER_COLS = [
  { title: "Shop", links: ["New In", "Men", "Women", "Collections"] },
  { title: "Help", links: ["Shipping", "Returns", "Size Guide", "Contact"] },
  { title: "Company", links: ["About", "Careers", "Sell on Snitch", "Press"] },
];

export const Footer = () => (
  <footer className="bg-primary text-cream">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <p className="font-display font-bold text-2xl tracking-[0.35em]">SNITCH</p>
          <p className="mt-4 max-w-xs text-sm text-cream/55 leading-relaxed">Curated streetwear and luxury minimalist silhouettes for the uninhibited generation.</p>
        </div>
        {FOOTER_COLS.map((c) => (
          <div key={c.title}>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-cream/40">{c.title}</p>
            <ul className="mt-4 space-y-3">
              {c.links.map((l) => (
                <li key={l}><a href="#" className="text-sm text-cream/75 hover:text-cream transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-16 pt-6 border-t border-cream/10 flex flex-col sm:flex-row gap-2 justify-between text-xs text-cream/40">
        <span>© {new Date().getFullYear()} Snitch. All rights reserved.</span>
        <span>Designed to elevate. Made to last.</span>
      </div>
    </div>
  </footer>
);

/* ─── Page ───────────────────────────────────────────────────────────── */
const Home = () => {
  const products = useSelector((state) => state.products.products);
  const user = useSelector((state) => state.auth?.user);
  const { handleGetAllProducts } = useProduct();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [category, setCategory] = useState("All");
  const [params, setParams] = useSearchParams();
  const gender = GENDERS.includes(params.get("gender")) ? params.get("gender") : "";
  const setGender = (g) => {
    setCategory("All");
    setParams(g ? { gender: g } : {}, { replace: true });
  };
  const [sort, setSort] = useState("featured");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [wishlist, setWishlist] = useState(() => new Set());
  const { addToCart } = useCart();

  useEffect(() => {
    handleGetAllProducts()
      .catch((err) => setLoadError(getErrorMessage(err, "Couldn't load the collection.")))
      .finally(() => setLoading(false));
  }, [handleGetAllProducts]);

  const source = useMemo(
    () => (products || []).filter((p) => !gender || !p.gender || p.gender === gender || p.gender === "Unisex"),
    [products, gender]
  );
  const categories = useMemo(() => {
    const present = new Set(source.map(getCategory));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    return ["All", ...ordered, ...[...present].filter((c) => !ordered.includes(c)).sort()];
  }, [source]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = source.filter((p) =>
      (category === "All" || getCategory(p) === category) &&
      (!q || `${p.title} ${p.description}`.toLowerCase().includes(q))
    );
    const priceOf = (p) => p.minPrice ?? p.price?.amount ?? 0;
    if (sort === "featured") {
      // Round-robin across categories so the grid opens with a mix, not one category
      const buckets = new Map();
      list.forEach((p) => {
        const c = getCategory(p);
        if (!buckets.has(c)) buckets.set(c, []);
        buckets.get(c).push(p);
      });
      const queues = [...buckets.values()];
      list = [];
      for (let i = 0; queues.some((q) => i < q.length); i += 1) queues.forEach((q) => q[i] && list.push(q[i]));
    }
    if (sort === "asc") list = [...list].sort((a, b) => priceOf(a) - priceOf(b));
    if (sort === "desc") list = [...list].sort((a, b) => priceOf(b) - priceOf(a));
    return list;
  }, [source, category, sort, search]);

  // Reset pagination whenever filters change (state-during-render pattern)
  const filterKey = `${gender}|${category}|${sort}|${search}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setVisibleCount(PAGE_SIZE);
  }

  const toggleWish = (id) =>
    setWishlist((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const clearFilters = () => {
    setCategory("All");
    setSearch("");
    setSort("featured");
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink font-sans overflow-x-hidden">
      <style>{HOME_STYLES}</style>

      <Navbar user={user} wishCount={wishlist.size} search={search} setSearch={setSearch} />

      <main id="collection" className="flex-1">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8">
          <div className="relative overflow-hidden rounded-3xl bg-ink text-cream px-6 py-10 sm:px-12 sm:py-14">
            {/* Brand shapes: a Blue Regatta wave and a four-point sparkle */}
            <svg aria-hidden="true" viewBox="0 0 400 300" className="absolute -right-36 -bottom-36 w-[300px] sm:-right-24 sm:-bottom-24 sm:w-[560px] text-accent" fill="currentColor">
              <path d="M40 300C40 180 120 120 220 110s160-60 180-110v300Z" opacity=".9" />
              <path d="M120 300c10-80 70-120 150-130s110-40 130-80v210Z" fill="#EEF3E1" />
            </svg>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="hidden sm:block absolute right-[30%] top-10 w-12 h-12 text-cream animate-rise [animation-delay:240ms]" fill="currentColor">
              <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12C7.5 10.2 11.1 6.6 12 0Z" />
            </svg>
            <div className="relative max-w-xl">
              <p className="animate-rise inline-flex items-center gap-2 h-7 px-3 rounded-full bg-accent text-ink text-xs font-semibold">
                New season · Free delivery over ₹999
              </p>
              <h1 className="animate-rise [animation-delay:80ms] mt-5 font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
                Wear it loud.<br />Keep it easy.
              </h1>
              <p className="animate-rise [animation-delay:160ms] mt-4 max-w-md text-[15px] leading-relaxed text-cream/70">
                Shirts, dresses and footwear picked for everyday comfort — easy returns within 7 days.
              </p>
              <a href="#shop" className="animate-rise [animation-delay:220ms] btn-press mt-7 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-ink text-sm font-semibold hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
                Shop the collection <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* Toolbar */}
        <section id="shop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
          <div className="flex flex-col gap-3 py-4 border-y border-ink/10">
            <div className="flex items-center justify-between md:justify-start gap-4">
              <div className="inline-flex p-1 rounded-full bg-surface border border-ink/10" role="group" aria-label="Shop for">
                {["", ...GENDERS].map((g) => (
                  <button key={g || "all"} type="button" onClick={() => setGender(g)} aria-pressed={gender === g}
                    className={`h-8 px-4 rounded-full text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${gender === g ? "bg-ink text-cream" : "text-ink/65 hover:text-ink"}`}>
                    {g || "Everyone"}
                  </button>
                ))}
              </div>
              <p className="text-sm text-ink/55 tabular-nums whitespace-nowrap">
                {loading ? "Loading…" : `${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 flex-1 min-w-0">
                {categories.map((c) => {
                  const active = c === category;
                  return (
                    <button
                      key={c}
                      onClick={() => setCategory(c)}
                      aria-pressed={active}
                      className={`btn-press shrink-0 h-10 px-4 rounded-full text-[13px] font-medium border transition-colors duration-200 ${active ? "bg-ink border-ink text-cream" : "bg-surface border-ink/10 text-ink/70 hover:border-primary hover:text-primary"}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              <div className="relative shrink-0">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="w-full sm:w-auto appearance-none h-10 pl-4 pr-9 rounded-xl border border-ink/10 bg-surface text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <ChevronIcon className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink/60" />
              </div>
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center text-center py-20">
              <h2 className="font-sans font-bold text-2xl tracking-tight">Couldn't load the collection</h2>
              <p className="mt-2 max-w-sm text-sm text-ink/55">{loadError}</p>
              <button onClick={() => window.location.reload()} className="btn-press mt-8 h-12 px-8 rounded-lg border border-ink/15 bg-surface text-sm font-semibold">Try again</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center text-center py-20">
              <SearchIcon className="w-12 h-12 text-line-strong" />
              <h2 className="mt-6 font-sans font-bold text-2xl tracking-tight">No pieces found</h2>
              <p className="mt-2 max-w-sm text-sm text-ink/55">Try another category or search term — the archive is always growing.</p>
              <button onClick={clearFilters} className="btn-press mt-8 h-12 px-8 rounded-lg bg-primary text-cream text-sm font-semibold">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8">
                {filtered.slice(0, visibleCount).map((p, i) => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    index={i}
                    wished={wishlist.has(p._id)}
                    onWish={toggleWish}
                    onAdd={async (prod) => {
                      if (prod.hasVariants) return navigate(PATHS.product(prod._id));
                      const result = await addToCart({ product: prod, variant: prod.variants?.[0] || null });
                      if (result.ok) toast.success(`Added “${prod.title}” to cart`, { action: { label: "View cart", onClick: () => navigate(PATHS.cart) } });
                      else toast.error(result.message);
                    }}
                  />
                ))}
              </div>
              {visibleCount < filtered.length && (
                <div className="mt-16 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="btn-press h-12 px-10 rounded-lg border border-ink/15 bg-surface text-sm font-semibold text-ink hover:border-primary transition-colors"
                  >
                    View More
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export const HOME_STYLES = `
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }

@keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.animate-rise { opacity: 0; animation: rise .7s cubic-bezier(.16,1,.3,1) forwards; }

@keyframes pop { 0% { transform: scale(1); } 40% { transform: scale(1.3); } 100% { transform: scale(1); } }
.animate-pop { animation: pop .3s ease-out; }

.btn-press { transition: transform .2s ease-out; }
.btn-press:active { transform: scale(.96); }

@keyframes shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
.shimmer {
  background: #E7E7E4 linear-gradient(90deg, rgba(255,255,255,0) 0, rgba(255,255,255,.75) 50%, rgba(255,255,255,0) 100%) no-repeat;
  background-size: 400px 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}

.title-underline, .link-underline {
  background-image: linear-gradient(#373634, #373634);
  background-size: 0 1px; background-position: 0 100%; background-repeat: no-repeat;
  transition: background-size .3s ease-out; padding-bottom: 2px;
}
.group:hover .title-underline, .link-underline:hover { background-size: 100% 1px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; transition-delay: 0ms !important; }
  .animate-rise { opacity: 1; }
}
`;

export default Home;
