import { body, param } from "express-validator";
import { validateRequest } from "./validateRequest.js";

const phone = (field) => body(field)
    .isString().matches(/^\d{10}$/).withMessage("Phone number must have 10 digits")

const text = (field, name, max) => body(field)
    .isString().withMessage(`${name} is required`)
    .trim().notEmpty().withMessage(`${name} is required`)
    .isLength({ max }).withMessage(`${name} is too long`)

const optionalText = (field, name, max) => body(field)
    .optional().isString().trim().isLength({ max }).withMessage(`${name} is too long`)

export const validateProfile = [
    text("fullname", "Full name", 80).isLength({ min: 3 }).withMessage("Full name must be at least 3 characters long"),
    body("email").isString().trim().isEmail().withMessage("Enter a valid email address"),
    phone("contact").optional({ values: "falsy" }),
    body("currentPassword").optional().isString(),
    validateRequest
]

export const validateAddress = [
    optionalText("label", "Label", 20),
    text("fullname", "Full name", 80),
    phone("phone"),
    text("line1", "Address", 120),
    optionalText("line2", "Address line 2", 120),
    text("city", "City", 60),
    text("state", "State", 60),
    body("pincode").isString().matches(/^\d{6}$/).withMessage("PIN code must have 6 digits"),
    body("isDefault").optional().isBoolean({ strict: true }).withMessage("isDefault must be true or false"),
    validateRequest
]

export const validateAddressId = [
    param("addressId").isMongoId().withMessage("Invalid address ID"),
    validateRequest
]

export const validateWishlist = [
    body("ids").isArray({ max: 500 }).withMessage("ids must be a list"),
    body("ids.*").isString().matches(/^[a-f\d]{24}(:.{1,60})?$/i).withMessage("Invalid saved product"),
    validateRequest
]

const newPassword = () => body("newPassword")
    .isString().isLength({ min: 8 }).withMessage("New password must be at least 8 characters long")
    // bcrypt ignores everything after 72 bytes
    .custom(value => Buffer.byteLength(value) <= 72).withMessage("New password is too long")

export const validatePassword = [
    body("currentPassword").optional().isString(),
    newPassword(),
    validateRequest
]

export const validateForgotPassword = [
    body("email").isString().trim().isEmail().withMessage("Enter a valid email address"),
    validateRequest
]

const token = () => body("token")
    .isString().matches(/^[a-f\d]{64}$/).withMessage("This link is not complete. Open it from the email again.")

export const validateToken = [
    token(),
    validateRequest
]

export const validateResetPassword = [
    token(),
    newPassword(),
    validateRequest
]
