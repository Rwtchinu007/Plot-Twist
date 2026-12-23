import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/state/auth.slice"
import productReducer from "../features/products/state/product.slice"
import cartReducer from "../features/cart/state/cart.slice"
import wishlistReducer, { saveIds } from "../features/products/state/wishlist.slice"


export const store = configureStore({
    reducer: {
        auth: authReducer,
        product: productReducer,
        cart: cartReducer,
        wishlist: wishlistReducer
    }
})

// Remember the wishlist after a refresh
store.subscribe(() => saveIds(store.getState().wishlist.ids))
