import { param, body } from "express-validator";
import { validateRequest } from "./validateRequest.js";

export const validateCartItem = [
    param("productId").isMongoId().withMessage("Invalid product ID"),
    param("variantId").isMongoId().withMessage("Invalid variant ID"),
    validateRequest
]

export const validateAddToCart = [
    param("productId").isMongoId().withMessage("Invalid product ID"),
    param("variantId").isMongoId().withMessage("Invalid variant ID"),
    body("quantity").optional().isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
    validateRequest
]

export const validateCreateOrder = [
    body("addressId").optional().isString().isMongoId().withMessage("Invalid address ID"),
    validateRequest
]

export const validateVerifyOrder = [
    body([ "razorpay_order_id", "razorpay_payment_id", "razorpay_signature" ])
        .isString().notEmpty().withMessage("Payment details are missing"),
    validateRequest
]
