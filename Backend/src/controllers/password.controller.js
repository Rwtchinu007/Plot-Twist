import userModel from "../models/user.model.js";
import { config } from "../config/config.js";
import { sendPasswordResetMail } from "../services/mail.service.js";
import { createToken, hashToken } from "../services/token.service.js";

const LINK_LIFETIME = 30 * 60 * 1000
const WAIT_BETWEEN_MAILS = 60 * 1000

async function sendResetLink(email) {
    const now = Date.now()
    const { token, tokenHash } = createToken()

    // The wait is part of the search, so many requests at once still send one email
    const user = await userModel.findOneAndUpdate({
        email,
        "passwordReset.requestedAt": { $not: { $gt: new Date(now - WAIT_BETWEEN_MAILS) } }
    }, {
        passwordReset: { tokenHash, expiresAt: new Date(now + LINK_LIFETIME), requestedAt: new Date(now) }
    })

    // After the # the token stays in the browser and doesn't end up in server logs
    if (user) await sendPasswordResetMail(user, `${config.FRONTEND_URL}/reset-password#${token}`)
}

// Always the same answer at the same speed, so nobody can find out which emails have an account
export const forgotPassword = (req, res) => {
    sendResetLink(req.body.email).catch(error => console.error("Password reset email failed:", error.message))

    return res.status(200).json({
        message: "If this email has an account, a reset link is on its way.",
        success: true
    })
}

export const resetPassword = async (req, res) => {
    // Removing the token while looking it up makes the link work only once
    const user = await userModel.findOneAndUpdate({
        "passwordReset.tokenHash": hashToken(req.body.token),
        "passwordReset.expiresAt": { $gt: new Date() }
    }, { $unset: { passwordReset: 1 } }, { returnDocument: "after" })

    if (!user) return res.status(400).json({ message: "This link has expired or was already used. Ask for a new one.", success: false })

    user.password = req.body.newPassword
    user.emailVerified = true // the link was opened from this inbox
    user.verification = undefined
    user.tokenVersion += 1 // signs out every device, in case someone else was in the account
    user.endedSessions = []
    await user.save()

    return res.status(200).json({ message: "Password saved. You can sign in now.", success: true })
}
