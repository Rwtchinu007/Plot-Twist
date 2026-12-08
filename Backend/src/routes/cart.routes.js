import express from "express";
import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} from "../controllers/cart.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  validateAddToCart,
  validateUpdateCartItem,
  validateCartItemId,
  validateMergeCart,
} from "../validators/cart.validator.js";

const router = express.Router();

/**
 * @route GET /api/cart
 * @desc Get the current user's cart (empty items when they have none)
 * @access Private
 */
router.get("/", authenticateUser, getCart);

/**
 * @route POST /api/cart/add/:productId/:variantId?
 * @desc Add a product (optionally a specific variant) to the cart
 * @access Private
 * @argument quantity - body, optional, default 1
 */
router.post("/add/:productId", authenticateUser, validateAddToCart, addToCart);
router.post("/add/:productId/:variantId", authenticateUser, validateAddToCart, addToCart);

/**
 * @route PATCH /api/cart/items/:itemId
 * @desc Change a line's quantity and/or variant
 * @access Private
 */
router.patch("/items/:itemId", authenticateUser, validateUpdateCartItem, updateCartItem);

/**
 * @route DELETE /api/cart/items/:itemId
 * @desc Remove a line from the cart
 * @access Private
 */
router.delete("/items/:itemId", authenticateUser, validateCartItemId, removeCartItem);

/**
 * @route DELETE /api/cart
 * @desc Remove every line from the cart
 * @access Private
 */
router.delete("/", authenticateUser, clearCart);

/**
 * @route POST /api/cart/merge
 * @desc Merge a guest cart into the logged-in user's cart
 * @access Private
 */
router.post("/merge", authenticateUser, validateMergeCart, mergeCart);

export default router;
