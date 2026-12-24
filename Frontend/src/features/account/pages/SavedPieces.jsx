import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router'
import { formatPrice } from '../../Shared/formatPrice'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { secondaryButton, textButton } from '../../Shared/styles'
import { useCart } from '../../cart/hook/useCart'
import { useProduct } from '../../products/hooks/useProduct'
import { useWishlist } from '../../products/hooks/useWishlist'
import { thumbnail } from '../../products/photos'
import { getSavedCards } from '../../products/colorCards'
import { setUser } from '../../auth/state/auth.slice'
import EmptyState from '../components/EmptyState'
import LoadState from '../components/LoadState'
import Notice from '../components/Notice'
import PageTitle from '../components/PageTitle'

// Everything about a variant except its colour, e.g. "M"
const getSizeName = (variant) =>
    Object.entries(variant.attributes || {}).filter(([ name ]) => name !== 'Color').map(([ , value ]) => value).join(' / ') || 'One size'

const SavedPiece = ({ card, onMoved }) => {
    const { product, color } = card
    const dispatch = useDispatch()
    const { handleAddItem } = useCart()
    const { handleToggleWishlist } = useWishlist(card.id)
    const [ isMoving, setIsMoving ] = useState(false)
    const [ notice, setNotice ] = useState(null)

    const variants = (product.variants || []).filter(variant => !color || variant.attributes?.Color === color)
    const inStock = variants.filter(variant => variant.stock > 0)
    // Pieces with only one choice don't need a size question
    const [ variantId, setVariantId ] = useState(variants.length === 1 && inStock.length === 1 ? inStock[ 0 ]._id : '')

    const price = variants[ 0 ]?.price?.amount ? variants[ 0 ].price : product.price
    const image = [ variants[ 0 ]?.images, product.images ].find(list => list?.length)?.[ 0 ].url || '/editorial_warm.webp'
    const link = `/product/${product._id}${color ? `?color=${encodeURIComponent(color)}` : ''}`

    const handleMove = async (e) => {
        e.preventDefault()
        setIsMoving(true)
        setNotice(null)
        try {
            await handleAddItem({ productId: product._id, variantId })
        } catch (error) {
            if (error.response?.status === 401) return dispatch(setUser(null))
            setNotice({ text: getErrorMessage(error, 'Could not add this to your cart. Please try again.'), isError: true })
            return setIsMoving(false)
        }
        onMoved(product.title)
        handleToggleWishlist() // removes the piece, and this row with it
    }

    return (
        <li className="flex gap-5 border-b border-obsidian/10 py-6 text-sm">
            <Link to={link} className="shrink-0 self-start">
                <img src={thumbnail(image)} alt="" loading="lazy" className="aspect-[2/3] w-20 bg-porcelain-shade object-cover sm:w-24" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 lg:flex-row">
                <div className="min-w-0">
                    <Link to={link} className="transition-colors hover:text-burgundy">{product.title}</Link>
                    {color && <p className="mt-1 text-ash">{color}</p>}
                    <p className="mt-1">{formatPrice(price.amount, price.currency)}</p>
                    <button type="button" onClick={handleToggleWishlist} aria-label={`Remove ${product.title} from wishlist`} className={`${textButton} mt-4`}>Remove</button>
                </div>

                <form onSubmit={handleMove} className="lg:w-72">
                    {inStock.length === 0 ? <p className="text-burgundy lg:text-right">Out of stock</p> : (
                        <div className="flex items-end gap-3">
                            <select
                                required
                                aria-label={`Size for ${product.title}`}
                                value={variantId}
                                onChange={(e) => setVariantId(e.target.value)}
                                className="h-11 min-w-0 flex-1 cursor-pointer border-b border-obsidian/25 bg-transparent text-base outline-none focus:border-obsidian sm:text-sm"
                            >
                                <option value="" disabled>Choose a size</option>
                                {variants.map(variant => (
                                    <option key={variant._id} value={variant._id} disabled={!(variant.stock > 0)}>
                                        {!color && variant.attributes?.Color ? `${variant.attributes.Color} / ` : ''}{getSizeName(variant)}{variant.stock > 0 ? '' : ' (sold out)'}
                                    </option>
                                ))}
                            </select>
                            <button type="submit" disabled={isMoving} className={`${secondaryButton} shrink-0 px-5`}>{isMoving ? 'Moving…' : 'Move to cart'}</button>
                        </div>
                    )}
                    <Notice notice={notice} className="mt-2" />
                </form>
            </div>
        </li>
    )
}

const SavedPieces = () => {
    const products = useSelector(state => state.product.products)
    const { ids, synced } = useSelector(state => state.wishlist)
    const { handleGetAllProducts } = useProduct()
    const [ error, setError ] = useState(null)
    const [ movedTitle, setMovedTitle ] = useState(null)

    const load = () => {
        setError(null)
        handleGetAllProducts().catch(() => setError('We could not load your wishlist. Please try again.'))
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(load, [])

    const cards = getSavedCards(products, ids)
    const isLoading = ids.length === 0 ? !synced : products.length === 0

    return (
        <>
            <PageTitle title="Wishlist" text="Pieces you saved. Choose a size to move one to your cart." />
            <p role="status" className={`text-[13px] text-moss ${movedTitle ? 'mb-5' : ''}`}>
                {movedTitle && <>{movedTitle} is in your cart. <Link to="/cart" className="ml-1 underline underline-offset-4">View cart</Link></>}
            </p>
            {isLoading ? <LoadState error={error} onRetry={load} />
                : cards.length === 0 ? <EmptyState title="Nothing saved yet." text="Tap the heart on any piece to keep it here." linkText="Browse the shop" linkTo="/shop" />
                    : <ul className="border-t border-obsidian/15">{cards.map(card => <SavedPiece key={card.id} card={card} onMoved={setMovedTitle} />)}</ul>}
        </>
    )
}

export default SavedPieces
