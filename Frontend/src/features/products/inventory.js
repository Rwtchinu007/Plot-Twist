// Helpers for the seller's inventory page
import { formatPrice } from '../Shared/formatPrice'

const LOW_STOCK = 5 // the product page also shows "Only 5 left" from here
const MAX_STOCK = 100000
const MAX_PRICE = 10000000
export const NO_COLOR = 'No color'

export const statuses = {
    available: { label: 'In stock', text: 'text-moss', dot: 'bg-moss', border: 'border-moss/40' },
    low: { label: 'Low stock', text: 'text-ochre', dot: 'bg-ochre', border: 'border-ochre/60' },
    out: { label: 'Out of stock', text: 'text-burgundy', dot: 'bg-burgundy', border: 'border-burgundy/50' },
}

export const getStatus = (stock) => stock > LOW_STOCK ? 'available' : stock > 0 ? 'low' : 'out'

/* Options. Sellers may have written "color" or "Colour", so the names are matched loosely */

const isColorName = (name) => /^colou?r$/i.test(name.trim())
const isSizeName = (name) => /^size$/i.test(name.trim())

const getOption = (variant, matches) =>
    Object.entries(variant.attributes || {}).find(([ name ]) => matches(name))?.[ 1 ]

export const getColor = (variant) => getOption(variant, isColorName) || NO_COLOR
export const getSize = (variant) => getOption(variant, isSizeName)

// The names this product already uses, so new variants fit in with the old ones
export const getOptionNames = (variants) => {
    const names = variants.flatMap(variant => Object.keys(variant.attributes || {}))
    return { color: names.find(isColorName) || 'Color', size: names.find(isSizeName) || 'Size' }
}

// Everything but the colour: "M", or "M / Long" when there are more options
export const getCellName = (variant) =>
    Object.entries(variant.attributes || {})
        .filter(([ name ]) => !isColorName(name))
        .sort(([ a ], [ b ]) => isSizeName(b) - isSizeName(a))
        .map(([ , value ]) => value)
        .join(' / ') || 'One size'

// The same idea as on the server: spelling and capitals don't make a different variant
export const getVariantKey = (attributes) => JSON.stringify(Object.entries(attributes)
    .map(([ name, value ]) => [ name.trim().toLowerCase().replace(/^colour$/, 'color'), String(value).trim().toLowerCase() ])
    .sort())

const letterSizes = [ 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', 'XXXL', '3XL', '4XL', '5XL' ]
export const compareSizes = (a, b) => {
    const [ rankA, rankB ] = [ a, b ].map(size => letterSizes.indexOf(size.split(' / ')[ 0 ].toUpperCase()))
    if (rankA >= 0 && rankB >= 0) return rankA - rankB
    if (rankA >= 0 || rankB >= 0) return rankB - rankA
    return a.localeCompare(b, undefined, { numeric: true })
}

// One group per colour, in the order the colours were added
export const groupByColor = (variants) => {
    const groups = {}
    for (const variant of variants) {
        const name = getColor(variant)
        const key = name.trim().toLowerCase()
        groups[ key ] = groups[ key ] || { key, name, variants: [] }
        groups[ key ].variants.push(variant)
    }
    return Object.values(groups).map(group => ({
        ...group,
        hex: group.variants.find(variant => variant.colorHex)?.colorHex,
        image: group.variants.find(variant => variant.images?.length)?.images[ 0 ].url,
        variants: group.variants.sort((a, b) => compareSizes(getCellName(a), getCellName(b))),
    }))
}

/* Drafts: what the seller typed but has not saved yet, as { stock: "12", price: "999" } */

export const getPrice = (variant, product) => variant.price?.amount || product.price.amount

export const getStockError = (text) =>
    /^\d+$/.test(String(text).trim()) && Number(text) <= MAX_STOCK ? null : 'Use a whole number, 0 or more'

export const getPriceError = (text) =>
    String(text).trim() !== '' && Number(text) > 0 && Number(text) <= MAX_PRICE ? null : 'Use a price above 0'

// The saved values with the draft on top. A draft that isn't a number yet counts as the saved value
export const withDraft = (variant, draft = {}, product) => ({
    stock: draft.stock !== undefined && !getStockError(draft.stock) ? Number(draft.stock) : variant.stock || 0,
    price: draft.price !== undefined && !getPriceError(draft.price) ? Number(draft.price) : getPrice(variant, product),
})

export const bulkActions = [
    { value: 'stock-set', label: 'Set stock to', field: 'stock', apply: (_, number) => number },
    { value: 'stock-add', label: 'Add to stock', field: 'stock', apply: (old, number) => old + number },
    { value: 'stock-remove', label: 'Take from stock', field: 'stock', apply: (old, number) => Math.max(0, old - number) },
    { value: 'price-set', label: 'Set price to', field: 'price', apply: (_, number) => number },
    { value: 'price-raise', label: 'Raise price by %', field: 'price', apply: (old, number) => Math.round(old * (1 + number / 100)) },
    { value: 'price-lower', label: 'Lower price by %', field: 'price', max: 99, apply: (old, number) => Math.max(1, Math.round(old * (1 - number / 100))) },
]

// ₹999, or ₹999 – ₹1,299 when the sizes have different prices
export const formatPriceRange = (prices, currency) => {
    const [ min, max ] = [ Math.min(...prices), Math.max(...prices) ]
    return min === max ? formatPrice(min, currency) : `${formatPrice(min, currency)} – ${formatPrice(max, currency)}`
}

/* SKUs */

const toCode = (text, length = 8) => text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, length)

// "PT-KNUNHO36" from the SKUs this product already has (PT-KNUNHO36-PERI-S), or one made from the title
export const getSkuPrefix = (product) => {
    const parts = product.variants.find(variant => variant.sku?.split('-').length > 2)?.sku.split('-')
    if (parts) return parts.slice(0, -2).join('-')
    return `${product.title.split(/\s+/).map(word => toCode(word, 2)).join('').slice(0, 8)}${product._id.slice(-4)}`.toUpperCase()
}

// Every SKU stays different, also when two colours shorten to the same letters
export const makeSkus = (prefix, variants, takenSkus) => {
    const taken = new Set(takenSkus.filter(Boolean).map(sku => sku.toUpperCase()))
    return variants.map(({ color, size, extra }) => {
        const base = [ prefix.trim(), color && toCode(color), size && toCode(size), extra && toCode(extra) ].filter(Boolean).join('-')
        let sku = base
        for (let number = 2; taken.has(sku.toUpperCase()); number++) sku = `${base}-${number}`
        taken.add(sku.toUpperCase())
        return sku
    })
}

/* Seller dashboard */

// How many sizes a product has, their stock together, and how many are low or sold out
export const getStockSummary = (product) => {
    const stocks = (product.variants || []).map(variant => variant.stock || 0)
    return {
        sizes: stocks.length,
        total: stocks.reduce((sum, stock) => sum + stock, 0),
        low: stocks.filter(stock => getStatus(stock) === 'low').length,
        out: stocks.filter(stock => getStatus(stock) === 'out').length,
    }
}
