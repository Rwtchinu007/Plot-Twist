import { useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { formatPrice } from '../../Shared/formatPrice'
import { thumbnail } from '../../products/photos'
import { useAccount } from '../hook/useAccount'
import { useLoad } from '../hook/useLoad'
import { deliveryLabels, formatDate, getOrderNumber, paymentLabels } from '../orderStatus'
import EmptyState from '../components/EmptyState'
import LoadState from '../components/LoadState'
import PageTitle from '../components/PageTitle'

const Orders = () => {
    const { handleGetOrders } = useAccount()
    const { data, error, handleRetry } = useLoad(handleGetOrders)
    const [ showUnpaid, setShowUnpaid ] = useState(false)

    const groups = [
        { label: 'Orders', unpaid: false, orders: data?.orders.filter(order => order.paymentStatus === 'paid') },
        { label: 'Unfinished checkouts', unpaid: true, orders: data?.orders.filter(order => order.paymentStatus !== 'paid') },
    ]
    const { orders } = groups.find(group => group.unpaid === showUnpaid)

    return (
        <>
            <PageTitle title="My Orders" text="Payment and delivery updates for everything you have bought." />

            {!data ? <LoadState error={error} onRetry={handleRetry} /> : (
                <>
                    {/* Checkouts that were never paid are kept apart from real orders */}
                    {groups[ 1 ].orders.length > 0 && (
                        <div className="mb-6 flex gap-6 text-[13px]">
                            {groups.map(group => (
                                <button
                                    key={group.label}
                                    type="button"
                                    aria-pressed={showUnpaid === group.unpaid}
                                    onClick={() => setShowUnpaid(group.unpaid)}
                                    className={`cursor-pointer border-b pb-1.5 transition-colors ${showUnpaid === group.unpaid ? 'border-obsidian font-medium' : 'border-transparent text-ash hover:text-obsidian'}`}
                                >
                                    {group.label} ({group.orders.length})
                                </button>
                            ))}
                        </div>
                    )}

                    {orders.length === 0
                        ? <EmptyState title="No orders yet." text="Your first chapter is waiting in the shop." linkText="Browse the shop" linkTo="/shop" />
                        : (
                            <ul className="border-t border-obsidian/15">
                                {orders.map(order => {
                                    const payment = paymentLabels[ order.paymentStatus ]
                                    const delivery = deliveryLabels[ order.deliveryStatus ]
                                    const [ first, ...others ] = order.items
                                    return (
                                        <li key={order.id} className="border-b border-obsidian/10">
                                            <Link to={`/account/orders/${order.id}`} className="group flex items-center gap-5 py-5 text-sm">
                                                <img src={thumbnail(first?.images?.[ 0 ]?.url) || '/editorial_warm.webp'} alt="" loading="lazy" className="aspect-[2/3] w-16 shrink-0 self-start bg-porcelain-shade object-cover sm:w-18" />
                                                <div className="grid min-w-0 flex-1 gap-x-6 gap-y-2 sm:grid-cols-[minmax(0,1fr)_9rem_6rem] sm:items-center">
                                                    <div className="min-w-0">
                                                        <p className="truncate transition-colors group-hover:text-burgundy">
                                                            {first?.title}{others.length > 0 && ` and ${others.length} more`}
                                                        </p>
                                                        <p className="mt-1 truncate text-[13px] text-ash">{formatDate(order.placedAt)} · {getOrderNumber(order)}</p>
                                                    </div>
                                                    <p className="flex gap-3 text-[13px] sm:block">
                                                        <span className={payment.color}>{payment.text}</span>
                                                        {delivery && <span className={`sm:mt-1 sm:block ${delivery.color}`}>{delivery.text}</span>}
                                                    </p>
                                                    <p className="sm:text-right">{formatPrice(order.price.amount, order.price.currency)}</p>
                                                </div>
                                                <ChevronRight size={18} strokeWidth={1.25} className="shrink-0 text-ash transition-transform group-hover:translate-x-0.5" />
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                </>
            )}
        </>
    )
}

export default Orders
