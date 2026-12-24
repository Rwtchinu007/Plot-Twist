import { Link } from 'react-router'
import { Heart, Plus } from 'lucide-react'
import { formatPrice } from '../../Shared/formatPrice'
import { getCardId } from '../colorCards'
import { useWishlist } from '../hooks/useWishlist'

const stockText = (variant) => {
    if (!variant || variant.stock <= 0) return 'Out of stock'
    return variant.stock <= 5 ? `Only ${variant.stock} left` : 'In stock'
}

// The price card on the product page: price, colour, size and the add to cart button
const BuyCard = ({ product, variant, options, onChoose, onAdd, status }) => {
    const cardId = getCardId(product._id, variant?.attributes?.Color)
    const { isSaved, handleToggleWishlist } = useWishlist(cardId)

    const price = variant?.price?.amount ? variant.price : product.price
    const isOnSale = product.mrp > price.amount
    const inStock = variant?.stock > 0

    // The variant someone would get by changing only this one option
    const variantWith = (name, value) => product.variants.find(item =>
        Object.keys(options).every(key => item.attributes?.[ key ] === (key === name ? value : variant.attributes?.[ key ])))

    return (
        <div className="border border-obsidian/10 bg-porcelain/95 p-5 backdrop-blur-sm sm:p-6">
            <div className="flex items-start justify-between gap-4">
                <p className="text-[13px] text-ash">{product.subcategory || product.category}</p>
                <button
                    type="button"
                    aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                    aria-pressed={isSaved}
                    onClick={handleToggleWishlist}
                    className="-m-2.5 flex size-10 cursor-pointer items-center justify-center"
                >
                    <Heart size={19} strokeWidth={1.25} className={`transition-colors duration-300 ${isSaved ? 'fill-burgundy text-burgundy' : 'hover:text-burgundy'}`} />
                </button>
            </div>

            <h1 className="mt-1.5 font-display text-2xl leading-tight tracking-[-0.01em] lg:text-[1.75rem]">{product.title}</h1>
            {product.style && <p className="mt-1.5 text-sm text-ash">{product.style}</p>}
            <p className="mt-2 text-lg">
                <span className={isOnSale ? 'text-burgundy' : ''}>{formatPrice(price.amount, price.currency)}</span>
                {isOnSale && <s className="ml-2 text-ash/80">{formatPrice(product.mrp, price.currency)}</s>}
            </p>

            {Object.entries(options).map(([ name, values ]) => (
                <fieldset key={name} className="mt-5">
                    <legend className="flex w-full justify-between text-sm">
                        <span><span className="text-ash">{name}: </span>{variant?.attributes?.[ name ]}</span>
                        {name === 'Size' && product.fit && <span className="text-ash">{product.fit} fit</span>}
                    </legend>

                    {name === 'Color' ? (
                        <div className="-ml-1 mt-1 flex flex-wrap">
                            {values.map(value => (
                                <button
                                    key={value}
                                    type="button"
                                    title={value}
                                    aria-label={value}
                                    aria-pressed={variant?.attributes?.Color === value}
                                    onClick={() => onChoose(name, value)}
                                    className="cursor-pointer px-1 py-2"
                                >
                                    <span className={`block border-b pb-1 transition-colors duration-300 ${variant?.attributes?.Color === value ? 'border-obsidian' : 'border-transparent'}`}>
                                        <span
                                            className="block h-3.5 w-9 ring-1 ring-inset ring-obsidian/15"
                                            style={{ background: product.variants.find(item => item.attributes?.Color === value)?.colorHex || '#8e8e8e' }}
                                        />
                                    </span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-2 flex flex-wrap border-b border-obsidian/15">
                            {values.map(value => {
                                const isSelected = variant?.attributes?.[ name ] === value
                                const isSoldOut = !(variantWith(name, value)?.stock > 0)
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={isSelected}
                                        aria-label={isSoldOut ? `${value}, out of stock` : value}
                                        onClick={() => onChoose(name, value)}
                                        className={`-mb-px h-10 min-w-11 flex-1 cursor-pointer border-b-2 px-2 text-sm transition-colors duration-300 ${isSelected ? 'border-obsidian' : 'border-transparent hover:border-obsidian/40'} ${isSoldOut ? 'text-ash/60 line-through' : ''}`}
                                    >
                                        {value}
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </fieldset>
            ))}

            <div className="mt-4 flex justify-between gap-4 text-[13px] text-ash">
                <span className={inStock && variant.stock > 5 ? '' : 'text-burgundy'}>{stockText(variant)}</span>
                <span>Free returns within 14 days</span>
            </div>

            <button
                type="button"
                disabled={!inStock || status.state === 'adding'}
                onClick={onAdd}
                className="mt-3 flex h-13 w-full cursor-pointer items-center justify-between bg-obsidian px-5 text-sm font-medium text-porcelain transition-colors duration-300 hover:bg-obsidian/85 disabled:cursor-default disabled:bg-obsidian/40"
            >
                {!inStock ? 'Out of stock' : status.state === 'adding' ? 'Adding…' : 'Add to cart'}
                {inStock && <Plus size={18} strokeWidth={1.25} />}
            </button>

            <p role="status" className={`text-[13px] ${status.message ? 'mt-3' : ''} ${status.state === 'error' ? 'text-burgundy' : ''}`}>
                {status.message}
                {status.state === 'added' && <Link to="/cart" className="ml-2 underline underline-offset-4 hover:text-burgundy">View cart</Link>}
            </p>
        </div>
    )
}

export default BuyCard
