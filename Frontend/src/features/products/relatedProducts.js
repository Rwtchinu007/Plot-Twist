// Which kinds of pieces are worn together
const bottoms = [ 'Jeans', 'Trousers & Joggers', 'Cargos', 'Shorts', 'Skirts' ]
const shoes = [ 'Sneakers' ]

const kindOf = (category) => bottoms.includes(category) ? 'bottom' : shoes.includes(category) ? 'shoes' : 'top'

// One from each matching category in turn, so the suggestions are varied
const getToWearWith = (others, current) => {
    const groups = {}
    for (const product of others) {
        if (kindOf(product.category) === kindOf(current.category)) continue
        groups[ product.category ] = groups[ product.category ] || []
        groups[ product.category ].push(product)
    }
    const toWearWith = []
    for (let round = 0; round < 6; round++) {
        toWearWith.push(...Object.values(groups).map(group => group[ round ]).filter(Boolean))
    }
    return toWearWith
}

const hasStock = (product) => (product.variants || []).some(variant => variant.stock > 0)

// Up to 12 pieces to wear with what is in the cart, taking turns between the pieces in it
export const getCartSuggestions = (products, cartProducts) => {
    const inCart = new Set(cartProducts.map(product => product._id))
    const rows = cartProducts.map(current =>
        getToWearWith(products.filter(product => !inCart.has(product._id) && product.gender === current.gender && hasStock(product)), current))

    const picks = new Set()
    for (let index = 0; picks.size < 12 && rows.some(row => index < row.length); index++) {
        rows.forEach(row => { if (row[ index ]) picks.add(row[ index ]) })
    }
    return [ ...picks ].slice(0, 12)
}

// Up to 12 pieces for the product page: similar ones first, then pieces to wear with it
export const getRelatedProducts = (products, current) => {
    const others = products.filter(product => product._id !== current._id && product.gender === current.gender)

    // 2 points for the same type (e.g. Hoodies), 1 for the same category
    const score = (product) =>
        (product.category === current.category ? 1 : 0) + (current.subcategory && product.subcategory === current.subcategory ? 2 : 0)
    const similar = others
        .filter(product => score(product) > 0)
        .sort((a, b) => score(b) - score(a))
        .slice(0, 6)

    return [ ...similar, ...getToWearWith(others, current) ].slice(0, 12)
}
