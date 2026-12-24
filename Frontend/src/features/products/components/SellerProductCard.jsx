import { Link } from 'react-router'
import { formatPrice } from '../../Shared/formatPrice'
import { getStockSummary } from '../inventory'
import { getPhotos } from '../photos'
import HoverPhotos from './HoverPhotos'

const countSizes = (count) => `${count} ${count === 1 ? 'size' : 'sizes'}`

// The stock in a few words. Only the part that needs attention has a colour
const StockLine = ({ sizes, total, low, out }) => {
    if (sizes === 0) return <span className="text-ochre">Add sizes to start selling</span>
    if (total === 0) return <span className="text-burgundy">Sold out</span>
    return (
        <>
            {total} in stock
            {out > 0 ? <span className="text-burgundy"> · {countSizes(out)} out</span>
                : low > 0 && <span className="text-ochre"> · {countSizes(low)} low</span>}
        </>
    )
}

// Looks like the card in the shop, but shows the stock and opens the inventory page
const SellerProductCard = ({ product }) => {
    const [ photo, hoverPhoto ] = getPhotos(product.images, product.category)

    return (
        <Link to={`/seller/product/${product._id}`} className="group block text-sm">
            <div className="relative isolate aspect-[2/3] overflow-hidden bg-porcelain-shade">
                <HoverPhotos photo={photo} hoverPhoto={hoverPhoto} alt="" />

                {/* Slides up on hover; touch screens don't need it */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-full bg-obsidian px-4 py-3 text-[13px] font-medium text-porcelain transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none lg:block">
                    Manage inventory
                </span>
            </div>
            <h2 className="mt-3 truncate">{product.title}</h2>
            <p className="mt-0.5">{formatPrice(product.price.amount, product.price.currency)}</p>
            <p className="mt-0.5 text-[13px] text-ash"><StockLine {...getStockSummary(product)} /></p>
        </Link>
    )
}

export default SellerProductCard
