import axios from "axios";

const cartAPIInstance = axios.create({
  baseURL: "http://localhost:5000/api/cart",
  withCredentials: true,
});

export const addItem = async ({ productId, variantId }) => {
  const response = cartAPIInstance.post(`/add/${productId}/${variantId}`, {
    quantity: 1,
  });
  return response.data;
};
