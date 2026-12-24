import { createSlice } from "@reduxjs/toolkit";


const productSlice = createSlice({
    name: "product",
    initialState: {
        sellerProducts: [],
        products: [],
        productsStatus: "loading", // "loading", "ready" or "failed"
        loadedAt: 0 // when the products were last fetched
    },
    reducers: {
        setSellerProducts: (state, action) => {
            state.sellerProducts = action.payload
        },
        removeSellerProduct: (state, action) => {
            state.sellerProducts = state.sellerProducts.filter(product => product._id !== action.payload)
        },
        setProducts: (state, action) => {
            state.products = action.payload
            state.loadedAt = Date.now()
            state.productsStatus = "ready"
        },
        // A list that is already on screen stays there when a refresh fails
        setProductsStatus: (state, action) => {
            if (state.products.length === 0) state.productsStatus = action.payload
        },
        // After a seller changed something, the next page fetches the list again
        markProductsOld: (state) => {
            state.loadedAt = 0
        }
    }
})


export const { setSellerProducts, removeSellerProduct, setProducts, setProductsStatus, markProductsOld } = productSlice.actions
export default productSlice.reducer