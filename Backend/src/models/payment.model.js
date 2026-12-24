import mongoose from "mongoose";
import priceSchema from "./price.schema.js";


const paymentSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: [ "pending", "paid", "failed" ],
        default: "pending"
    },
    deliveryStatus: {
        type: String,
        enum: [ "processing", "shipped", "delivered", "cancelled" ],
        default: "processing"
    },
    checkedAt: Date, // when Razorpay was last asked about this order
    isOversold: Boolean, // paid, but the stock ran out while the payment window was open
    // A copy, so later changes to the address book don't change old orders
    address: {
        fullname: String,
        phone: String,
        line1: String,
        line2: String,
        city: String,
        state: String,
        pincode: String
    },
    price: {
        type: priceSchema,
        required: true
    },
    shipping: Number, // already part of the price; missing on older orders
    razorpay: {
        orderId: String,
        paymentId: String,
        signature: String
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    orderItems: [
        {
            title: String,
            productId: mongoose.Schema.Types.ObjectId,
            variantId: mongoose.Schema.Types.ObjectId,
            quantity: Number,
            images: [ { url: String } ],
            description: String,
            attributes: { type: Map, of: String }, // { Color: "Black", Size: "M" }
            price: priceSchema
        }
    ]
})


paymentSchema.index({ user: 1 })
paymentSchema.index({ "razorpay.orderId": 1 })

const paymentModel = mongoose.model("payment", paymentSchema)

export default paymentModel;