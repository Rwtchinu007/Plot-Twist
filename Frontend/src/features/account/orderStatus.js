// How the payment and delivery states from the backend are shown
export const paymentLabels = {
    paid: { text: 'Paid', color: 'text-moss' },
    pending: { text: 'Not completed', color: 'text-ochre' },
    failed: { text: 'Payment failed', color: 'text-burgundy' },
}

export const deliveryLabels = {
    processing: { text: 'Being prepared', color: 'text-ochre' },
    shipped: { text: 'On its way', color: 'text-ochre' },
    delivered: { text: 'Delivered', color: 'text-moss' },
    cancelled: { text: 'Cancelled', color: 'text-burgundy' },
}

export const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

// order_SfK2x9 -> SfK2x9
export const getOrderNumber = (order) => (order.reference || order.id).replace(/^order_/, '')
