// The price before the discount, for one item. It equals the price when there is no discount
export const getFullPrice = ({ product }) => {
    const { price, mrp } = product.variants
    return Math.max(price.amount, mrp || product.mrp || 0)
}

export const getSubtotal = (items) => items.reduce((total, item) => total + getFullPrice(item) * item.quantity, 0)
