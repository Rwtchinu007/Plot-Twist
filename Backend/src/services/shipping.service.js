// The shipping rule, in rupees. The cart and the payment both use it, so they always agree.
// When FREE_SHIPPING_FROM changes, also change the text in ProductInfo.jsx and legal.js.
export const FREE_SHIPPING_FROM = 5000
const SHIPPING_FEE = 99

// "itemsTotal" is what the items cost after discounts
export function getShipping(itemsTotal, currency) {
    if (currency !== "INR") return 0 // the rule is only defined for rupees
    return itemsTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
}
