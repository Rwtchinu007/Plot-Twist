import { createSlice } from "@reduxjs/toolkit";

// Saved product ids. Kept in this browser until the backend can store them per account.
const STORAGE_KEY = "plot-twist-wishlist"

function loadIds() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
        return []
    }
}

export function saveIds(ids) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState: { ids: loadIds() },
    reducers: {
        toggleWishlist: (state, action) => {
            const id = action.payload
            state.ids = state.ids.includes(id)
                ? state.ids.filter(savedId => savedId !== id)
                : [ ...state.ids, id ]
        }
    }
})

export const { toggleWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
