import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";

// Products without variants have no stock field; cap them at a sensible per-order limit
const DEFAULT_MAX_QTY = 10;

const fail = (res, status, message) => res.status(status).json({ message, success: false });

// Every cart response carries the products (with seller name) so the client can render without extra calls
const populated = (query) =>
  query.populate({
    path: "items.product",
    select: "title description images price mrp brand variants seller",
    populate: { path: "seller", select: "fullname" },
  });

const sendCart = async (res, userId, message = "Cart fetched successfully") => {
  const cart = await populated(cartModel.findOne({ user: userId }));
  return res.status(200).json({
    message,
    success: true,
    cart: cart || { user: userId, items: [] },
  });
};

const findVariant = (product, variantId) =>
  variantId ? product.variants.find((v) => v._id.toString() === String(variantId)) : null;

// Stock available for a product/variant line, or null when the product/variant doesn't exist
const stockFor = (product, variantId) => {
  if (!variantId) return product.variants.length ? null : DEFAULT_MAX_QTY;
  const variant = findVariant(product, variantId);
  return variant ? Number(variant.stock) || 0 : null;
};

const unitPrice = (product, variantId) => {
  const variant = findVariant(product, variantId);
  return variant?.price?.amount > 0 ? variant.price : product.price;
};

const sameLine = (item, productId, variantId) =>
  item.product.toString() === String(productId) &&
  String(item.variant || "") === String(variantId || "");

const getOrCreateCart = async (userId) =>
  (await cartModel.findOne({ user: userId })) || cartModel.create({ user: userId });

/**
 * POST /api/cart/add/:productId/:variantId?
 */
export const addToCart = async (req, res) => {
  const { productId, variantId } = req.params;
  const quantity = Number(req.body.quantity) || 1;

  const product = await productModel.findById(productId);
  if (!product) return fail(res, 404, "Product not found");

  const stock = stockFor(product, variantId);
  if (stock === null) return fail(res, 404, "Please choose a valid size/colour for this product");

  const cart = await getOrCreateCart(req.user._id);
  const line = cart.items.find((item) => sameLine(item, productId, variantId));
  const inCart = line?.quantity || 0;

  if (inCart + quantity > stock) {
    const left = Math.max(stock - inCart, 0);
    return fail(res, 400, left
      ? `Only ${left} more can be added — that's all we have in stock.`
      : inCart ? "You already have all available stock in your cart." : "This item is out of stock.");
  }

  if (line) {
    line.quantity += quantity;
  } else {
    cart.items.push({ product: productId, variant: variantId || undefined, quantity, price: unitPrice(product, variantId) });
  }
  await cart.save();

  return sendCart(res, req.user._id, line ? "Product quantity updated in cart" : "Product added to cart");
};

/**
 * GET /api/cart — an empty cart is a valid cart, not a 404
 */
export const getCart = async (req, res) => sendCart(res, req.user._id);

/**
 * PATCH /api/cart/items/:itemId  { quantity?, variantId? }
 * Changes the quantity and/or the variant (size/colour) of a cart line.
 */
export const updateCartItem = async (req, res) => {
  const { itemId } = req.params;
  const cart = await cartModel.findOne({ user: req.user._id });
  const line = cart?.items.id(itemId);
  if (!line) return fail(res, 404, "Item not found in your cart");

  const product = await productModel.findById(line.product);
  if (!product) return fail(res, 404, "This product is no longer available");

  const variantId = req.body.variantId ?? line.variant;
  const quantity = req.body.quantity !== undefined ? Number(req.body.quantity) : line.quantity;

  const stock = stockFor(product, variantId);
  if (stock === null) return fail(res, 404, "That size/colour is no longer available");
  if (quantity > stock) return fail(res, 400, stock ? `Only ${stock} left in stock` : "This option is out of stock");

  const variantChanged = String(variantId || "") !== String(line.variant || "");
  // Switching to a variant that's already in the cart: fold this line into that one
  const twin = variantChanged && cart.items.find((item) => item._id.toString() !== itemId && sameLine(item, line.product, variantId));
  if (twin) {
    if (twin.quantity + quantity > stock) return fail(res, 400, `Only ${stock} left in that option`);
    twin.quantity += quantity;
    line.deleteOne();
  } else {
    line.quantity = quantity;
    if (variantChanged) {
      line.variant = variantId;
      line.price = unitPrice(product, variantId);
    }
  }
  await cart.save();

  return sendCart(res, req.user._id, "Cart updated");
};

/**
 * DELETE /api/cart/items/:itemId
 */
export const removeCartItem = async (req, res) => {
  await cartModel.updateOne({ user: req.user._id }, { $pull: { items: { _id: req.params.itemId } } });
  return sendCart(res, req.user._id, "Item removed from cart");
};

/**
 * DELETE /api/cart
 */
export const clearCart = async (req, res) => {
  await cartModel.updateOne({ user: req.user._id }, { $set: { items: [] } });
  return sendCart(res, req.user._id, "Cart cleared");
};

/**
 * POST /api/cart/merge  { items: [{ productId, variantId?, quantity }] }
 * Folds a guest (localStorage) cart into the user's cart after login. Quantities are
 * clamped to available stock and unknown products are skipped rather than failing the merge.
 */
export const mergeCart = async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  const cart = await getOrCreateCart(req.user._id);

  const products = await productModel.find({ _id: { $in: incoming.map((i) => i.productId) } });
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  for (const { productId, variantId, quantity } of incoming) {
    const product = byId.get(String(productId));
    if (!product) continue;
    const stock = stockFor(product, variantId);
    if (!stock) continue;

    const line = cart.items.find((item) => sameLine(item, productId, variantId));
    const wanted = Math.max(1, Number(quantity) || 1);
    if (line) {
      line.quantity = Math.min(stock, Math.max(line.quantity, wanted));
    } else {
      cart.items.push({ product: productId, variant: variantId || undefined, quantity: Math.min(stock, wanted), price: unitPrice(product, variantId) });
    }
  }
  await cart.save();

  return sendCart(res, req.user._id, "Cart merged");
};
