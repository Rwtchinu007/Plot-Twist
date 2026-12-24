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

// The row changes on every new visit, but stays the same when someone refreshes or moves between pages.
// That way the photos on screen are already in the browser's cache.
const getVisitNumber = () => {
    try {
        const saved = Number(sessionStorage.getItem('plot-twist-visit'))
        if (saved) return saved
        const visit = Math.ceil(Math.random() * 1e9)
        sessionStorage.setItem('plot-twist-visit', visit)
        return visit
    } catch {
        return 1 // storage is blocked
    }
}
const visit = getVisitNumber()
const theme = themes[ visit % themes.length ]

// A number that looks random but is always the same for the same piece during one visit
const getRandom = (id) => {
    let number = visit
    for (const letter of id) number = Math.imul(number ^ letter.charCodeAt(0), 16777619)
    return number >>> 0
}

// "exclude" holds the pieces already shown in the other rows, so nothing appears twice
export const getFeaturedRow = (products, exclude, count = 12) => {
    const available = products.filter(product => !exclude.includes(product) && !hiddenCategories.includes(product.category))
    const picks = theme.getPool(available)
        .sort((a, b) => getRandom(a._id) - getRandom(b._id))
        .slice(0, count)
    return { title: theme.title, viewAllTo: theme.viewAllTo, products: picks }
}
