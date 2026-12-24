import userModel from "../models/user.model.js";
import { config } from "../config/config.js";
import { isMailSetUp, sendVerificationMail } from "./mail.service.js";
import { createToken, hashToken } from "./token.service.js";

const LINK_LIFETIME = 24 * 60 * 60 * 1000
const WAIT_BETWEEN_MAILS = 60 * 1000

// Accounts from before this existed have no value and are left in peace. Without an email account
// nobody could confirm anything, so then it isn't asked either.
export const mustVerify = (user) => isMailSetUp && user.emailVerified === false

// Returns false when a link was already sent less than a minute ago
export async function sendVerificationLink(userId) {
    const now = Date.now()
    const { token, tokenHash } = createToken()

    // The wait is part of the search, so many requests at once still send one email
    const user = await userModel.findOneAndUpdate({
        _id: userId,
        emailVerified: { $ne: true },
        "verification.requestedAt": { $not: { $gt: new Date(now - WAIT_BETWEEN_MAILS) } }
    }, {
        verification: { tokenHash, expiresAt: new Date(now + LINK_LIFETIME), requestedAt: new Date(now) }
    })
    if (!user) return false

    // After the # the token stays in the browser and doesn't end up in server logs
    await sendVerificationMail(user, `${config.FRONTEND_URL}/verify-email#${token}`)
    return true
}

// Returns the user, or null when the link is wrong, old or already used
export const verifyEmail = (token) => userModel.findOneAndUpdate({
    "verification.tokenHash": hashToken(token),
    "verification.expiresAt": { $gt: new Date() }
}, { emailVerified: true, $unset: { verification: 1 } }, { returnDocument: "after" })
