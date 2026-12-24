import userModel from "../models/user.model.js";
import paymentModel from "../models/payment.model.js";
import { uploadFile } from "../services/storage.service.js";
import { recoverPayments } from "../services/order.service.js";
import { sendEmailChangedMail } from "../services/mail.service.js";
import { sendVerificationLink } from "../services/verification.service.js";
import { endOtherSessions } from "../services/session.service.js";

const MAX_ADDRESSES = 10

const fail = (res, status, message) => res.status(status).json({ message, success: false })


/* Personal details */

export const updateProfile = async (req, res) => {
    const { user } = req
    const { fullname, email, contact, currentPassword } = req.body

    if (email !== user.email) {
        // Without a password the email is the link to the Google account
        if (!user.password) return fail(res, 400, "Your email is managed by Google. Set a password first to change it.")
        if (!currentPassword) return fail(res, 400, "Enter your current password to change your email")
        if (!await user.comparePassword(currentPassword)) return fail(res, 400, "Your current password is not correct")
        if (await userModel.exists({ email, _id: { $ne: user._id } })) {
            return fail(res, 409, "This email is already used by another account")
        }
    }

    if (contact && contact !== user.contact && await userModel.exists({ contact, _id: { $ne: user._id } })) {
        return fail(res, 409, "This phone number is already used by another account")
    }

    const oldEmail = user.email
    if (email !== oldEmail) {
        // Links that were sent to the old address must not work any more
        user.set({ passwordReset: undefined, verification: undefined, emailVerified: false })
    }
    user.set({ fullname, email, contact: contact || undefined })

    try {
        await user.save()
    } catch (error) {
        // Two people took the same email at the same moment
        if (error.code === 11000) return fail(res, 409, "This email is already used by another account")
        throw error
    }

    if (email !== oldEmail) {
        Promise.all([ sendVerificationLink(user._id), sendEmailChangedMail(user, oldEmail) ])
            .catch(error => console.error("Email change message failed:", error.message))
    }

    return res.status(200).json({ message: "Details saved", success: true, user: user.toProfile() })
}

export const resendVerification = async (req, res) => {
    if (req.user.emailVerified) return fail(res, 400, "Your email is already confirmed")
    if (!await sendVerificationLink(req.user._id)) return fail(res, 429, "We just sent you a link. Please wait a minute before asking again.")

    return res.status(200).json({ message: "Link sent", success: true })
}

export const updateAvatar = async (req, res) => {
    if (!req.file) return fail(res, 400, "Choose a photo first")

    const image = await uploadFile({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        folder: "snitch/avatars"
    })

    req.user.avatar = image.url
    await req.user.save()

    return res.status(200).json({ message: "Photo updated", success: true, user: req.user.toProfile() })
}

export const removeAvatar = async (req, res) => {
    req.user.avatar = undefined
    await req.user.save()

    return res.status(200).json({ message: "Photo removed", success: true, user: req.user.toProfile() })
}


/* Orders */

export const getOrders = async (req, res) => {
    // The list is still useful when Razorpay does not answer
    await recoverPayments(req.user._id).catch(error => console.error("Payment check failed:", error.message || error))

    const payments = await paymentModel.find({ user: req.user._id }).sort({ _id: -1 })

    return res.status(200).json({
        message: "Orders fetched successfully",
        success: true,
        orders: payments.map(payment => ({
            id: payment._id,
            reference: payment.razorpay.orderId,
            placedAt: payment._id.getTimestamp(),
            paymentStatus: payment.status,
            // Nothing is delivered until it is paid for
            deliveryStatus: payment.status === "paid" ? payment.deliveryStatus : null,
            price: payment.price,
            shipping: payment.shipping,
            items: payment.orderItems,
            address: payment.address
        }))
    })
}


/* Wishlist */

const sendWishlist = (res, user) => res.status(200).json({
    message: "Wishlist fetched successfully",
    success: true,
    ids: user.wishlist
})

export const getWishlist = (req, res) => sendWishlist(res, req.user)

// Adds one or more pieces. Pieces that are already saved stay where they are
export const addToWishlist = async (req, res) => {
    const user = await userModel.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { wishlist: { $each: req.body.ids } } },
        { returnDocument: "after" }
    )
    return sendWishlist(res, user)
}

export const removeFromWishlist = async (req, res) => {
    const user = await userModel.findByIdAndUpdate(
        req.user._id,
        { $pull: { wishlist: req.params.cardId } },
        { returnDocument: "after" }
    )
    return sendWishlist(res, user)
}


/* Addresses */

const sendAddresses = (res, user, message = "Addresses fetched successfully") =>
    res.status(200).json({ message, success: true, addresses: user.addresses })

const makeDefault = (user, address) => {
    for (const other of user.addresses) other.isDefault = other === address
}

const pickAddress = ({ label, fullname, phone, line1, line2, city, state, pincode }) =>
    ({ label, fullname, phone, line1, line2, city, state, pincode })

export const getAddresses = (req, res) => sendAddresses(res, req.user)

export const addAddress = async (req, res) => {
    const { user } = req
    if (user.addresses.length >= MAX_ADDRESSES) return fail(res, 400, `You can save up to ${MAX_ADDRESSES} addresses`)

    user.addresses.push(pickAddress(req.body))
    if (req.body.isDefault || user.addresses.length === 1) makeDefault(user, user.addresses.at(-1))
    await user.save()

    return sendAddresses(res, user, "Address added")
}

export const updateAddress = async (req, res) => {
    const { user } = req
    const address = user.addresses.id(req.params.addressId)
    if (!address) return fail(res, 404, "Address not found")

    address.set(pickAddress(req.body))
    if (req.body.isDefault) makeDefault(user, address)
    await user.save()

    return sendAddresses(res, user, "Address saved")
}

export const setDefaultAddress = async (req, res) => {
    const { user } = req
    const address = user.addresses.id(req.params.addressId)
    if (!address) return fail(res, 404, "Address not found")

    makeDefault(user, address)
    await user.save()

    return sendAddresses(res, user, "Default address changed")
}

export const deleteAddress = async (req, res) => {
    const { user } = req
    const address = user.addresses.id(req.params.addressId)
    if (!address) return fail(res, 404, "Address not found")

    const wasDefault = address.isDefault
    address.deleteOne()
    if (wasDefault && user.addresses.length) makeDefault(user, user.addresses[ 0 ])
    await user.save()

    return sendAddresses(res, user, "Address deleted")
}


/* Security */

export const changePassword = async (req, res) => {
    const { user, session } = req
    const { currentPassword, newPassword } = req.body

    // People who signed up with Google have no password yet and can set their first one
    if (user.password) {
        if (!currentPassword || !await user.comparePassword(currentPassword)) {
            return fail(res, 400, "Your current password is not correct")
        }
        if (await user.comparePassword(newPassword)) {
            return fail(res, 400, "Choose a password you are not using now")
        }
    }

    user.password = newPassword
    user.passwordReset = undefined
    await endOtherSessions(user, res, session.remember)

    return res.status(200).json({
        message: "Password saved. Your other devices have been signed out.",
        success: true,
        user: user.toProfile()
    })
}

export const signOutOtherDevices = async (req, res) => {
    await endOtherSessions(req.user, res, req.session.remember)

    return res.status(200).json({ message: "Your other devices have been signed out", success: true })
}
