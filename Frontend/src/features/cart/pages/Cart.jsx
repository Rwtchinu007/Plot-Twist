import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { primaryButton, textButton } from '../../Shared/styles'
import LoadState from '../../account/components/LoadState'
import ProductCarousel from '../../products/components/ProductCarousel'
import { useProduct } from '../../products/hooks/useProduct'
import { getFeaturedRow } from '../../products/homePicks'
import { getCartSuggestions } from '../../products/relatedProducts'
import CartItem from '../components/CartItem'
import CheckoutSummary from '../components/CheckoutSummary'
import { useCart } from '../hook/useCart'
import { useCheckout } from '../hook/useCheckout'

const Cart = () => {
    const cart = useSelector(state => state.cart)
    const products = useSelector(state => state.product.products)
    const { handleGetCart } = useCart()
    const { handleGetAllProducts } = useProduct()
    const checkout = useCheckout()
    const [ error, setError ] = useState('')

    const load = () => {
        setError('')
        handleGetCart().catch(() => setError('We could not load your cart. Please try again.'))
    }

    useEffect(() => {
        load()
        // The suggestions need the catalogue, which is missing when the cart is opened directly
        if (products.length === 0) handleGetAllProducts().catch(console.error)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const { items } = cart
    const count = items.reduce((total, item) => total + item.quantity, 0)
    const isEmpty = cart.isLoaded && items.length === 0
    const suggestions = getCartSuggestions(products, items.map(item => item.product))

    return (
        <main className="min-h-[75vh] bg-porcelain font-sans text-obsidian">
            <div className="px-4 pt-8 sm:px-6 lg:pt-12">
                {isEmpty ? (
                    <div className="py-16 text-center lg:py-24">
                        <h1 className="font-display text-3xl tracking-[-0.01em] lg:text-4xl">Your cart is empty</h1>
                        <p className="mt-3 text-sm text-ash">Items you add to your cart will appear here.</p>
                        <Link to="/shop" className={`${primaryButton} mt-7`}>Continue shopping</Link>
                    </div>
                ) : (
                    <>
                        <header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 lg:mb-8">
                            <h1 className="font-display text-3xl tracking-[-0.01em] lg:text-4xl">
                                Shopping Cart {count > 0 && <span className="ml-1 font-sans text-sm tracking-normal text-ash">{count} {count === 1 ? 'item' : 'items'}</span>}
                            </h1>
                            <Link to="/shop" className={textButton}>Continue shopping</Link>
                        </header>

                        {!cart.isLoaded ? <LoadState error={error} onRetry={load} /> : (
                            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-12 xl:gap-16">
                                <div>
                                    {/* The same columns as CartItem */}
                                    <div aria-hidden="true" className="hidden grid-cols-[7rem_minmax(0,1fr)_8rem_6.5rem] gap-x-6 border-b border-obsidian/15 pb-3 text-[13px] text-ash sm:grid">
                                        <span className="col-span-2">Product</span>
                                        <span className="text-center">Quantity</span>
                                        <span className="text-right">Total</span>
                                    </div>
                                    <ul className="border-t border-obsidian/15 sm:border-t-0">
                                        {items.map(item => <CartItem key={item._id} item={item} disabled={checkout.step !== 'idle'} />)}
                                    </ul>
                                </div>
                                <div className="mt-8 lg:sticky lg:top-24 lg:mt-0">
                                    <CheckoutSummary cart={cart} step={checkout.step} message={checkout.message} needsVerification={checkout.needsVerification} onCheckout={checkout.handleCheckout} />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {isEmpty
                ? <ProductCarousel {...getFeaturedRow(products, [])} className="pb-14 pt-6 lg:pb-20" />
                : cart.isLoaded && <ProductCarousel title="You may also like" products={suggestions} className="pb-14 pt-16 lg:pb-20 lg:pt-24" />}
        </main>
    )
}

export default Cart
