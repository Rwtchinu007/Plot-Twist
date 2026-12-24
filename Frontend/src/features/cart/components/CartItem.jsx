import { useState } from 'react'
import { Link } from 'react-router'
import { Minus, Plus } from 'lucide-react'
import { formatPrice } from '../../Shared/formatPrice'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { textButton } from '../../Shared/styles'
import { thumbnail } from '../../products/photos'
import { useCart } from '../hook/useCart'
import { getFullPrice } from '../pricing'

const stepStyle = 'flex size-10 cursor-pointer items-center justify-center transition-colors duration-300 hover:bg-obsidian hover:text-porcelain disabled:cursor-default disabled:bg-transparent disabled:text-obsidian/30'

// One line in the cart. "product.variants" is the single variant that was added
const CartItem = ({ item, disabled }) => {
    const { product, quantity } = item
    const variant = product.variants
    const stock = variant.stock || 0
    const { handleIncrementCartItem, handleDecrementCartItem, handleRemoveCartItem } = useCart()

    const [ isBusy, setIsBusy ] = useState(false)
    const [ error, setError ] = useState('')

    // Waits for one change to finish before the next, so fast clicks can't get mixed up
    const run = async (change) => {
        setIsBusy(true)
        setError('')
        try {
            await change({ productId: product._id, variantId: item.variant })
        } catch (error) {
            setError(getErrorMessage(error, 'Could not update your cart. Please try again.'))
        }
        setIsBusy(false)
    }

    const isLocked = isBusy || disabled
    const color = variant.attributes?.Color
    const link = `/product/${product._id}${color ? `?color=${encodeURIComponent(color)}` : ''}`
    const image = [ variant.images, product.images ].find(list => list?.length)?.[ 0 ].url || '/editorial_warm.webp'

    let stockNote = ''
    if (stock === 0) stockNote = 'Out of stock. Remove it to check out.'
    else if (quantity > stock) stockNote = `Only ${stock} left. Lower the quantity to check out.`
    else if (stock <= 5) stockNote = `Only ${stock} left`

    const { amount, currency } = variant.price
    const fullPrice = getFullPrice(item)

    return (
        <li className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 border-b border-obsidian/15 py-6 text-sm sm:grid-cols-[7rem_minmax(0,1fr)_8rem_6.5rem] sm:gap-x-6">
            <Link to={link} aria-label={product.title} className="isolate aspect-[3/4] self-start bg-porcelain-shade">
                <img src={thumbnail(image)} alt="" className="size-full object-cover mix-blend-multiply" />
            </Link>

            <div className="flex min-w-0 flex-col items-start">
                <h2 className="font-medium"><Link to={link} className="transition-colors hover:text-burgundy">{product.title}</Link></h2>
                {Object.entries(variant.attributes || {}).map(([ name, value ]) => (
                    <p key={name} className="mt-1 text-[13px] text-ash">{name}: {value}</p>
                ))}
                <p className="mt-2 tabular-nums">
                    {formatPrice(amount, currency)}
                    {fullPrice > amount && <s className="ml-2 text-ash/80">{formatPrice(fullPrice, currency)}</s>}
                </p>
                {stockNote && <p className="mt-1.5 text-[13px] text-burgundy">{stockNote}</p>}
                <button type="button" aria-label={`Remove ${product.title}`} disabled={isLocked} onClick={() => run(handleRemoveCartItem)} className={`${textButton} mt-auto pt-3 text-ash`}>Remove</button>
            </div>

            {/* Phones: under the details. From tablets up: their own columns */}
            <div className="col-start-2 mt-4 flex items-center justify-between sm:contents">
                <div className="sm:justify-self-center">
                    <div role="group" aria-label={`Quantity of ${product.title}`} aria-busy={isBusy} className="flex w-fit items-center border border-obsidian/25">
                        <button type="button" aria-label="Decrease quantity" disabled={isLocked || quantity <= 1} onClick={() => run(handleDecrementCartItem)} className={stepStyle}>
                            <Minus size={14} strokeWidth={1.5} />
                        </button>
                        <span aria-live="polite" className={`w-8 text-center tabular-nums transition-opacity ${isBusy ? 'opacity-40' : ''}`}>{quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={isLocked || quantity >= stock} onClick={() => run(handleIncrementCartItem)} className={stepStyle}>
                            <Plus size={14} strokeWidth={1.5} />
                        </button>
                    </div>
                </div>
                <p className="font-medium tabular-nums sm:pt-2.5 sm:text-right">{formatPrice(amount * quantity, currency)}</p>
            </div>

            {error && <p role="alert" className="col-start-2 col-end-[-1] mt-2 text-[13px] text-burgundy">{error}</p>}
        </li>
    )
}

export default CartItem
