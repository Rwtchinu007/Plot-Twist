// The shop shows every colour of a product as its own card, like separate pieces on a rail.
// It is still one product in the database, so sizes, stock and the cart work as before.

const colorsOf = (product) => {
    const colors = (product.variants || [])
        .filter(variant => variant.images?.length)
        .map(variant => variant.attributes?.Color)
        .filter(color => color && color !== 'NA')
    return [ ...new Set(colors) ]
}

// Each card has its own id, used for React keys and for the wishlist
export const getCardId = (productId, color) => color ? `${productId}:${color}` : productId

// Shows the first colour of every product, then every second colour and so on,
// so colours of the same piece are spread out instead of sitting side by side.
export const getColorCards = (products) => {
    const rounds = []
    for (const product of products) {
        const colors = colorsOf(product)
        const choices = colors.length ? colors : [ null ]
        choices.forEach((color, round) => {
            rounds[ round ] = rounds[ round ] || []
            rounds[ round ].push({ id: getCardId(product._id, color), product, color })
        })
    }
    return rounds.flat()
}
