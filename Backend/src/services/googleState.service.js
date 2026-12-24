import crypto from "crypto";
import { config } from "../config/config.js";

const COOKIE = "google_state"
const options = { httpOnly: true, sameSite: "lax", secure: config.NODE_ENV === "production", path: "/api/auth/google" }

// Google sends this random value back. It must match the cookie, which proves that the sign-in was
// started in this browser. Without it, someone could sign a visitor in to an account that isn't theirs.
export const googleState = {
    store(req, _meta, done) {
        const state = crypto.randomBytes(24).toString("hex")
        req.res.cookie(COOKIE, state, { ...options, maxAge: 10 * 60 * 1000 })
        done(null, state)
    },
    verify(req, state, done) {
        const expected = req.cookies[ COOKIE ]
        req.res.clearCookie(COOKIE, options)
        done(null, Boolean(expected) && state === expected, { message: "The sign-in has expired" })
    }
}
