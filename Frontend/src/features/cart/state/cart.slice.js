import { createSelector, createSlice } from "@reduxjs/toolkit";
import {
  STORAGE,
  readStorage,
  deriveLine,
  couponDiscount,
  includedGst,
  FREE_DELIVERY_THRESHOLD,
  DELIVERY_FEE,
  GIFT_WRAP_FEE,
} from "../utils/cart.utils";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    saved: readStorage(STORAGE.saved, []),
    wishlist: readStorage(STORAGE.wishlist, []),
    status: "idle", // idle | loading | ready | error
    error: null,
    source: "guest", // guest (localStorage) | server
    coupons: [],
    giftWrap: false,
    note: "",
    pincode: readStorage(STORAGE.pincode, ""),
    priceNoticeDismissed: false,
  },
  reducers: {
    cartLoading: (state) => {
      state.status = "loading";
      state.error = null;
    },
    cartLoaded: (state, { payload }) => {
      state.items = payload.items;
      state.source = payload.source;
      state.status = "ready";
      state.error = null;
    },
    cartFailed: (state, { payload }) => {
      state.status = "error";
      state.error = payload;
    },
    setQuantity: (state, { payload: { id, quantity } }) => {
      const line = state.items.find((i) => i._id === id);
      if (line) line.quantity = quantity;
    },
    removeLine: (state, { payload: id }) => {
      state.items = state.items.filter((i) => i._id !== id);
    },
    // Used by Undo: put a removed line back where it was
    insertLine: (state, { payload: { line, index } }) => {
      if (state.items.some((i) => i._id === line._id)) return;
      state.items.splice(Math.min(index, state.items.length), 0, line);
    },
    upsertLine: (state, { payload: line }) => {
      const i = state.items.findIndex((l) => l._id === line._id);
      if (i >= 0) state.items[i] = line;
      else state.items.unshift(line);
    },
    setSaved: (state, { payload }) => {
      state.saved = payload;
    },
    setWishlist: (state, { payload }) => {
      state.wishlist = payload;
    },
    applyCoupon: (state, { payload: code }) => {
      if (!state.coupons.includes(code)) state.coupons.push(code);
    },
    removeCoupon: (state, { payload: code }) => {
      state.coupons = state.coupons.filter((c) => c !== code);
    },
    setGiftWrap: (state, { payload }) => {
      state.giftWrap = payload;
    },
    setNote: (state, { payload }) => {
      state.note = payload;
    },
    setPincode: (state, { payload }) => {
      state.pincode = payload;
    },
    dismissPriceNotice: (state) => {
      state.priceNoticeDismissed = true;
    },
  },
});

export const {
  cartLoading,
  cartLoaded,
  cartFailed,
  setQuantity,
  removeLine,
  insertLine,
  upsertLine,
  setSaved,
  setWishlist,
  applyCoupon,
  removeCoupon,
  setGiftWrap,
  setNote,
  setPincode,
  dismissPriceNotice,
} = cartSlice.actions;
export default cartSlice.reducer;

/* ─── Memoized selectors ─────────────────────────────────────────────── */
const selectItems = (state) => state.cart.items;
const selectCoupons = (state) => state.cart.coupons;
const selectGiftWrap = (state) => state.cart.giftWrap;

export const selectCartLines = createSelector([selectItems], (items) => items.map(deriveLine));

export const selectSavedLines = createSelector([(s) => s.cart.saved], (saved) => saved.map(deriveLine));

// Badge count in the navbar: every unit in the cart
export const selectCartCount = createSelector([selectItems], (items) =>
  items.reduce((n, i) => n + (Number(i.quantity) || 0), 0)
);

export const selectPriceChanges = createSelector([selectCartLines], (lines) =>
  lines.filter((l) => l.available && l.priceChange !== 0)
);

export const selectCartTotals = createSelector(
  [selectCartLines, selectCoupons, selectGiftWrap],
  (lines, coupons, giftWrap) => {
    // Out-of-stock lines stay visible but never count towards the bill
    const payable = lines.filter((l) => l.available);
    const itemCount = payable.reduce((n, l) => n + l.quantity, 0);
    const mrpTotal = payable.reduce((s, l) => s + l.mrp * l.quantity, 0);
    const sellingTotal = payable.reduce((s, l) => s + l.lineTotal, 0);
    const productDiscount = mrpTotal - sellingTotal;

    // Coupons apply in order on what's left after the previous one
    let running = sellingTotal;
    const appliedCoupons = coupons.map((code) => {
      const amount = couponDiscount(code, running);
      running -= amount;
      return { code, amount, eligible: amount > 0 };
    });
    const couponTotal = sellingTotal - running;

    const freeDelivery = sellingTotal >= FREE_DELIVERY_THRESHOLD;
    const delivery = itemCount === 0 || freeDelivery ? 0 : DELIVERY_FEE;
    const giftWrapFee = giftWrap && itemCount ? GIFT_WRAP_FEE : 0;
    const gst = payable.reduce((s, l) => s + includedGst(l.unitPrice, l.quantity), 0);
    const total = Math.max(0, running + delivery + giftWrapFee);

    return {
      itemCount,
      lineCount: payable.length,
      unavailableCount: lines.length - payable.length,
      mrpTotal,
      sellingTotal,
      productDiscount,
      appliedCoupons,
      couponTotal,
      delivery,
      deliverySaved: freeDelivery && itemCount ? DELIVERY_FEE : 0,
      giftWrapFee,
      gst,
      total,
      savings: productDiscount + couponTotal + (freeDelivery && itemCount ? DELIVERY_FEE : 0),
      freeDeliveryRemaining: Math.max(0, FREE_DELIVERY_THRESHOLD - sellingTotal),
      freeDeliveryProgress: Math.min(1, sellingTotal / FREE_DELIVERY_THRESHOLD),
    };
  }
);
