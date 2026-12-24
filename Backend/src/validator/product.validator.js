import { body, param } from "express-validator";
import { validateRequest } from "./validateRequest.js";

export const createProductValidator = [
    body("title").isString().trim().isLength({ min: 1, max: 120 }).withMessage("Title must have 1 to 120 characters"),
    body("description").isString().trim().isLength({ min: 1, max: 5000 }).withMessage("Description must have 1 to 5000 characters"),
    body("priceAmount").isFloat({ gt: 0, max: 10000000 }).withMessage("Price must be more than 0"),
    body("priceCurrency").isIn([ "USD", "EUR", "GBP", "JPY", "INR" ]).withMessage("Choose a currency from the list"),
    validateRequest
]

export const validateProductId = [
    param("productId").isMongoId().withMessage("Invalid product ID"),
    validateRequest
]

export const validateProductDetails = [
    body("title").optional().isString().trim().isLength({ min: 1, max: 120 }).withMessage("Title must have 1 to 120 characters"),
    body("description").optional().isString().trim().isLength({ min: 1, max: 5000 }).withMessage("Description must have 1 to 5000 characters"),
    validateRequest
]

export const validateVariantId = [
    param("productId").isMongoId().withMessage("Invalid product ID"),
    param("variantId").isMongoId().withMessage("Invalid variant ID"),
    validateRequest
]

export const validateVariantUpdates = [
    body("updates").isArray({ min: 1, max: 500 }).withMessage("There is nothing to update"),
    body("updates.*.variantId").isString().isMongoId().withMessage("Invalid variant ID"),
    validateRequest
]
