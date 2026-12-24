import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";
import { createOrder, isPaymentGenuine, isWebhookGenuine } from "../services/payment.service.js";
import { mustVerify } from "../services/verification.service.js";
import { markAsPaid } from "../services/order.service.js";
import { FREE_SHIPPING_FROM, getShipping } from "../services/shipping.service.js";
import { findCartId, findOrCreateCartId, getCartDetails } from "../dao/cart.dao.js";
import paymentModel from "../models/payment.model.js";
import { config } from "../config/config.js";

const fail = (res, status, message) => res.status(status).json({ message, success: false })

const findVariant = async ({ productId, variantId }) => {
    const product = await productModel.findOne({ _id: productId, "variants._id": variantId })
    return product?.variants.id(variantId)
}

// Finds the cart line of one variant. "quantity" can add a condition, e.g. { $lt: 5 }
const cartLine = (req, cartId, quantity) => ({
    _id: cartId,
    items: {
        $elemMatch: {
            product: req.params.productId,
            variant: req.params.variantId,
            ...(quantity && { quantity })
        }
    }
})

const isInCart = (req, cartId) => cartModel.exists(cartLine(req, cartId))


export const addToCart = async (req, res) => {
    const { productId, variantId } = req.params
    const quantity = Number(req.body?.quantity ?? 1)

    const variant = await findVariant(req.params)
    if (!variant) return fail(res, 404, "Product or variant not found")
    if (!(variant.stock > 0)) return fail(res, 400, "This is out of stock")
    if (quantity > variant.stock) return fail(res, 400, `Only ${variant.stock} left in stock`)

    const cartId = await findOrCreateCartId(req.user._id)

    // The checks are part of the updates, so two quick clicks can't add a line twice or go over the stock
    const added = await cartModel.updateOne({
        _id: cartId,
        items: { $not: { $elemMatch: { product: productId, variant: variantId } } }
    }, {
        $push: { items: { product: productId, variant: variantId, quantity, price: variant.price } }
    })

    if (!added.modifiedCount) {
        const raised = await cartModel.updateOne(cartLine(req, cartId, { $lte: variant.stock - quantity }), { $inc: { "items.$.quantity": quantity } })
        if (!raised.modifiedCount) return fail(res, 400, `Only ${variant.stock} in stock, and they are already in your cart`)
    }

    return res.status(200).json({
        message: "Product added to cart successfully",
        success: true
    })
}

export const getCart = async (req, res) => {
    const user = req.user

    const cart = await getCartDetails(user._id)

    return res.status(200).json({
        message: "Cart fetched successfully",
        success: true,
        // "totalPrice" is for the items only; shipping comes on top
        cart: cart
            ? { ...cart, shipping: getShipping(cart.totalPrice, cart.currency), freeShippingFrom: FREE_SHIPPING_FROM }
            : { items: [] } // empty, or everything in it is no longer sold
    })
}

export const incrementCartItemQuantity = async (req, res) => {
    const variant = await findVariant(req.params)
    if (!variant) return fail(res, 404, "Product or variant not found")

    const cartId = await findCartId(req.user._id)
    const updated = await cartModel.updateOne(cartLine(req, cartId, { $lt: variant.stock }), { $inc: { "items.$.quantity": 1 } })

    if (!updated.modifiedCount) {
        if (!await isInCart(req, cartId)) return fail(res, 404, "This is no longer in your cart")
        return fail(res, 400, variant.stock > 0 ? `Only ${variant.stock} left in stock` : "This is out of stock")
    }

    return res.status(200).json({
        message: "Cart item quantity incremented successfully",
        success: true
    })
}

// Stops at one; removing the item is a separate step
export const decrementCartItemQuantity = async (req, res) => {
    const cartId = await findCartId(req.user._id)
    const updated = await cartModel.updateOne(cartLine(req, cartId, { $gt: 1 }), { $inc: { "items.$.quantity": -1 } })

    if (!updated.modifiedCount && !await isInCart(req, cartId)) return fail(res, 404, "This is no longer in your cart")

    return res.status(200).json({
        message: "Cart item quantity decremented successfully",
        success: true
    })
}

export const removeCartItem = async (req, res) => {
    const { productId, variantId } = req.params

    await cartModel.updateMany({ user: req.user._id }, { $pull: { items: { product: productId, variant: variantId } } })

    return res.status(200).json({
        message: "Item removed from cart",
        success: true
    })
}

export const createOrderController = async (req, res) => {
    const cart = await getCartDetails(req.user._id)
    if (!cart) return fail(res, 400, "Your cart is empty")

    if (mustVerify(req.user)) return fail(res, 403, "Confirm your email before you check out. The link is in your inbox.")

    const { addressId } = req.body || {}
    const address = req.user.addresses.find(address => addressId ? address.id === addressId : address.isDefault)
    if (!address) return fail(res, 400, "Choose a delivery address first")

    const short = cart.items.find(({ quantity, product }) => quantity > (product.variants.stock || 0))
    if (short) {
        const { title, variants: { stock } } = short.product
        return fail(res, 409, stock > 0 ? `Only ${stock} of ${title} left in stock` : `${title} is out of stock`)
    }

    // One payment can only be in one currency
    if (cart.items.some(({ product }) => product.variants.price.currency !== cart.currency)) {
        return fail(res, 400, "Pieces in different currencies must be ordered separately")
    }

    const shipping = getShipping(cart.totalPrice, cart.currency)
    const amount = cart.totalPrice + shipping
    const order = await createOrder({ amount, currency: cart.currency })

    await paymentModel.create({
        user: req.user._id,
        address: address.toObject(),
        razorpay: {
            orderId: order.id,
        },
        price: {
            amount,
            currency: cart.currency
        },
        shipping,
        orderItems: cart.items.map(item => ({
            title: item.product.title,
            productId: item.product._id,
            variantId: item.variant,
            quantity: item.quantity,
            images: item.product.variants.images?.length ? item.product.variants.images : item.product.images,
            description: item.product.description,
            attributes: item.product.variants.attributes,
            price: item.product.variants.price
        }))
    })

    return res.status(200).json({
        message: "Order created successfully",
        success: true,
        order,
        key: config.RAZORPAY_KEY_ID // the public half; the browser needs it to open the payment window
    })
}

export const verifyOrderController = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body

    const payment = await paymentModel.findOne({
        "razorpay.orderId": razorpay_order_id,
        user: req.user._id
    })

    if (!payment) return fail(res, 400, "Payment not found")

    if (!isPaymentGenuine({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature })) {
        await paymentModel.updateOne({ _id: payment._id, status: "pending" }, { status: "failed" })
        return fail(res, 400, "Payment verification failed")
    }

    await markAsPaid(razorpay_order_id, { paymentId: razorpay_payment_id, signature: razorpay_signature })

    return res.status(200).json({
        message: "Payment verified successfully",
        success: true
    })
}

// Razorpay calls this itself after a payment, also when the customer has closed the browser
export const paymentWebhook = async (req, res) => {
    if (!config.RAZORPAY_WEBHOOK_SECRET) return fail(res, 503, "The webhook is not set up")

    const signature = req.get("x-razorpay-signature")
    if (!signature || !Buffer.isBuffer(req.body) || !isWebhookGenuine(req.body.toString(), signature)) {
        return fail(res, 400, "Invalid signature")
    }

    const { event, payload } = JSON.parse(req.body)
    const payment = payload?.payment?.entity
    if (event === "payment.captured" && payment?.order_id) await markAsPaid(payment.order_id, { paymentId: payment.id })

    // Other events don't matter here. Without this answer Razorpay would keep sending them
    return res.status(200).json({ success: true })
}
