import { useMemo } from "react";
import { useDispatch } from "react-redux";
import * as thunks from "../state/cart.thunks";

// Bound cart actions for components. State is read with the selectors in cart.slice.js.
export const useCart = () => {
  const dispatch = useDispatch();
  return useMemo(
    () => ({
      loadCart: () => dispatch(thunks.loadCart()),
      loadDemoCart: (items) => dispatch(thunks.loadDemoCart(items)),
      addToCart: (args) => dispatch(thunks.addToCart(args)),
      changeQuantity: (id, qty) => dispatch(thunks.changeQuantity(id, qty)),
      removeItem: (id, options) => dispatch(thunks.removeItem(id, options)),
      clearCart: () => dispatch(thunks.clearCart()),
      changeVariant: (id, variant) =>
        dispatch(thunks.changeVariant(id, variant)),
      saveForLater: (id) => dispatch(thunks.saveForLater(id)),
      moveToCart: (savedId) => dispatch(thunks.moveToCart(savedId)),
      removeSaved: (savedId) => dispatch(thunks.removeSaved(savedId)),
      moveToWishlist: (id) => dispatch(thunks.moveToWishlist(id)),
      moveSavedToWishlist: (savedId) =>
        dispatch(thunks.moveSavedToWishlist(savedId)),
    }),
    [dispatch],
  );
};
