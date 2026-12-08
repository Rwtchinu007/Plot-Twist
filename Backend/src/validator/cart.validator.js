import { param, body, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array(), success: false });
  }
  next();
};

export const validateAddToCart = [
  param("productId").isMongoId().withMessage("Invalid product ID"),
  param("variantId").optional().isMongoId().withMessage("Invalid variant ID"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer")
    .toInt(),
  validateRequest,
];

export const validateUpdateCartItem = [
  param("itemId").isMongoId().withMessage("Invalid cart item ID"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer")
    .toInt(),
  body("variantId").optional().isMongoId().withMessage("Invalid variant ID"),
  validateRequest,
];

export const validateCartItemId = [
  param("itemId").isMongoId().withMessage("Invalid cart item ID"),
  validateRequest,
];

export const validateMergeCart = [
  body("items").isArray({ max: 50 }).withMessage("items must be an array"),
  body("items.*.productId").isMongoId().withMessage("Invalid product ID"),
  body("items.*.variantId").optional({ values: "falsy" }).isMongoId().withMessage("Invalid variant ID"),
  body("items.*.quantity").optional().isInt({ min: 1 }).toInt(),
  validateRequest,
];
