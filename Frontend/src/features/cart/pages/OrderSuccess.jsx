import { Link, useSearchParams } from 'react-router'
import { useAccount } from '../../account/hook/useAccount'
import { useLoad } from '../../account/hook/useLoad'
import LoadState from '../../account/components/LoadState'
import OrderView from '../../account/components/OrderView'
import { primaryButton, secondaryButton } from '../../Shared/styles'

// Opened after a payment, with the Razorpay order id in the address
const OrderSuccess = () => {
    const [ searchParams ] = useSearchParams()
    const { handleGetOrders } = useAccount()
    const { data, error, handleRetry } = useLoad(handleGetOrders)
    const order = data?.orders.find(order => order.reference === searchParams.get('order_id'))
    const isPaid = order?.paymentStatus === 'paid'

    return (
        <main className="mx-auto min-h-[75vh] max-w-4xl px-4 py-14 font-sans text-obsidian sm:px-6 lg:py-20">
            {!data ? <LoadState error={error} onRetry={handleRetry} /> : (
                <>
                    <h1 className="mb-10 font-display text-[2.5rem] leading-[1.05] tracking-[-0.02em] sm:text-5xl">
                        {isPaid ? <>The plot is <em className="text-burgundy">yours.</em></>
                            : order ? 'This order is not paid yet.' : <>We can&apos;t find this order.</>}
                    </h1>
                    {order && <OrderView order={order} />}
                    <div className="flex flex-wrap gap-3">
                        <Link to="/account/orders" className={primaryButton}>View my orders</Link>
                        <Link to="/shop" className={secondaryButton}>Continue shopping</Link>
                    </div>
                </>
            )}
        </main>
    )
}

export default OrderSuccess
