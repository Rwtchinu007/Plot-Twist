import * as api from "../service/product.api"
import { useDispatch, useStore } from "react-redux"
import { markProductsOld, removeSellerProduct, setSellerProducts, setProducts, setProductsStatus } from "../state/product.slice"

const FRESH_FOR = 60 * 1000 // one minute
const RETRY_AFTER = [ 500, 1500 ] // milliseconds; for a lost connection or a server that is restarting

let listRequest = null // shared, so components that ask at the same time cause one download

async function fetchProducts(attempt = 0) {
    try {
        return (await api.getAllProducts()).products
    } catch (error) {
        const canRetry = !error.response || error.response.status >= 500
        if (!canRetry || attempt >= RETRY_AFTER.length) throw error
        await new Promise(resolve => setTimeout(resolve, RETRY_AFTER[ attempt ]))
        return fetchProducts(attempt + 1)
    }
}

export const useProduct = () => {

    const dispatch = useDispatch()
    const store = useStore()

    async function handleGetSellerProduct() {
        const data = await api.getSellerProduct()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    // Pages share one list. It is only fetched again when it is older than a minute,
    // and the old list stays on screen meanwhile.
    async function handleGetAllProducts() {
        if (Date.now() - store.getState().product.loadedAt < FRESH_FOR) return

        dispatch(setProductsStatus("loading"))
        try {
            listRequest = listRequest || fetchProducts()
            dispatch(setProducts(await listRequest))
        } catch (error) {
            dispatch(setProductsStatus("failed"))
            throw error
        } finally {
            listRequest = null
        }
    }

    async function handleGetProductById(productId) {
        const data = await api.getProductById(productId)
        return data.product
    }

    // For everything a seller changes. Answers with the new or updated product
    async function change(request) {
        const data = await request
        dispatch(markProductsOld())
        return data.product
    }

    return {
        handleGetSellerProduct,
        handleGetAllProducts,
        handleGetProductById,
        handleCreateProduct: (formData) => change(api.createProduct(formData)),
        handleUpdateProduct: (productId, changes) => change(api.updateProduct(productId, changes)),
        handleDeleteProduct: async (productId) => {
            await change(api.deleteProduct(productId))
            dispatch(removeSellerProduct(productId))
        },
        handleUpdateVariants: (productId, updates) => change(api.updateVariants(productId, updates)),
        handleUpdateVariant: (productId, variantId, changes) => change(api.updateVariant(productId, variantId, changes)),
        handleCreateVariants: (productId, variants, photoGroups) => change(api.createVariants(productId, variants, photoGroups)),
    }

}
