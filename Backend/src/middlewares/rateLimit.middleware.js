import { rateLimit } from "express-rate-limit";
import { config } from "../config/config.js";

const limit = (minutes, max, message, options = {}) => rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: () => !config.RATE_LIMITS,
    message: { message, success: false },
    ...options
})

// Everything together, per visitor. Far above normal browsing
export const limitAll = limit(15, 1500, "Too many requests. Please wait a few minutes.")

// Only wrong passwords count, so signing in normally never runs into this
export const limitLogin = limit(15, 10, "Too many attempts. Please wait 15 minutes or reset your password.", { skipSuccessfulRequests: true })

export const limitRegister = limit(60, 20, "Too many new accounts. Please try again in an hour.")

export const limitPasswordReset = limit(15, 10, "Too many attempts. Please wait 15 minutes.")

export const limitCheckout = limit(15, 40, "Too many payment attempts. Please wait a few minutes.")
