import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { useProduct } from '../hooks/useProduct'
import ProductCard from '../components/ProductCard'
import { getColorCards } from '../colorCards'

const Wishlist = () => {
    const { handleGetAllProducts } = useProduct()
    const products = useSelector(state => state.product.products)
    const savedIds = useSelector(state => state.wishlist.ids)
    const savedCards = getColorCards(products).filter(card => savedIds.includes(card.id))

    useEffect(() => {
        handleGetAllProducts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (savedIds.length === 0 || (products.length > 0 && savedCards.length === 0)) {
        return (
            <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center font-sans text-obsidian">
                <h1 className="font-display text-3xl tracking-[-0.01em]">Nothing saved yet.</h1>
                <p className="mt-3 text-sm text-ash">Tap the heart on any piece to keep it here.</p>
                <Link to="/shop" className="mt-8 bg-obsidian px-8 py-3.5 text-[13px] font-medium text-porcelain transition-colors hover:bg-obsidian/85">
                    Browse the shop
                </Link>
            </main>
        )
    }

    return (
        <main className="min-h-[70vh] px-4 py-14 text-obsidian sm:px-6 lg:py-20">
            <h1 className="mb-6 font-display text-2xl tracking-[-0.01em] lg:mb-9 lg:text-[1.75rem]">Your wishlist</h1>
            <div className="grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                {savedCards.map(({ id, product, color }) => <ProductCard key={id} product={product} color={color} />)}
            </div>
        </main>
    )
}

export default Wishlist
