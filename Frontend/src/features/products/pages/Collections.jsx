import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { useProduct } from '../hooks/useProduct'
import { cardSizes, responsive } from '../photos'
import ShopHeader from '../components/ShopHeader'

// One tile per product category; each opens the shop filtered to that category
const Collections = () => {
    const { handleGetAllProducts } = useProduct()
    const products = useSelector(state => state.product.products)
    const categories = [ ...new Set(products.map(product => product.category).filter(Boolean)) ]

    useEffect(() => {
        handleGetAllProducts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <main className="min-h-[60vh] px-4 py-14 font-sans text-obsidian sm:px-6 lg:py-20">
            <ShopHeader label="Collections" title="Pick your plot" />
            {categories.length === 0 && <p className="text-sm text-ash">New collections are on their way.</p>}

            <div className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                {categories.map(category => {
                    const items = products.filter(product => product.category === category)
                    const cover = items.find(product => product.images?.length)?.images[ 0 ].url || '/editorial_warm.webp'

                    return (
                        <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`} className="group">
                            <div className="isolate aspect-[2/3] overflow-hidden bg-porcelain-shade">
                                <img {...responsive(cover, cardSizes)} alt="" loading="lazy" className="h-full w-full object-cover mix-blend-multiply transition-opacity duration-500 group-hover:opacity-80" />
                            </div>
                            <h2 className="mt-3 text-sm">{category}</h2>
                            <p className="mt-0.5 text-sm text-ash">{items.length} {items.length === 1 ? 'piece' : 'pieces'}</p>
                        </Link>
                    )
                })}
            </div>
        </main>
    )
}

export default Collections
