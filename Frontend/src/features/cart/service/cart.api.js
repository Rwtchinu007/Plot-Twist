import { apiClient } from "../../../App/api.client";

// All endpoints require a logged-in user; guests are handled locally (see cart.thunks.js).
// Every mutation responds with the full populated cart: { success, message, cart }.

export const fetchCart = async () => {
  const { data } = await apiClient.get("/cart");
  return data.cart;
};

export const addItem = async ({ productId, variantId, quantity = 1 }) => {
  const path = variantId ? `/cart/add/${productId}/${variantId}` : `/cart/add/${productId}`;
  const { data } = await apiClient.post(path, { quantity });
  return data.cart;
};

export const updateItem = async (itemId, changes) => {
  const { data } = await apiClient.patch(`/cart/items/${itemId}`, changes);
  return data.cart;
};

export const removeItem = async (itemId) => {
  const { data } = await apiClient.delete(`/cart/items/${itemId}`);
  return data.cart;
};

export const clearCart = async () => {
  const { data } = await apiClient.delete("/cart");
  return data.cart;
};

export const mergeCart = async (items) => {
  const { data } = await apiClient.post("/cart/merge", { items });
  return data.cart;
};
