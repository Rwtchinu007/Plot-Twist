import { formatPrice } from '../../Shared/formatPrice'
import { deliveryLabels, formatDate, getOrderNumber, paymentLabels } from '../orderStatus'
import OrderItems from './OrderItems'

const Fact = ({ name, children }) => (
    <div>
        <dt className="text-[13px] text-ash">{name}</dt>
        <dd className="mt-1 text-sm leading-relaxed">{children}</dd>
    </div>
)

// Everything about one order. Used by the order page and the thank-you page
const OrderView = ({ order }) => {
    const payment = paymentLabels[ order.paymentStatus ]
    const delivery = deliveryLabels[ order.deliveryStatus ]
    const { address } = order

    return (
        <div>
            <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
                <Fact name="Order number"><span className="break-all">{getOrderNumber(order)}</span></Fact>
                <Fact name="Placed on">{formatDate(order.placedAt)}</Fact>
                <Fact name="Payment"><span className={payment.color}>{payment.text}</span></Fact>
                <Fact name="Delivery">{delivery ? <span className={delivery.color}>{delivery.text}</span> : 'Starts after payment'}</Fact>
            </dl>

            <OrderItems items={order.items} />

            <div className="grid gap-8 py-8 sm:grid-cols-2">
                <dl>
                    <Fact name="Delivery address">
                        {address?.line1 ? (
                            <address className="not-italic">
                                {address.fullname}<br />
                                {address.line1}{address.line2 && <>, {address.line2}</>}<br />
                                {address.city}, {address.state} {address.pincode}<br />
                                {address.phone}
                            </address>
                        ) : 'No address was saved with this order.'}
                    </Fact>
                </dl>
                <div className="space-y-3 self-start border-b border-obsidian/15 pb-3 text-sm">
                    {/* Orders from before shipping fees don't have this number */}
                    {order.shipping !== undefined && (
                        <p className="flex justify-between gap-6">
                            <span className="text-ash">Shipping</span>
                            <span>{order.shipping > 0 ? formatPrice(order.shipping, order.price.currency) : 'Free'}</span>
                        </p>
                    )}
                    <p className="flex items-baseline justify-between gap-6">
                        <span className="text-ash">Total</span>
                        <span className="text-lg">{formatPrice(order.price.amount, order.price.currency)}</span>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default OrderView
