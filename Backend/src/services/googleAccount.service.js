import userModel from "../models/user.model.js";

// Finds or creates the account for a Google sign-in. Returns null when Google doesn't vouch for the email.
export async function findGoogleAccount({ id, displayName, emails, photos }) {
    // The Google id still matches after someone changes their email in the shop
    const known = await userModel.findOne({ googleId: id })
    if (known) return known

    const { value: email, verified } = emails?.[ 0 ] || {}
    if (!email || verified === false) return null

    const user = await userModel.findOne({ email })
    if (!user) {
        return await userModel.create({ email, googleId: id, fullname: displayName, avatar: photos?.[ 0 ]?.value, emailVerified: true })
    }

    // Google proves that this person owns the email. If the account never proved that, its password may have
    // been chosen by a stranger who registered with this email first, so that password and all its sessions end.
    if (!user.emailVerified) {
        user.password = undefined
        user.passwordReset = undefined
        user.tokenVersion += 1
        user.endedSessions = []
    }
    user.googleId = id
    user.emailVerified = true
    user.verification = undefined
    await user.save()
    return user
}
