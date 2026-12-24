import userModel from "../models/user.model.js";
import { config } from "../config/config.js";
import { findGoogleAccount } from "../services/googleAccount.service.js";
import { sendVerificationLink, verifyEmail } from "../services/verification.service.js";
import { endSession, startSession } from "../services/session.service.js";


function sendTokenResponse(user, res, message, remember = false) {
    startSession(user, res, remember)

    res.status(200).json({
        message,
        success: true,
        user: user.toProfile()
    })
}


export const register = async (req, res) => {
    const { email, contact, password, fullname, isSeller } = req.body;

    try {
        const existingUser = await userModel.findOne({
            $or: [
                { email },
                { contact }
            ]
        })

        if (existingUser) {
            return res.status(400).json({ message: "User with this email or contact already exists" });
        }

        const user = await userModel.create({
            email,
            contact,
            password,
            fullname,
            role: isSeller ? "seller" : "buyer",
            emailVerified: false
        })

        // The account is ready either way; the link can be sent again from the account page
        sendVerificationLink(user._id).catch(error => console.error("Verification email failed:", error.message))

        sendTokenResponse(user, res, "User registered successfully")

    } catch (error) {
        // The same email registered twice at the same moment
        if (error.code === 11000) return res.status(400).json({ message: "User with this email or contact already exists" });
        throw error
    }
}

export const login = async (req, res) => {
    const { email, password, remember } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    sendTokenResponse(user, res, "User logged in successfully", Boolean(remember))
}

export const logout = async (req, res) => {
    await endSession(req.cookies.token, res)

    return res.status(200).json({ message: "Signed out", success: true })
}

// Opened from the email, also on a device that is not signed in
export const confirmEmail = async (req, res) => {
    if (!await verifyEmail(req.body.token)) {
        return res.status(400).json({ message: "This link has expired or was already used.", success: false })
    }

    return res.status(200).json({ message: "Your email is confirmed", success: true })
}

export const googleCallback = async (req, res) => {
    const user = await findGoogleAccount(req.user)
    if (!user) return res.redirect(`${config.FRONTEND_URL}/login`)

    startSession(user, res)

    res.redirect(`${config.FRONTEND_URL}/`)
}

export const getMe = async (req, res) => {
    res.status(200).json({
        message: "User fetched successfully",
        success: true,
        user: req.user.toProfile()
    })
}
