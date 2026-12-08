// Cart side effects. Logged-in users sync with the MERN API (/api/cart); guests work
// entirely in Redux and are persisted to localStorage by useCartSync.
import * as api from "../service/cart.api";
import { getErrorMessage } from "../../../App/api.client";
import { toast } from "../../../App/toast";
import {
  cartLoading,
  cartLoaded,
  cartFailed,
  setQuantity,
  removeLine,
  insertLine,
  upsertLine,
  setSaved,
  setWishlist,
} from "./cart.slice";
import {
  STORAGE,
  readStorage,
  removeStorage,
  normalizeServerCart,
  makeLocalLine,
  localId,
  lineKey,
  stockOf,
  DEFAULT_MAX_QTY,
} from "../utils/cart.utils";

const QTY_DEBOUNCE_MS = 450;
const UNDO_MS = 5000;
const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

const onServer = (getState) => getState().cart.source === "server";
const findLine = (getState, id) => getState().cart.items.find((i) => i._id === id);

/* ─── Load / merge ───────────────────────────────────────────────────── */
export const loadCart = () => async (dispatch, getState) => {
  dispatch(cartLoading());
  if (!getState().auth.user) {
    dispatch(cartLoaded({ items: readStorage(STORAGE.cart, []), source: "guest" }));
    return;
  }
  try {
    const cart = await api.fetchCart(); // API: GET /api/cart
    dispatch(cartLoaded({ items: normalizeServerCart(cart), source: "server" }));
  } catch (err) {
    dispatch(cartFailed(getErrorMessage(err, "We couldn't load your cart right now.")));
  }
};

// After login: fold whatever the guest added into the account's cart, then forget the local copy
export const mergeGuestCart = () => async (dispatch) => {
  const guest = readStorage(STORAGE.cart, []).filter((l) => isMongoId(l.product?._id));
  if (!guest.length) {
    removeStorage(STORAGE.cart);
    return dispatch(loadCart());
  }
  dispatch(cartLoading());
  try {
    const cart = await api.mergeCart( // API: POST /api/cart/merge
      guest.map((l) => ({ productId: l.product._id, variantId: l.variant?._id, quantity: l.quantity }))
    );
    removeStorage(STORAGE.cart);
    dispatch(cartLoaded({ items: normalizeServerCart(cart), source: "server" }));
    toast.info("We've added items from your last visit to your cart");
  } catch {
    // Keep the guest copy so a later login can retry the merge
    dispatch(loadCart());
  }
};

// Demo data for /cart?demo=1 — never persisted
export const loadDemoCart = (items) => (dispatch) => dispatch(cartLoaded({ items, source: "demo" }));

/* ─── Add ────────────────────────────────────────────────────────────── */
// Resolves to { ok, message } so callers can show inline feedback
export const addToCart = ({ product, variant = null, quantity = 1 }) => async (dispatch, getState) => {
  if (onServer(getState)) {
    try {
      const cart = await api.addItem({ productId: product._id, variantId: variant?._id, quantity }); // API: POST /api/cart/add
      dispatch(cartLoaded({ items: normalizeServerCart(cart), source: "server" }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: getErrorMessage(err, "Couldn't add this to your cart.") };
    }
  }

  const id = localId(product._id, variant?._id);
  const existing = findLine(getState, id);
  const stock = variant ? Number(variant.stock) || 0 : product.variants?.length ? 0 : DEFAULT_MAX_QTY;
  const next = (existing?.quantity || 0) + quantity;
  if (next > stock) {
    const left = Math.max(stock - (existing?.quantity || 0), 0);
    return { ok: false, message: left ? `Only ${left} more available` : existing ? "You already have all available stock in your cart" : "This item is out of stock" };
  }
  dispatch(upsertLine(existing ? { ...existing, quantity: next } : makeLocalLine(product, variant, quantity)));
  return { ok: true };
};

/* ─── Quantity: optimistic + debounced, rolls back on failure ────────── */
const qtyTimers = new Map();
const confirmedQty = new Map(); // last quantity the server agreed to, per line

const cancelPendingQty = (id) => {
  clearTimeout(qtyTimers.get(id));
  qtyTimers.delete(id);
  confirmedQty.delete(id);
};

export const changeQuantity = (id, quantity) => (dispatch, getState) => {
  const line = findLine(getState, id);
  if (!line || quantity === line.quantity) return;
  if (!confirmedQty.has(id)) confirmedQty.set(id, line.quantity);

  dispatch(setQuantity({ id, quantity })); // optimistic
  if (!onServer(getState)) {
    confirmedQty.delete(id);
    return;
  }

  clearTimeout(qtyTimers.get(id));
  qtyTimers.set(id, setTimeout(async () => {
    qtyTimers.delete(id);
    const target = findLine(getState, id)?.quantity;
    if (target === undefined || target === confirmedQty.get(id)) {
      confirmedQty.delete(id);
      return;
    }
    try {
      const cart = await api.updateItem(id, { quantity: target }); // API: PATCH /api/cart/items/:id
      if (qtyTimers.has(id)) {
        confirmedQty.set(id, target); // a newer edit is queued; let it win
        return;
      }
      confirmedQty.delete(id);
      // Pick up fresh stock/price for this line without touching other in-flight edits
      const fresh = normalizeServerCart(cart).find((l) => l._id === id);
      if (fresh) dispatch(upsertLine(fresh));
    } catch (err) {
      const rollback = confirmedQty.get(id);
      cancelPendingQty(id);
      if (rollback !== undefined) dispatch(setQuantity({ id, quantity: rollback }));
      toast.error(getErrorMessage(err, "Couldn't update the quantity. Please try again."));
    }
  }, QTY_DEBOUNCE_MS));
};

/* ─── Remove (with Undo) ─────────────────────────────────────────────── */
export const removeItem = (id, { undo = true, silent = false } = {}) => async (dispatch, getState) => {
  const items = getState().cart.items;
  const index = items.findIndex((i) => i._id === id);
  const line = items[index];
  if (!line) return;

  cancelPendingQty(id);
  dispatch(removeLine(id));
  const server = onServer(getState);

  const commit = async () => {
    if (!server) return;
    try {
      await api.removeItem(id); // API: DELETE /api/cart/items/:id
    } catch (err) {
      dispatch(insertLine({ line, index }));
      toast.error(getErrorMessage(err, "Couldn't remove that item. It's back in your cart."));
    }
  };

  if (!undo) return commit();

  // Delay the API call so Undo is a pure local revert
  let undone = false;
  const timer = setTimeout(() => !undone && commit(), UNDO_MS);
  if (!silent) {
    toast.show({
      message: `Removed “${line.product.title}”`,
      duration: UNDO_MS,
      action: {
        label: "Undo",
        onClick: () => {
          undone = true;
          clearTimeout(timer);
          dispatch(insertLine({ line, index }));
        },
      },
    });
  }
};

export const clearCart = () => async (dispatch, getState) => {
  const { items, source } = getState().cart;
  items.forEach((i) => cancelPendingQty(i._id));
  if (source !== "server") {
    dispatch(cartLoaded({ items: [], source }));
    return;
  }
  try {
    const cart = await api.clearCart(); // API: DELETE /api/cart
    dispatch(cartLoaded({ items: normalizeServerCart(cart), source: "server" }));
  } catch (err) {
    toast.error(getErrorMessage(err, "Couldn't clear your cart."));
  }
};

/* ─── Change size / colour ───────────────────────────────────────────── */
export const changeVariant = (id, variant) => async (dispatch, getState) => {
  const line = findLine(getState, id);
  if (!line || line.variant?._id === variant._id) return { ok: true };
  const stock = Number(variant.stock) || 0;
  if (!stock) return { ok: false, message: "That option is out of stock" };
  const quantity = Math.min(line.quantity, stock);

  if (onServer(getState)) {
    try {
      cancelPendingQty(id);
      const cart = await api.updateItem(id, { variantId: variant._id, quantity }); // API: PATCH /api/cart/items/:id
      dispatch(cartLoaded({ items: normalizeServerCart(cart), source: "server" }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: getErrorMessage(err, "Couldn't change the option.") };
    }
  }

  const { items, source } = getState().cart;
  const newId = source === "demo" ? `${id}_${variant._id}` : localId(line.product._id, variant._id);
  const twin = items.find((l) => l._id !== id && lineKey(l.product._id, l.variant?._id) === lineKey(line.product._id, variant._id));
  const next = twin
    ? items.filter((l) => l._id !== id).map((l) => (l === twin ? { ...l, quantity: Math.min(stock, l.quantity + quantity) } : l))
    : items.map((l) => (l._id === id ? { ...l, _id: newId, variant, quantity, addedPrice: variant.price?.amount > 0 ? variant.price : l.product.price } : l));
  dispatch(cartLoaded({ items: next, source }));
  return { ok: true };
};

/* ─── Saved for later & wishlist ─────────────────────────────────────
 * API: these live in localStorage for now. Plug in POST/DELETE /api/saved and /api/wishlist
 * here when the backend has them; the UI only talks to these thunks.
 */
const sameProduct = (a, b) => lineKey(a.product._id, a.variant?._id) === lineKey(b.product._id, b.variant?._id);

export const saveForLater = (id) => async (dispatch, getState) => {
  const line = findLine(getState, id);
  if (!line) return;
  const saved = getState().cart.saved.filter((s) => !sameProduct(s, line));
  dispatch(setSaved([{ ...line, _id: `saved_${lineKey(line.product._id, line.variant?._id)}` }, ...saved]));
  await dispatch(removeItem(id, { undo: false }));
  toast.success("Saved for later");
};

export const moveToCart = (savedId) => async (dispatch, getState) => {
  const line = getState().cart.saved.find((s) => s._id === savedId);
  if (!line) return;
  const quantity = Math.max(1, Math.min(line.quantity, stockOf(line) || 1));
  const result = await dispatch(addToCart({ product: line.product, variant: line.variant, quantity }));
  if (!result.ok) {
    toast.error(result.message);
    return;
  }
  dispatch(setSaved(getState().cart.saved.filter((s) => s._id !== savedId)));
  toast.success("Moved to cart");
};

export const removeSaved = (savedId) => (dispatch, getState) =>
  dispatch(setSaved(getState().cart.saved.filter((s) => s._id !== savedId)));

const addToWishlist = (line) => (dispatch, getState) => {
  const wishlist = getState().cart.wishlist.filter((w) => !sameProduct(w, line));
  dispatch(setWishlist([{ ...line, _id: `wish_${lineKey(line.product._id, line.variant?._id)}` }, ...wishlist]));
};

export const moveToWishlist = (id) => async (dispatch, getState) => {
  const line = findLine(getState, id);
  if (!line) return;
  dispatch(addToWishlist(line));
  await dispatch(removeItem(id, { undo: false }));
  toast.success("Moved to wishlist");
};

export const moveSavedToWishlist = (savedId) => (dispatch, getState) => {
  const line = getState().cart.saved.find((s) => s._id === savedId);
  if (!line) return;
  dispatch(addToWishlist(line));
  dispatch(removeSaved(savedId));
  toast.success("Moved to wishlist");
};
