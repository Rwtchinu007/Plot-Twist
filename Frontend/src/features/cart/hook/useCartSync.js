import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadCart, mergeGuestCart } from "../state/cart.thunks";
import { STORAGE, writeStorage } from "../utils/cart.utils";

// Mounted once in App: loads the right cart whenever the session changes and keeps
// guest data in localStorage.
export const useCartSync = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const authLoading = useSelector((s) => s.auth.loading);
  const { items, saved, wishlist, source, status, pincode } = useSelector((s) => s.cart);
  const sessionRef = useRef(undefined);

  useEffect(() => {
    if (authLoading) return;
    const session = user ? user._id || user.id || user.email : null;
    if (sessionRef.current === session) return;
    sessionRef.current = session;
    // Logged in → merge any guest cart into the account (no-op when there is none)
    dispatch(session ? mergeGuestCart() : loadCart());
  }, [authLoading, user, dispatch]);

  useEffect(() => {
    if (source === "guest" && status === "ready") writeStorage(STORAGE.cart, items);
  }, [items, source, status]);

  useEffect(() => writeStorage(STORAGE.saved, saved), [saved]);
  useEffect(() => writeStorage(STORAGE.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE.pincode, pincode), [pincode]);
};
