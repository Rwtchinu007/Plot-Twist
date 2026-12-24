import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { limitCheckout } from '../middlewares/rateLimit.middleware.js';
import { validateAddToCart, validateCartItem, validateCreateOrder, validateVerifyOrder } from '../validator/cart.validator.js';
import { addToCart, createOrderController, decrementCartItemQuantity, getCart, incrementCartItemQuantity, removeCartItem, verifyOrderController } from '../controllers/cart.controller.js';


const router = express.Router();


/**
 * @route POST /api/cart/add/:productId/:variantId
 * @desc Add item to cart
 * @access Private
 * @argument productId - ID of the product to add
 * @argument variantId - ID of the variant to add
 * @argument quantity - Quantity of the item to add (optional, default: 1)
 */
router.post("/add/:productId/:variantId", authenticateUser, validateAddToCart, addToCart)



/**
 * @route GET /api/cart
 * @desc Get user's cart
 * @access Private
 */
router.get('/', authenticateUser, getCart)


/**
 * @route PATCH /api/cart/quantity/increment/:productId/:variantId
 * @desc Increment item quantity in cart by one
 * @access Private
 * @argument productId - ID of the product to update
 * @argument variantId - ID of the variant to update
 */
router.patch("/quantity/increment/:productId/:variantId", authenticateUser, validateCartItem, incrementCartItemQuantity)


/**
 * @route PATCH /api/cart/quantity/decrement/:productId/:variantId
 * @desc Decrement item quantity in cart by one, but not below one
 * @access Private
 */
router.patch("/quantity/decrement/:productId/:variantId", authenticateUser, validateCartItem, decrementCartItemQuantity)


/**
 * @route DELETE /api/cart/items/:productId/:variantId
 * @desc Remove an item from the cart
 * @access Private
 */
router.delete("/items/:productId/:variantId", authenticateUser, validateCartItem, removeCartItem)


/**
 * @route POST /api/cart/payment/create/order
 * @desc Start a payment for everything in the cart
 * @access Private
 * @argument addressId - Saved address to deliver to (optional, default: the default address)
 */
router.post("/payment/create/order", authenticateUser, limitCheckout, validateCreateOrder, createOrderController)


router.post("/payment/verify/order", authenticateUser, validateVerifyOrder, verifyOrderController)

export default router;