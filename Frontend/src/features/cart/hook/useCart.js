import * as api from "../service/cart.api"
import { useDispatch } from "react-redux"
import { setCart } from "../state/cart.slice"

let latestRequest = 0
let opening = null

export const useCart = () => {

    const dispatch = useDispatch()

    async function load() {
        const request = ++latestRequest
        const data = await api.getCart()
        // A slow, older answer must not replace a newer one
        if (request === latestRequest) dispatch(setCart(data.cart))
    }

    // The navbar and the cart page both ask when the page opens, which only needs one request
    async function handleGetCart() {
        opening = opening || load().finally(() => { opening = null })
        await opening
    }

    // Makes a change, then loads the cart again so the count, stock and total are right.
    // Also after a refused change: the stock on the page was probably out of date.
    async function change(request) {
        try {
            return await request
        } finally {
            await load()
        }
    }

    return {
        handleGetCart,
        handleAddItem: (item) => change(api.addItem(item)),
        handleIncrementCartItem: (item) => change(api.incrementCartItem(item)),
        handleDecrementCartItem: (item) => change(api.decrementCartItem(item)),
        handleRemoveCartItem: (item) => change(api.removeCartItem(item)),
        handleCreateCartOrder: api.createCartOrder,
        handleVerifyCartOrder: api.verifyCartOrder
    }

}
