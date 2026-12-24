import { Link } from 'react-router'
import { formatPrice } from '../../Shared/formatPrice'
import { thumbnail } from '../../products/photos'

// The products of one order, as they were when it was placed
const OrderItems = ({ items }) => (
    <ul className="border-t border-obsidian/15">
        {items.map(item => {
            const color = item.attributes?.Color
            return (
                <li key={item._id} className="flex gap-5 border-b border-obsidian/10 py-5">
                    <img src={thumbnail(item.images?.[ 0 ]?.url) || '/editorial_warm.webp'} alt="" loading="lazy" className="aspect-[2/3] w-18 shrink-0 self-start bg-porcelain-shade object-cover sm:w-20" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm sm:flex-row sm:justify-between sm:gap-6">
                        <div className="min-w-0">
                            <Link to={`/product/${item.productId}${color ? `?color=${encodeURIComponent(color)}` : ''}`} className="transition-colors hover:text-burgundy">{item.title}</Link>
                            {item.attributes && <p className="mt-1 text-ash">{Object.values(item.attributes).join(' / ')}</p>}
                            <p className="mt-1 text-ash">Quantity {item.quantity}</p>
                        </div>
                        {item.price && <p className="shrink-0">{formatPrice(item.price.amount * item.quantity, item.price.currency)}</p>}
                    </div>
                </li>
            )
        })}
    </ul>
)

export default OrderItems
