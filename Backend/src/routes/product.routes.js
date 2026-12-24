import express from 'express';
import { authenticateSeller } from '../middlewares/auth.middleware.js';
import { createProduct, getAllProducts, getSellerProducts, getProductDetails, addProductVariant, addManyVariants, updateManyVariants, updateVariant, updateProduct, deleteProduct } from '../controllers/product.controller.js';
import { uploadAnyPhotos, uploadPhotos } from "../middlewares/upload.middleware.js";
import { createProductValidator, validateProductDetails, validateProductId, validateVariantId, validateVariantUpdates } from '../validator/product.validator.js';


const router = express.Router();


/**
 * @route POST /api/products
 * @description Create a new product
 * @access Private (Seller only)
 */
router.post("/", authenticateSeller, uploadPhotos('images', 7), createProductValidator, createProduct)


/** 
 * @route GET /api/products/seller
 * @description Get all products of the authenticated seller
 * @access Private (Seller only)
 */
router.get("/seller", authenticateSeller, getSellerProducts)


/**
 * @route GET /api/products
 * @description Get all products
 * @access Public
 */
router.get("/", getAllProducts)


/**
 * @route GET /api/products/detail/:id
 * @description Get product details by ID
 * @access Public
 */
router.get("/detail/:id", getProductDetails)


/**
 * @route PATCH /api/products/:productId
 * @description Update the details and photos of a product
 * @access Private (Seller only, own products)
 */
router.patch("/:productId", authenticateSeller, validateProductId, uploadPhotos('images', 7), validateProductDetails, updateProduct)


/**
 * @route DELETE /api/products/:productId
 * @description Delete a product and take it out of every cart
 * @access Private (Seller only, own products)
 */
router.delete("/:productId", authenticateSeller, validateProductId, deleteProduct)


/**
 * @route post /api/products/:productId/variants
 * @description Add a new variant to a product
 * @access Private (Seller only)
 */
router.post("/:productId/variants", authenticateSeller, validateProductId, uploadPhotos('images', 7), addProductVariant)


/**
 * @route POST /api/products/:productId/variants/bulk
 * @description Add many variants at once
 * @access Private (Seller only, own products)
 */
router.post("/:productId/variants/bulk", authenticateSeller, validateProductId, uploadAnyPhotos(), addManyVariants)


/**
 * @route PATCH /api/products/:productId/variants
 * @description Update the stock, price or SKU of many variants
 * @access Private (Seller only, own products)
 */
router.patch("/:productId/variants", authenticateSeller, validateProductId, validateVariantUpdates, updateManyVariants)


/**
 * @route PATCH /api/products/:productId/variants/:variantId
 * @description Update one variant, including its photos
 * @access Private (Seller only, own products)
 */
router.patch("/:productId/variants/:variantId", authenticateSeller, validateVariantId, uploadPhotos('images', 7), updateVariant)

export default router;