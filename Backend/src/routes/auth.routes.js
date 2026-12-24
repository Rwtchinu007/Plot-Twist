import { Router } from "express";
import { validateRegisterUser, validateLoginUser } from "../validator/auth.validator.js";
import { confirmEmail, getMe, googleCallback, login, logout, register } from "../controllers/auth.controller.js";
import { forgotPassword, resetPassword } from "../controllers/password.controller.js";
import { validateForgotPassword, validateResetPassword, validateToken } from "../validator/account.validator.js";
import { limitLogin, limitPasswordReset, limitRegister } from "../middlewares/rateLimit.middleware.js";
import passport from "passport";
import { config } from "../config/config.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

const router = Router();



router.post('/register', limitRegister, validateRegisterUser, register)

router.post("/login", limitLogin, validateLoginUser, login)

// Also works with an expired token, so the cookie can always be removed
router.post("/logout", logout)

router.post("/email/verify", limitPasswordReset, validateToken, confirmEmail)

router.post("/password/forgot", limitPasswordReset, validateForgotPassword, forgotPassword)

router.post("/password/reset", limitPasswordReset, validateResetPassword, resetPassword)


// /api/auth/google
router.get("/google",
    passport.authenticate("google", { scope: [ "profile", "email" ] }))

router.get("/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: `${config.FRONTEND_URL}/login`
    }),
    googleCallback,
)


/**
 * @route GET /api/auth/me
 * @description Get the authenticated user's profile
 * @access Private
 */
router.get('/me', authenticateUser, getMe)

export default router;