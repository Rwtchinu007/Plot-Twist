import axios from "axios";

const productApiInstance = axios.create({
    baseURL: "/api/products",
    withCredentials: true,
})

export async function createProduct(formData) {
    const response = await productApiInstance.post("/", formData)

    return response.data
}

export async function getSellerProduct() {
    const response = await productApiInstance.get("/seller")
    return response.data
}

export async function getAllProducts() {
    const response = await productApiInstance.get("/")
    return response.data
}

export async function getProductById(productId) {
    const response = await productApiInstance.get(`/detail/${productId}`)
    return response.data
}

// Changes the title, description, prices and photos: { title, description, priceAmount, mrp, keepImages, newFiles }
export async function updateProduct(productId, { newFiles = [], ...fields }) {
    const formData = new FormData()
    Object.entries(fields).forEach(([ name, value ]) => formData.append(name, value))
    newFiles.forEach(file => formData.append("images", file))

    const response = await productApiInstance.patch(`/${productId}`, formData)
    return response.data
}

export async function deleteProduct(productId) {
    const response = await productApiInstance.delete(`/${productId}`)
    return response.data
}

// Changes the stock, price or SKU of many variants: [ { variantId, stock, price, sku } ]
export async function updateVariants(productId, updates) {
    const response = await productApiInstance.patch(`/${productId}/variants`, { updates })
    return response.data
}

// Changes one variant, including its photos
export async function updateVariant(productId, variantId, { newFiles = [], ...fields }) {
    const formData = new FormData()
    Object.entries(fields).forEach(([ name, value ]) => formData.append(name, value))
    newFiles.forEach(file => formData.append("images", file))

    const response = await productApiInstance.patch(`/${productId}/variants/${variantId}`, formData)
    return response.data
}

// "photoGroups" holds one list of files per new color. A variant points to its list with "photoGroup"
export async function createVariants(productId, variants, photoGroups = []) {
    const formData = new FormData()
    formData.append("variants", JSON.stringify(variants))
    photoGroups.forEach((files, index) => files.forEach(file => formData.append(`images-${index}`, file)))

    const response = await productApiInstance.post(`/${productId}/variants/bulk`, formData)
    return response.data
}
