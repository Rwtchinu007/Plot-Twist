import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router'
import { logout } from '../service/auth.api'
import { setError, signOut } from '../state/auth.slice'
import { clearCart } from '../../cart/state/cart.slice'
import { setSellerProducts } from '../../products/state/product.slice'
import { setWishlist } from '../../products/state/wishlist.slice'

export const useLogout = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [ isLoggingOut, setIsLoggingOut ] = useState(false)

    async function handleLogout() {
        dispatch(setError(null))
        setIsLoggingOut(true)
        try {
            // Leave the page first. If it asks about unsaved changes, stay signed in until that is answered
            await navigate('/')
            if (window.location.pathname !== '/') return

            await logout()
            dispatch(signOut())
            // Nothing of this account stays behind for the next person on this device
            dispatch(clearCart())
            dispatch(setWishlist({ ids: [], synced: false }))
            dispatch(setSellerProducts([]))
        } catch {
            dispatch(setError('We could not sign you out. Check your connection and try again.'))
        } finally {
            setIsLoggingOut(false)
        }
    }

    return { handleLogout, isLoggingOut }
}
