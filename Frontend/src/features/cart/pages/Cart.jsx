import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useCart } from '../hook/useCart'
import { Link, useNavigate } from 'react-router'
import { useRazorpay } from "react-razorpay";
import { formatPrice } from '../../Shared/formatPrice'

/* ─── Inline styles & tokens matching the "Avenue Montaigne" design system ─── */
const tokens = {
    surface: 'var(--color-porcelain)',
    surfaceLow: 'var(--color-porcelain-light)',
    surfaceLowest: 'var(--color-porcelain-light)',
    surfaceHigh: 'var(--color-porcelain-light)',
    surfaceHighest: 'var(--color-porcelain-dark)',
    onSurface: 'var(--color-obsidian)',
    onSurfaceVariant: 'var(--color-ash)',
    secondary: 'var(--color-ash)',
    muted: 'var(--color-ash)',
    primary: 'var(--color-obsidian)',
    primaryDark: 'var(--color-obsidian)',
    outlineVariant: 'var(--color-porcelain-dark)',
    outline: 'var(--color-ash)',
}

const Cart = () => {
    const cart = useSelector(state => state.cart)
    const { handleGetCart, handleIncrementCartItem, handleCreateCartOrder, handleVerifyCartOrder } = useCart()
    const navigate = useNavigate()
    const { error, isLoading, Razorpay } = useRazorpay();
    const user = useSelector(state => state.user)

    /* Local quantity state — key: cartItem._id, value: number */
    const [ quantities, setQuantities ] = useState({})

    useEffect(() => {
        handleGetCart()
    }, [])


    const changeQty = (id, delta) => {
        setQuantities(prev => ({
            ...prev,
            [ id ]: Math.max(1, (prev[ id ] ?? 1) + delta),
        }))
    }
    /* ─── Helpers ─── */
    const getVariantDetails = (product, variantId) => {
        if (!product?.variants || !variantId) return null
        return product.variants
    }

    const getDisplayImage = (product, variant) => {
        if (variant?.images?.length) return variant.images[ 0 ].url
        if (product?.images?.length) return product.images[ 0 ].url
        return null
    }

    const formatCurrency = (amount, currency = 'INR') =>
        formatPrice(Number(amount), currency)


    async function handleCheckout() {
        const order = await handleCreateCartOrder()
        console.log(order)


        const options = {
            key: "rzp_test_UEiykRnvkk7Ls2",
            amount: order.amount, // Amount in paise
            currency: order.currency,
            name: "Plot Twist",
            description: "Test Transaction",
            order_id: order.id, // Generate order_id on server
            handler: async (response) => {

                const isValid = await handleVerifyCartOrder(response)

                if (isValid) {
                    navigate(`/order-success?order_id=${response?.razorpay_order_id}`)
                }
            },
            prefill: {
                name: user?.fullname,
                email: user?.email,
                contact: user?.contact,
            },
            theme: {
                color: '#262628', // Razorpay needs a plain hex colour
            },
        };

        const razorpayInstance = new Razorpay(options);
        razorpayInstance.open();
    }

    /* ─── Empty state ─── */
    if (!cart?.items?.length) {
        return (
            <>
                <div
                    className="min-h-screen flex flex-col"
                    style={{ backgroundColor: tokens.surface, fontFamily: 'var(--font-sans)' }}
                >
                    {/* Nav */}
                    <nav
                        className="px-8 lg:px-16 xl:px-24 pt-10 pb-6 flex items-center justify-between"
                        style={{ borderBottom: `1px solid ${tokens.surfaceHighest}` }}
                    >
                        <button
                            onClick={() => navigate(-1)}
                            className="text-[13px] font-medium transition-colors hover:opacity-70"
                            style={{ color: tokens.secondary }}
                        >
                            Return to Archive
                        </button>
                    </nav>

                    <div className="flex-1 flex flex-col items-center justify-center gap-6 pb-24 px-8">
                        <p
                            className="text-3xl leading-tight tracking-[-0.01em]"
                            style={{ fontFamily: 'var(--font-display)', color: tokens.onSurface }}
                        >
                            Your selection is empty.
                        </p>
                        <p
                            className="text-[13px]"
                            style={{ color: tokens.muted }}
                        >
                            Curate your collection
                        </p>
                        <Link
                            to="/"
                            className="mt-4 px-10 py-4 text-[13px] font-medium transition-all duration-300"
                            style={{
                                backgroundColor: tokens.onSurface,
                                color: tokens.surface,
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.backgroundColor = 'var(--color-porcelain-dark)'
                                e.currentTarget.style.color = tokens.onSurface
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.backgroundColor = tokens.onSurface
                                e.currentTarget.style.color = tokens.surface
                            }}
                        >
                            Explore the Archive
                        </Link>
                    </div>
                </div>
            </>
        )
    }

    return (
        <>

            <div
                className="min-h-screen pb-24 selection:bg-obsidian/20"
                style={{ backgroundColor: tokens.surface, fontFamily: 'var(--font-sans)' }}
            >


                {/* ── Main Content ── */}
                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">

                        {/* ═══════════════════════════════════════════════
                            LEFT COLUMN — Cart Items (65%)
                        ═══════════════════════════════════════════════ */}
                        <div className="w-full lg:w-[65%]">
                            {/* Heading */}
                            <div className="mb-10">
                                <h1
                                    className="leading-[1.05] mb-2"
                                    style={{
                                        fontFamily: 'var(--font-display)',
                                        color: tokens.onSurface,
                                        fontSize: '2rem',
                                    }}
                                >
                                    Your Selection
                                </h1>
                                <p
                                    className="text-[13px] font-medium"
                                    style={{ color: tokens.muted }}
                                >
                                    {cart?.items?.length} {cart?.items?.length === 1 ? 'piece' : 'pieces'}
                                </p>
                            </div>

                            {/* ── Cart Item List ── */}
                            <div className="flex flex-col gap-6">
                                {cart.items.map(item => {
                                    const { product, variant: variantId, price, product: { _id } } = item
                                    const variantDetail = getVariantDetails(product, variantId)
                                    const imageUrl = getDisplayImage(product, variantDetail)
                                    const displayPrice = price ?? variantDetail?.price ?? product?.price
                                    const qty = quantities[ _id ] ?? item.quantity ?? 1
                                    const attributes = variantDetail?.attributes ?? {}
                                    const stock = variantDetail?.stock
                                    const variantPrice = variantDetail?.price


                                    return (
                                        <div
                                            key={_id}
                                            className="flex gap-6 md:gap-8 p-6 md:p-8 transition-all duration-300"
                                            style={{ backgroundColor: tokens.surfaceLow }}
                                        >
                                            {/* Product Image */}
                                            <div
                                                className="flex-shrink-0 overflow-hidden"
                                                style={{
                                                    width: 'clamp(100px, 15vw, 160px)',
                                                    aspectRatio: '4/5',
                                                    backgroundColor: tokens.surfaceHighest,
                                                }}
                                            >
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={product?.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div
                                                        className="w-full h-full flex items-center justify-center"
                                                        style={{ backgroundColor: tokens.surfaceHigh }}
                                                    />
                                                )}
                                            </div>

                                            {/* Product Info */}
                                            <div className="flex-1 flex flex-col justify-between">
                                                <div>
                                                    {/* Title */}
                                                    <h2
                                                        className="leading-tight mb-3"
                                                        style={{
                                                            fontFamily: 'var(--font-display)',
                                                            fontSize: '1.25rem',
                                                            color: tokens.onSurface,
                                                        }}
                                                    >
                                                        {product?.title}
                                                    </h2>

                                                    {/* Variant Attribute Chips */}
                                                    {Object.keys(attributes).length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mb-3">
                                                            {Object.entries(attributes).map(([ key, val ]) => (
                                                                <span
                                                                    key={key}
                                                                    className="px-3 py-1 text-[13px] font-medium"
                                                                    style={{
                                                                        backgroundColor: tokens.primary,
                                                                        color: '#fff',
                                                                    }}
                                                                >
                                                                    {val}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Price */}
                                                    <p
                                                        className="text-[13px] font-medium mb-1"
                                                        style={{ color: tokens.onSurface }}
                                                    >
                                                        {displayPrice
                                                            ? formatCurrency(displayPrice.amount, displayPrice.currency)
                                                            : '—'}
                                                    </p>

                                                    {/* Stock */}
                                                    {stock !== undefined && (
                                                        <p
                                                            className="text-[13px] mb-4"
                                                            style={{ color: tokens.muted }}
                                                        >
                                                            {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                                                        </p>
                                                    )}
                                                    {
                                                        displayPrice && variantPrice && displayPrice.amount !== variantPrice.amount && (
                                                            <>
                                                                {displayPrice.amount > variantPrice.amount
                                                                    ? <p className="text-[13px] mb-4 text-green-800 font-bold" > you will get this at {formatCurrency(variantPrice.amount, variantPrice.currency)} save {Math.abs(variantPrice.amount - displayPrice.amount)}.  </p>
                                                                    : <p className="text-[13px] mb-4 text-red-600 font-bold" > Warning this product will cost you {Math.abs(variantPrice.amount - displayPrice.amount)} more.  </p>
                                                                }
                                                            </>
                                                        )
                                                    }
                                                </div>

                                                {/* Bottom Row: Quantity + Remove */}
                                                <div className="flex items-center justify-between flex-wrap gap-4">
                                                    {/* Quantity Stepper */}
                                                    <div
                                                        className="flex items-center"
                                                        style={{ border: `1px solid ${tokens.outlineVariant}` }}
                                                    >
                                                        <button
                                                            id={`qty-dec-${_id}`}
                                                            onClick={() => changeQty(_id, -1)}
                                                            className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60"
                                                            style={{ color: tokens.onSurface, borderRight: `1px solid ${tokens.outlineVariant}` }}
                                                            aria-label="Decrease quantity"
                                                        >
                                                            −
                                                        </button>
                                                        <span
                                                            className="w-10 text-center text-[11px] tracking-[0.12em] font-medium select-none"
                                                            style={{ color: tokens.onSurface }}
                                                        >
                                                            {qty}
                                                        </span>
                                                        <button
                                                            id={`qty-inc-${_id}`}
                                                            onClick={() => handleIncrementCartItem({ productId: _id, variantId })}
                                                            className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60"
                                                            style={{ color: tokens.onSurface, borderLeft: `1px solid ${tokens.outlineVariant}` }}
                                                            aria-label="Increase quantity"
                                                        >
                                                            +
                                                        </button>
                                                    </div>

                                                    {/* Remove */}
                                                    <button
                                                        id={`remove-${_id}`}
                                                        className="text-[13px] font-medium transition-all duration-200 hover:underline hover:opacity-70"
                                                        style={{ color: tokens.muted }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Policy strip */}
                            <div
                                className="mt-10 pt-8 grid grid-cols-3 gap-4 text-[13px]"
                                style={{ borderTop: `1px solid ${tokens.surfaceHighest}`, color: tokens.muted }}
                            >
                                <div>
                                    <p className="font-medium mb-1" style={{ color: tokens.secondary }}>Shipping</p>
                                    <p>Complimentary over ₹15,000</p>
                                </div>
                                <div>
                                    <p className="font-medium mb-1" style={{ color: tokens.secondary }}>Returns</p>
                                    <p>Within 14 days of delivery</p>
                                </div>
                                <div>
                                    <p className="font-medium mb-1" style={{ color: tokens.secondary }}>Authenticity</p>
                                    <p>100% Guaranteed</p>
                                </div>
                            </div>
                        </div>

                        {/* ═══════════════════════════════════════════════
                            RIGHT COLUMN — Order Summary (35%, Sticky)
                        ═══════════════════════════════════════════════ */}
                        <div className="w-full lg:w-[35%] lg:sticky lg:top-28">
                            <div
                                className="p-8"
                                style={{ backgroundColor: tokens.surfaceLowest, boxShadow: 'none' }}
                            >
                                {/* Heading */}
                                <h2
                                    className="mb-6"
                                    style={{
                                        fontFamily: 'var(--font-display)',
                                        fontSize: '1.5rem',
                                        color: tokens.onSurface,
                                    }}
                                >
                                    The Total
                                </h2>

                                {/* Tonal divider */}
                                <div className="mb-6" style={{ height: 1, backgroundColor: tokens.surfaceHighest }} />

                                {/* Line items */}
                                <div className="flex flex-col gap-4 mb-6">
                                    <div className="flex justify-between items-baseline">
                                        <span
                                            className="text-[13px]"
                                            style={{ color: tokens.secondary }}
                                        >
                                            Subtotal
                                        </span>
                                        <span
                                            className="text-[13px] font-medium"
                                            style={{ color: tokens.onSurface }}
                                        >
                                            {formatCurrency(cart.totalPrice)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-baseline">
                                        <span
                                            className="text-[13px]"
                                            style={{ color: tokens.secondary }}
                                        >
                                            Shipping
                                        </span>
                                        <span
                                            className="text-[13px]"
                                            style={{ color: cart.totalPrice >= 15000 ? '#3d5a3d' : tokens.muted }}
                                        >
                                            {cart.totalPrice >= 15000 ? 'Complimentary' : `Complimentary over ₹15,000`}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-baseline">
                                        <span
                                            className="text-[13px]"
                                            style={{ color: tokens.secondary }}
                                        >
                                            Duties & Taxes
                                        </span>
                                        <span
                                            className="text-[13px]"
                                            style={{ color: tokens.muted }}
                                        >
                                            Included
                                        </span>
                                    </div>
                                </div>

                                {/* Total divider */}
                                <div className="mb-6" style={{ height: 1, backgroundColor: tokens.surfaceHighest }} />

                                {/* Grand Total */}
                                <div className="flex justify-between items-baseline mb-8">
                                    <span
                                        className="text-[13px] font-medium"
                                        style={{ color: tokens.onSurface }}
                                    >
                                        Total
                                    </span>
                                    <span
                                        className="text-base font-medium"
                                        style={{ color: tokens.onSurface }}
                                    >
                                        {formatCurrency(cart.totalPrice)}
                                    </span>
                                </div>

                                {/* Primary CTA */}
                                <button
                                    id="proceed-checkout"
                                    className="w-full py-4 mb-3 text-[13px] font-medium transition-all duration-300"
                                    style={{
                                        backgroundColor: tokens.onSurface,
                                        color: tokens.surface,
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.backgroundColor = 'var(--color-porcelain-dark)'
                                        e.currentTarget.style.color = tokens.onSurface
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.backgroundColor = tokens.onSurface
                                        e.currentTarget.style.color = tokens.surface
                                    }}
                                    onClick={handleCheckout}
                                >
                                    Proceed to Checkout
                                </button>

                                {/* Secondary ghost CTA */}
                                <button
                                    id="continue-shopping"
                                    className="w-full py-4 text-[13px] font-medium transition-all duration-300"
                                    style={{
                                        backgroundColor: 'transparent',
                                        border: `1px solid ${tokens.outlineVariant}`,
                                        color: tokens.onSurface,
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.borderColor = tokens.primary
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.borderColor = tokens.outlineVariant
                                    }}
                                    onClick={() => navigate('/')}
                                >
                                    Continue Shopping
                                </button>

                                {/* Policy footnote */}
                                <p
                                    className="mt-6 text-center text-[13px] leading-relaxed"
                                    style={{ color: tokens.muted }}
                                >
                                    Free returns within 14 days · Authenticity guaranteed
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}

export default Cart