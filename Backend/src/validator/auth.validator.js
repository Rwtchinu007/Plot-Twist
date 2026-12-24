import { body } from "express-validator";
import { validateRequest } from "./validateRequest.js";

export const validateRegisterUser = [
    body("email")
        .isString().isEmail().withMessage("Invalid email format"),
    body("contact")
        .isString().withMessage("Contact is required")
        .matches(/^\d{10}$/).withMessage("Contact must be a 10-digit number"),
    body("password")
        .isString().isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
        .custom(value => Buffer.byteLength(value) <= 72).withMessage("Password is too long"),
    body("fullname")
        .isString().withMessage("Full name is required")
        .trim().isLength({ min: 3, max: 80 }).withMessage("Full name must have 3 to 80 characters"),
    body("isSeller")
        .isBoolean().withMessage("isSeller must be a boolean value"),
    validateRequest
]

export const validateLoginUser = [
    body("email")
        .isString().isEmail().withMessage("Invalid email format"),
    body("password")
        .isString().notEmpty().withMessage("Password is required"),
    validateRequest
]