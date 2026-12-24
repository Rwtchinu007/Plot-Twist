import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import userModel from "../models/user.model.js";

const WEEK = 7 * 24 * 60 * 60 * 1000

const cookieOptions = {
    httpOnly: true, // page scripts can't read the token
    sameSite: "lax", // other sites can't send it with their requests
    secure: config.NODE_ENV === "production"
}

// "remember" keeps the cookie as long as the token is valid; otherwise it ends with the browser session
export function startSession(user, res, remember = false) {
    const token = jwt.sign({
        id: user._id,
        version: user.tokenVersion,
        remember
    }, config.JWT_SECRET, {
        expiresIn: "7d",
        jwtid: crypto.randomUUID()
    })

    res.cookie("token", token, { ...cookieOptions, ...(remember && { maxAge: WEEK }) })
}

// Returns { user, session }, or null when the token is missing, expired or signed out
export async function readSession(token) {
    let session
    try {
        session = jwt.verify(token, config.JWT_SECRET, { algorithms: [ "HS256" ] })
    } catch {
        return null
    }

    const user = await userModel.findById(session.id)
    if (!user) return null

    // Tokens made before versions existed count as version 0
    const isOldVersion = (session.version || 0) !== user.tokenVersion
    const hasEnded = user.endedSessions.some(ended => ended.tokenId === session.jti)
    if (isOldVersion || hasEnded) return null

    return { user, session }
}

// The cookie is removed, and the token stops working even if someone copied it
export async function endSession(token, res) {
    const found = token && await readSession(token)

    if (found?.session.jti) {
        const { user, session } = found
        await userModel.updateOne({ _id: user._id }, { $pull: { endedSessions: { expiresAt: { $lt: new Date() } } } })
        await userModel.updateOne({ _id: user._id }, {
            $push: { endedSessions: { tokenId: session.jti, expiresAt: new Date(session.exp * 1000) } }
        })
    }

    res.clearCookie("token", cookieOptions)
}

// Signs out every other device and keeps this one signed in
export async function endOtherSessions(user, res, remember) {
    user.tokenVersion += 1
    user.endedSessions = []
    await user.save()
    startSession(user, res, remember)
}
