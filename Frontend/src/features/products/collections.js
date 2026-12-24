// Campaign collections shown as banners on the home page.
// Each one opens the shop with the hand-picked products listed here, in this order.
// The title and colour must match the product exactly.
// The last word of the title gets the burgundy highlight on the banner.
export const collections = [
    {
        slug: 'butterfly-effect',
        title: 'The Butterfly Effect',
        text: 'One small print changes the whole outfit.',
        image: '/collection_butterfly',
        alt: 'Two models sitting back to back in black Butterfly T-shirts',
        products: [
            { title: 'Night Rider Cropped Tee', color: 'Black' },
            { title: 'Cut Off Story Tee', color: 'Black' },
            { title: 'Slouch Baggy Jeans', color: 'Light Blue' },
            { title: 'Solitude Spider Tee', color: 'Faded Black' },
            { title: 'Legendary Puff Print Tee', color: 'Black' },
            { title: 'Ice Fade Baggy Jeans', color: 'Ice Blue' },
            { title: 'Long Way Home Tee', color: 'Cobalt Blue' },
            { title: 'Caution Crew Tee', color: 'Black' },
        ],
    },
    {
        slug: 'off-script',
        title: 'Off Script',
        text: 'Cargos, camo and numbers that refuse to follow the plot.',
        image: '/collection_withlove',
        alt: 'Model on a city corner in a teal Withlove T-shirt and baggy denim',
        products: [
            { title: 'Eight Pocket Denim Cargos', color: 'Blue' },
            { title: 'Number 98 Raglan Tee', color: 'White & Blue' },
            { title: 'Freight Baggy Cargos', color: 'Grey' },
            { title: 'Coiled Dragon Tee', color: 'Green' },
            { title: 'Field Camo Cargos', color: 'Camo Green' },
            { title: 'Number 56 Stripe Tee', color: 'Black' },
            { title: 'Balloon Leg Jeans', color: 'Washed Black' },
            { title: 'Porcelain Skies Long Sleeve', color: 'Off White' },
        ],
    },
]
