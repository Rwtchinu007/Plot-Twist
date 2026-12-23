// Chooses the pieces for the three product rows on the home page.
// Change these two lines when the season changes.
const leadCategories = [ 'Jackets & Sweatshirts', 'Knitwear' ]
const hiddenCategories = [ 'Shorts' ]

const rank = (category) => leadCategories.includes(category) ? leadCategories.indexOf(category) : leadCategories.length

// Takes the newest piece from each category in turn, so the row is a mix rather than twelve jackets
export const getHomePicks = (products, gender, count = 12) => {
    const groups = {}
    products
        .filter(product => product.gender === gender && !hiddenCategories.includes(product.category))
        .sort((a, b) => b._id.localeCompare(a._id))
        .forEach(product => {
            groups[ product.category ] = groups[ product.category ] || []
            groups[ product.category ].push(product)
        })

    const categories = Object.keys(groups).sort((a, b) => rank(a) - rank(b))
    const picks = []
    for (let round = 0; picks.length < count; round++) {
        const newPicks = categories.map(category => groups[ category ][ round ]).filter(Boolean)
        if (newPicks.length === 0) break
        picks.push(...newPicks)
    }
    return picks.slice(0, count)
}

// The two themes for the row under the hero
const themes = [
    {
        title: 'New arrivals',
        viewAllTo: '/new-arrivals',
        getPool: (products) => [ ...products ].sort((a, b) => b._id.localeCompare(a._id)).slice(0, 50),
    },
    {
        title: 'The winter drop',
        viewAllTo: `/shop?category=${encodeURIComponent(leadCategories[ 0 ])}`,
        getPool: (products) => products.filter(product => leadCategories.includes(product.category)),
    },
]

// Picked once when the site is opened, so the row changes on every visit
// but stays the same while someone moves between pages.
const theme = themes[ Math.floor(Math.random() * themes.length) ]
const randomOrder = {}
const getRandom = (id) => {
    if (randomOrder[ id ] === undefined) randomOrder[ id ] = Math.random()
    return randomOrder[ id ]
}

// "exclude" holds the pieces already shown in the other rows, so nothing appears twice
export const getFeaturedRow = (products, exclude, count = 12) => {
    const available = products.filter(product => !exclude.includes(product) && !hiddenCategories.includes(product.category))
    const picks = theme.getPool(available)
        .sort((a, b) => getRandom(a._id) - getRandom(b._id))
        .slice(0, count)
    return { title: theme.title, viewAllTo: theme.viewAllTo, products: picks }
}
