import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { config } from "../config/config.js";

// Render has several proxies of its own, and Cloudflare in front of them passes on the visitor's real address
const getVisitor = (req) => ipKeyGenerator((config.IS_ON_RENDER && req.get("cf-connecting-ip")) || req.ip)

const limit = (minutes, max, message, options = {}) => rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: getVisitor,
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
