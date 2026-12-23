import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router'
import { Heart } from 'lucide-react'
import { toggleWishlist } from '../state/wishlist.slice'
import ColorSwatches from './ColorSwatches'
import { formatPrice } from '../../Shared/formatPrice'
import { getCardId } from '../colorCards'

// Returns [ main photo, hover photo ].
// Catalogue products have a category, and their photos follow an order: 2nd is the front view, 5th is usually the back.
// Sneakers start with a clean side view. Seller uploads just use their first two photos.
const getPhotos = (images = [], category) => {
    const urls = images.map(image => image.url)
    if (category && category !== 'Sneakers' && urls.length >= 3) return [ urls[ 1 ], urls[ 4 ] || urls[ 0 ] ]
    return [ urls[ 0 ] || '/editorial_warm.png', urls[ 1 ] ]
}

// "color" is the colour this card starts on; the swatches can still switch it
const ProductCard = ({ product, color = null }) => {
    const dispatch = useDispatch()
    const [ pickedColor, setPickedColor ] = useState(color)
    const cardId = getCardId(product._id, pickedColor)
    const isSaved = useSelector(state => state.wishlist.ids.includes(cardId))

    // One entry per colour, using the first variant that has photos
    const colorVariants = {}
    for (const variant of product.variants || []) {
        const color = variant.attributes?.Color
        if (color && color !== 'NA' && variant.images?.length && !colorVariants[ color ]) colorVariants[ color ] = variant
    }
    const colors = Object.keys(colorVariants)
    const hexCodes = Object.fromEntries(colors.map(color => [ color, colorVariants[ color ].colorHex ]))

    // Until a colour is picked, show the product's own photos and mark the colour they belong to
    const coverUrl = product.images?.[ 0 ]?.url
    const coverColor = colors.find(color => colorVariants[ color ].images[ 0 ].url === coverUrl) || colors[ 0 ]
    const images = pickedColor ? colorVariants[ pickedColor ].images : product.images
    const [ photo, hoverPhoto ] = getPhotos(images, product.category)

    const { amount, currency } = product.price
    const isOnSale = product.mrp > amount
    const link = `/product/${product._id}${pickedColor ? `?color=${encodeURIComponent(pickedColor)}` : ''}`

    // "multiply" lets the card colour show through the white background of the photos
    const photoStyle = 'absolute inset-0 h-full w-full object-cover mix-blend-multiply transition-opacity duration-500 ease-out'

    return (
        <article className="relative font-sans text-obsidian">
            <Link to={link} className="group/photo block">
                <div className="relative isolate aspect-[2/3] overflow-hidden bg-porcelain-shade">
                    <img
                        src={photo}
                        alt={product.title}
                        loading="lazy"
                        draggable={false}
                        className={`${photoStyle} ${hoverPhoto ? 'group-hover/photo:opacity-0' : ''}`}
                    />
                    {hoverPhoto && (
                        <img src={hoverPhoto} alt="" loading="lazy" draggable={false} className={`${photoStyle} opacity-0 group-hover/photo:opacity-100`} />
                    )}
                    {isOnSale && (
                        <span className="absolute left-3 top-3 bg-burgundy px-1.5 py-1 text-[11px] leading-none text-porcelain">
                            {Math.round((1 - amount / product.mrp) * 100)}%
                        </span>
                    )}
                </div>
                <h3 className="mt-3 truncate text-sm">{product.title}</h3>
                {pickedColor && <p className="mt-0.5 truncate text-sm text-ash">{pickedColor}</p>}
                <p className="mt-0.5 text-sm">
                    <span className={isOnSale ? 'text-burgundy' : ''}>{formatPrice(amount, currency)}</span>
                    {isOnSale && <s className="ml-1.5 text-ash/80">{formatPrice(product.mrp, currency)}</s>}
                </p>
            </Link>

            {colors.length > 0 && (
                <ColorSwatches colors={colors} hexCodes={hexCodes} selected={pickedColor || coverColor} onSelect={setPickedColor} />
            )}

            <button
                type="button"
                aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
                aria-pressed={isSaved}
                onClick={() => dispatch(toggleWishlist(cardId))}
                className="absolute right-0.5 top-0.5 flex size-10 cursor-pointer items-center justify-center"
            >
                <Heart size={18} strokeWidth={1.25} className={`transition-colors duration-300 ${isSaved ? 'fill-burgundy text-burgundy' : 'fill-porcelain/60 hover:text-burgundy'}`} />
            </button>
        </article>
    )
}

export default ProductCard
