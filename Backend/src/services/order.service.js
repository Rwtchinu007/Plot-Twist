import mongoose from "mongoose";
import cartModel from "../models/cart.model.js";
import paymentModel from "../models/payment.model.js";
import productModel from "../models/product.model.js";
import { findCartId } from "../dao/cart.dao.js";
import { forgetProductList } from "../dao/product.dao.js";
import { findCapturedPayment } from "./payment.service.js";

// Takes the paid pieces out of the stock and out of the cart
async function completeOrder(payment, session) {
    for (const { productId, variantId, quantity } of payment.orderItems) {
        const sold = await productModel.updateOne(
            { _id: productId, variants: { $elemMatch: { _id: variantId, stock: { $gte: quantity } } } },
            { $inc: { "variants.$.stock": -quantity } },
            { session }
        )

        // Someone else paid for the last ones while this payment window was open.
        // The money is already in, so the order stays paid and is marked for the shop to sort out.
        if (!sold.modifiedCount) {
            payment.isOversold = true
            await productModel.updateOne({ _id: productId, "variants._id": variantId }, { $set: { "variants.$.stock": 0 } }, { session })
        }
    }

    // Anything added to the cart after checkout started stays in it
    const cart = await cartModel.findById(await findCartId(payment.user)).session(session)
    if (cart) {
        for (const { variantId, quantity } of payment.orderItems) {
            const line = cart.items.find(item => item.variant?.equals(variantId))
            if (line) line.quantity -= quantity
        }
        cart.items = cart.items.filter(item => item.quantity > 0)
        await cart.save({ session })
    }

    await payment.save({ session })
}

// Marks an order as paid. The browser, the webhook and the check below can all report the same payment,
// in any order and at the same moment, so only the first one changes anything.
export async function markAsPaid(orderId, { paymentId, signature }) {
    // All or nothing: the order, the stock and the cart change together
    await mongoose.connection.transaction(async (session) => {
        const paid = await paymentModel.findOneAndUpdate(
            { "razorpay.orderId": orderId, status: { $ne: "paid" } },
            { status: "paid", "razorpay.paymentId": paymentId, ...(signature && { "razorpay.signature": signature }) },
            { returnDocument: "after", session }
        )
        if (paid) await completeOrder(paid, session)
    })
    forgetProductList()
}

const DAY = 24 * 60 * 60 * 1000
const MINUTE = 60 * 1000

// Finds payments that went through although the browser never came back, e.g. because it was closed.
// Looks at the newest unfinished orders of a user, each at most once a minute.
export async function recoverPayments(userId) {
    const orders = await paymentModel.find({
        user: userId,
        status: { $ne: "paid" },
        _id: { $gte: mongoose.Types.ObjectId.createFromTime((Date.now() - DAY) / 1000) },
        checkedAt: { $not: { $gt: new Date(Date.now() - MINUTE) } }
    }).sort({ _id: -1 }).limit(3)

    await Promise.all(orders.map(async ({ _id, razorpay }) => {
        await paymentModel.updateOne({ _id }, { checkedAt: new Date() })
        const payment = await findCapturedPayment(razorpay.orderId)
        if (payment) await markAsPaid(razorpay.orderId, { paymentId: payment.id })
    }))
}
