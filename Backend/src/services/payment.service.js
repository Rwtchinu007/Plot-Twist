import Razorpay from "razorpay"
import { validatePaymentVerification, validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils.js";
import { config } from "../config/config.js"

const razorpay = new Razorpay({
    key_id: config.RAZORPAY_KEY_ID,
    key_secret: config.RAZORPAY_KEY_SECRET
})


export const createOrder = async ({ amount, currency = "INR" }) => {
    const options = {
        amount: Math.round(amount * 100), // amount in the smallest currency unit
        currency,
    }

    const order = await razorpay.orders.create(options)

    return order
}

// Asks Razorpay for the finished payment of an order, if there is one
export const findCapturedPayment = async (orderId) => {
    const { items } = await razorpay.orders.fetchPayments(orderId)
    return items.find(payment => payment.status === "captured")
}

export const isPaymentGenuine = ({ orderId, paymentId, signature }) =>
    validatePaymentVerification({ order_id: orderId, payment_id: paymentId }, signature, config.RAZORPAY_KEY_SECRET)

export const isWebhookGenuine = (body, signature) =>
    validateWebhookSignature(body, signature, config.RAZORPAY_WEBHOOK_SECRET)
