import { useState } from 'react'
import { Link } from 'react-router'
import { Heart } from 'lucide-react'
import { useWishlist } from '../hooks/useWishlist'
import ColorSwatches from './ColorSwatches'
import HoverPhotos from './HoverPhotos'
import { formatPrice } from '../../Shared/formatPrice'
import { getCardId } from '../colorCards'
import { getPhotos } from '../photos'

// "color" is the colour this card starts on; the swatches can still switch it
const ProductCard = ({ product, color = null, priority }) => {
    const [ pickedColor, setPickedColor ] = useState(color)
    const cardId = getCardId(product._id, pickedColor)
    const { isSaved, handleToggleWishlist } = useWishlist(cardId)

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

    return (
        <article className="relative font-sans text-obsidian">
            <Link to={link} className="block">
                <div className="relative isolate aspect-[2/3] overflow-hidden bg-porcelain-shade">
                    <HoverPhotos photo={photo} hoverPhoto={hoverPhoto} alt={product.title} priority={priority} />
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
                onClick={handleToggleWishlist}
                className="absolute right-0.5 top-0.5 flex size-10 cursor-pointer items-center justify-center"
            >
                <Heart size={18} strokeWidth={1.25} className={`transition-colors duration-300 ${isSaved ? 'fill-burgundy text-burgundy' : 'fill-porcelain/60 hover:text-burgundy'}`} />
            </button>
        </article>
    )
}

export default ProductCard
