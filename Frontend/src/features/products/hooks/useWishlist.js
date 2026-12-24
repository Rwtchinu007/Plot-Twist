import { useDispatch, useSelector } from "react-redux"
import { addToWishlist, getWishlist, removeFromWishlist } from "../../account/service/account.api"
import { setWishlist, toggleWishlist } from "../state/wishlist.slice"

// The heart on one product card. Signed-in users keep their wishlist on their account, guests in this browser.
export const useWishlist = (cardId) => {
    const dispatch = useDispatch()
    const isSignedIn = useSelector(state => Boolean(state.auth.user))
    const isSaved = useSelector(state => state.wishlist.ids.includes(cardId))

    async function handleToggleWishlist() {
        dispatch(toggleWishlist(cardId)) // show it right away
        if (!isSignedIn) return

        try {
            await (isSaved ? removeFromWishlist(cardId) : addToWishlist([ cardId ]))
        } catch (error) {
            dispatch(toggleWishlist(cardId)) // it was not saved, so put it back
            console.error(error)
        }
    }

    return { isSaved, handleToggleWishlist }
}

// After sign in: adds what was saved as a guest to the account, then shows the account's list
export const useSyncWishlist = () => {
    const dispatch = useDispatch()
    const { ids, synced } = useSelector(state => state.wishlist)

    return async function handleSyncWishlist() {
        const guestIds = synced ? [] : ids.filter(id => /^[a-f\d]{24}(:|$)/.test(id))
        const data = await (guestIds.length ? addToWishlist(guestIds) : getWishlist())
        dispatch(setWishlist({ ids: data.ids, synced: true }))
    }
}
