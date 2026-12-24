import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { formatPrice } from '../../Shared/formatPrice'
import { primaryButton, textButton } from '../../Shared/styles'
import { useAccount } from '../../account/hook/useAccount'
import { useLoad } from '../../account/hook/useLoad'
import ResendLink from '../../account/components/ResendLink'
import AddressForm from '../../account/components/AddressForm'
import { getSubtotal } from '../pricing'

const buttonText = { opening: 'Opening payment…', paying: 'Waiting for payment…', confirming: 'Confirming payment…' }

// The total, the delivery address and the checkout button
const CheckoutSummary = ({ cart, step, message, needsVerification, onCheckout }) => {
    const user = useSelector(state => state.auth.user)
    const { handleGetAddresses, handleSaveAddress } = useAccount()
    const { data, error, setData, handleRetry } = useLoad(handleGetAddresses)
    const [ pickedId, setPickedId ] = useState(null)
    const [ isAdding, setIsAdding ] = useState(false)

    const addresses = data?.addresses || []
    const address = addresses.find(({ _id }) => _id === pickedId) || addresses.find(({ isDefault }) => isDefault)
    const hasStock = cart.items.every(({ quantity, product }) => quantity <= (product.variants.stock || 0))
    const isBusy = step !== 'idle'

    // The new address is the last one in the list, and is used for this order right away
    const handleSave = async (id, details) => {
        const saved = await handleSaveAddress(id, details)
        setData(saved)
        setPickedId(saved.addresses.at(-1)._id)
        setIsAdding(false)
    }

    const price = (amount) => formatPrice(amount, cart.currency)
    const subtotal = getSubtotal(cart.items)
    const discount = subtotal - cart.totalPrice

    return (
        <section aria-label="Order summary" className="bg-porcelain-light p-5 text-sm sm:p-7">
            <h2 className="text-base font-medium">Order summary</h2>

            <div className="mt-5 border-t border-obsidian/10 py-5">
                <div className="flex justify-between gap-4">
                    <h3 className="font-medium">Delivery address</h3>
                    {addresses.length > 0 && <button type="button" disabled={isBusy} onClick={() => setIsAdding(true)} className={textButton}>New address</button>}
                </div>
                {error ? (
                    <p className="mt-2">Your addresses could not be loaded. <button type="button" onClick={handleRetry} className={textButton}>Try again</button></p>
                ) : !data ? (
                    <p className="mt-2 text-ash">Loading…</p>
                ) : !address ? (
                    <p className="mt-2 text-ash">No address added yet.</p>
                ) : (
                    <>
                        {addresses.length > 1 && (
                            <select aria-label="Delivery address" disabled={isBusy} value={address._id} onChange={(e) => setPickedId(e.target.value)} className="mt-1 h-11 w-full cursor-pointer border-b border-obsidian/25 bg-transparent text-base outline-none focus:border-obsidian sm:text-sm">
                                {addresses.map(({ _id, label, line1, city }) => <option key={_id} value={_id}>{[ label, line1, city ].filter(Boolean).join(', ')}</option>)}
                            </select>
                        )}
                        <address className="mt-2 not-italic leading-relaxed text-ash">
                            {address.fullname}<br />
                            {address.line1}{address.line2 && <>, {address.line2}</>}<br />
                            {address.city}, {address.state} {address.pincode}
                        </address>
                    </>
                )}
            </div>

            <dl className="space-y-3 border-t border-obsidian/10 py-5 tabular-nums">
                <div className="flex justify-between"><dt className="text-ash">Subtotal</dt><dd>{price(subtotal)}</dd></div>
                {discount > 0 && <div className="flex justify-between"><dt className="text-ash">Discount</dt><dd className="text-moss">−{price(discount)}</dd></div>}
                <div className="flex justify-between"><dt className="text-ash">Shipping</dt><dd>{cart.shipping > 0 ? price(cart.shipping) : 'Free'}</dd></div>
            </dl>
            {cart.shipping > 0 && <p className="-mt-2 pb-5 text-[13px] text-ash">Add items worth {price(cart.freeShippingFrom - cart.totalPrice)} more for free shipping.</p>}

            <p className="flex items-baseline justify-between border-t border-obsidian/10 py-5 font-medium">
                <span>Total <span className="ml-1 text-xs font-normal text-ash">Incl. of all taxes</span></span>
                <span className="text-lg tabular-nums">{price(cart.totalPrice + cart.shipping)}</span>
            </p>

            <button
                type="button"
                disabled={isBusy || !data || (address && !hasStock)}
                onClick={() => address ? onCheckout(address._id) : setIsAdding(true)}
                className={`${primaryButton} h-12 w-full text-sm`}
            >
                {buttonText[ step ] || (data && !address ? 'Add delivery address' : 'Proceed to checkout')}
            </button>

            {!hasStock && <p className="mt-3 text-[13px] text-burgundy">Some items are not available in this quantity. Update your cart to check out.</p>}
            <p role="status" className={`break-words text-[13px] text-burgundy ${message ? 'mt-3' : ''}`}>{message}</p>
            {needsVerification && <div className="mt-2"><ResendLink label="Send the link again" /></div>}
            <p className="mt-4 text-xs leading-relaxed text-ash">
                Payments are processed securely by Razorpay. By placing an order you agree to our{' '}
                <Link to="/info/terms" className="underline underline-offset-2 hover:text-burgundy">Terms and Conditions</Link> and{' '}
                <Link to="/info/privacy" className="underline underline-offset-2 hover:text-burgundy">Privacy Policy</Link>.
            </p>

            {isAdding && <AddressForm user={user} onSave={handleSave} onClose={() => setIsAdding(false)} />}
        </section>
    )
}

export default CheckoutSummary
