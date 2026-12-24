import { createSlice } from "@reduxjs/toolkit";

const emptyCart = { totalPrice: null, currency: null, shipping: 0, freeShippingFrom: null, items: [], isLoaded: false }

// Always a copy of the cart on the server, which also works out the total
const cartSlice = createSlice({
    name: "cart",
    initialState: emptyCart,
    reducers: {
        setCart: (state, action) => {
            state.items = action.payload.items;
            state.totalPrice = action.payload.totalPrice;
            state.currency = action.payload.currency;
            state.shipping = action.payload.shipping || 0;
            state.freeShippingFrom = action.payload.freeShippingFrom;
            state.isLoaded = true;
        },
        clearCart: () => emptyCart
    }
})

export const { setCart, clearCart } = cartSlice.actions
export default cartSlice.reducer
