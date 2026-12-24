import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        loading: true,
        error: null,
        signedOut: false, // true after pressing logout, so protected pages lead home and not to login
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            state.signedOut = false;
        },
        signOut: (state) => {
            state.user = null;
            state.signedOut = true;
        },
        setLoading: (state, action) => {
            state.loading = action.payload
        },
        setError: (state, action) => {
            state.error = action.payload
        }
    }
})

export const { setError, setLoading, setUser, signOut } = authSlice.actions
export default authSlice.reducer