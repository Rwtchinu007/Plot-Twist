import { Link, useParams } from 'react-router'
import { useAccount } from '../hook/useAccount'
import { useLoad } from '../hook/useLoad'
import EmptyState from '../components/EmptyState'
import LoadState from '../components/LoadState'
import OrderView from '../components/OrderView'
import PageTitle from '../components/PageTitle'

const OrderDetail = () => {
    const { orderId } = useParams()
    const { handleGetOrders } = useAccount()
    const { data, error, handleRetry } = useLoad(handleGetOrders)
    const order = data?.orders.find(order => order.id === orderId)

    return (
        <>
            <Link to="/account/orders" className="mb-4 inline-block text-[13px] text-ash underline underline-offset-4 hover:text-burgundy">All orders</Link>
            <PageTitle title="Order Details" />
            {!data ? <LoadState error={error} onRetry={handleRetry} />
                : order ? <OrderView order={order} />
                    : <EmptyState title="We can't find this order." text="It may belong to another account." linkText="See my orders" linkTo="/account/orders" />}
        </>
    )
}

export default OrderDetail
