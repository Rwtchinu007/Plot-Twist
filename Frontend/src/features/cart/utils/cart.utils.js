// Pure helpers shared by the cart slice, selectors and components.

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 79;
export const GIFT_WRAP_FEE = 49;
export const LOW_STOCK_THRESHOLD = 3;
// Products without variants carry no stock number; mirror the backend's per-order cap
export const DEFAULT_MAX_QTY = 10;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const formatINR = (amount) => inr.format(Math.round((Number(amount) || 0) * 100) / 100);

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
export const deliveryDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return dayFmt.format(d);
};

const attributesOf = (variant) => {
  const a = variant?.attributes;
  return a && typeof a === "object" && !Array.isArray(a) ? a : {};
};

// GST on apparel (India): 5% up to ₹2,500 per piece, 18% above. Our prices are GST-inclusive,
// so this is the tax already inside the price — shown for transparency, not added on top.
export const includedGst = (unitPrice, quantity) => {
  const rate = unitPrice > 2500 ? 0.18 : 0.05;
  return (unitPrice * quantity * rate) / (1 + rate);
};

const sellerName = (seller) =>
  typeof seller === "string" ? seller : seller?.fullname || seller?.name || "Snitch";

/**
 * Turns whatever the API / localStorage gives us into one predictable cart line:
 * { _id, product: { _id, title, images, price, mrp?, brand, seller, variants }, variant, quantity, addedPrice }
 */
export const normalizeServerItem = (item) => {
  const product = item?.product;
  if (!product || typeof product !== "object") return null; // product was deleted by the seller
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const variant = item.variant ? variants.find((v) => String(v._id) === String(item.variant)) || null : null;
  return {
    _id: String(item._id),
    product: {
      _id: String(product._id),
      title: product.title,
      images: product.images || [],
      price: product.price,
      mrp: product.mrp, // optional compare-at price; add to the product schema to show strike-through prices
      brand: product.brand || "Snitch",
      seller: sellerName(product.seller),
      variants,
    },
    // A variant that vanished from the product is treated as out of stock
    variant: item.variant && !variant ? { _id: String(item.variant), attributes: {}, stock: 0, missing: true } : variant,
    quantity: item.quantity,
    addedPrice: item.price,
  };
};

export const normalizeServerCart = (cart) =>
  (cart?.items || []).map(normalizeServerItem).filter(Boolean);

export const lineKey = (productId, variantId) => `${productId}:${variantId || "-"}`;
export const localId = (productId, variantId) => `local_${lineKey(productId, variantId)}`;

// Build a guest line from a product page selection
export const makeLocalLine = (product, variant, quantity = 1) => ({
  _id: localId(product._id, variant?._id),
  product: {
    _id: String(product._id),
    title: product.title,
    images: product.images || [],
    price: product.price,
    mrp: product.mrp,
    brand: product.brand || "Snitch",
    seller: sellerName(product.seller),
    variants: product.variants || [],
  },
  variant: variant || null,
  quantity,
  addedPrice: variant?.price?.amount > 0 ? variant.price : product.price,
});

export const stockOf = (line) => {
  if (line.variant) return Math.max(0, Number(line.variant.stock) || 0);
  return line.product.variants?.length ? 0 : DEFAULT_MAX_QTY;
};

export const unitPriceOf = (product, variant) =>
  variant?.price?.amount > 0 ? variant.price.amount : product?.price?.amount || 0;

export const imageOf = (line) =>
  line.variant?.images?.find((i) => i?.url)?.url || line.product.images?.find((i) => i?.url)?.url || "";

export const variantChips = (variant) =>
  Object.entries(attributesOf(variant)).map(([key, value]) => ({ key, value }));

// Everything a CartItem needs to render, computed once per line
export const deriveLine = (line) => {
  const stock = stockOf(line);
  const unitPrice = unitPriceOf(line.product, line.variant);
  const mrp = Math.max(line.variant?.mrp || line.product.mrp || 0, unitPrice);
  const available = stock > 0 && !line.variant?.missing;
  const quantity = Math.min(line.quantity, Math.max(stock, 1));
  const addedAt = line.addedPrice?.amount;
  return {
    ...line,
    stock,
    unitPrice,
    mrp,
    discountPct: mrp > unitPrice ? Math.round(((mrp - unitPrice) / mrp) * 100) : 0,
    available,
    quantity,
    requestedQuantity: line.quantity, // differs from quantity when stock dropped below it
    lineTotal: unitPrice * quantity,
    lowStock: available && stock <= LOW_STOCK_THRESHOLD,
    priceChange: addedAt && addedAt !== unitPrice ? unitPrice - addedAt : 0,
    image: imageOf(line),
    chips: variantChips(line.variant),
  };
};

/* ─── Coupons ───────────────────────────────────────────────────────────
 * API: replace validateCoupon with POST /api/coupons/validate { code, cartTotal }
 * and keep only the server's { discount, message } — never trust client-side discounts at checkout.
 */
export const COUPONS = {
  SNITCH10: { label: "10% off, up to ₹300", min: 999, percent: 10, cap: 300 },
  FLAT200: { label: "Flat ₹200 off on ₹1,499+", min: 1499, flat: 200 },
  WELCOME15: { label: "15% off your first order, up to ₹500", min: 0, percent: 15, cap: 500 },
};
export const MAX_COUPONS = 2;

export const couponDiscount = (code, amount) => {
  const c = COUPONS[code];
  if (!c || amount < c.min) return 0;
  const raw = c.flat ?? (amount * c.percent) / 100;
  return Math.min(raw, c.cap ?? raw, amount);
};

export const validateCoupon = (raw, amount, applied) => {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, message: "Enter a coupon code" };
  if (applied.includes(code)) return { ok: false, message: `${code} is already applied` };
  if (!COUPONS[code]) return { ok: false, message: "This code isn't valid. Check the spelling and try again." };
  if (applied.length >= MAX_COUPONS) return { ok: false, message: `You can use up to ${MAX_COUPONS} coupons per order` };
  if (amount < COUPONS[code].min) {
    return { ok: false, message: `Add ${formatINR(COUPONS[code].min - amount)} more to use ${code}` };
  }
  return { ok: true, code, message: `${code} applied — you save ${formatINR(couponDiscount(code, amount))}` };
};

/* ─── Pincode ───────────────────────────────────────────────────────────
 * API: swap for GET /api/delivery/estimate?pincode=XXXXXX (courier serviceability check)
 */
export const estimateDelivery = (pincode) => {
  if (!/^[1-9]\d{5}$/.test(pincode)) return { ok: false, message: "Enter a valid 6-digit pincode" };
  // Metro zones ship faster in this mock
  const metro = /^(11|40|56|60|70|50)/.test(pincode);
  const days = metro ? 2 : 4;
  return { ok: true, days, message: `Delivery by ${deliveryDate(days)}${metro ? " · Express available" : ""}` };
};

/* ─── localStorage (guest cart, saved for later, wishlist) ─────────── */
export const STORAGE = {
  cart: "snitch_guest_cart_v1",
  saved: "snitch_saved_for_later_v1",
  wishlist: "snitch_wishlist_v1",
  pincode: "snitch_pincode_v1",
};

export const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode) — the cart still works for this visit
  }
};

export const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};
