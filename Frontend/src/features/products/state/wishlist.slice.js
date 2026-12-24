import { createSlice } from "@reduxjs/toolkit";

// Saved product ids. Guests keep them in this browser, signed-in users on their account.
const STORAGE_KEY = "plot-twist-wishlist"

function loadIds() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
        return []
    }
}

// Once the list is on the account it is no longer kept in the browser
export function saveGuestIds({ ids, synced }) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(synced ? [] : ids))
}

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState: { ids: loadIds(), synced: false },
    reducers: {
        toggleWishlist: (state, action) => {
            const id = action.payload
            state.ids = state.ids.includes(id)
                ? state.ids.filter(savedId => savedId !== id)
                : [ ...state.ids, id ]
        },
        setWishlist: (state, action) => {
            state.ids = action.payload.ids
            state.synced = action.payload.synced
        }
    }
})

export const { toggleWishlist, setWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
