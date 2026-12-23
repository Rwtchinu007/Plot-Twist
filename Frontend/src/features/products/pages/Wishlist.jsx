import { Link } from 'react-router'

// Placeholder until saving products is built
const Wishlist = () => {
    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center font-sans text-obsidian">
            <h1 className="text-2xl font-medium tracking-tight">Your wishlist is empty</h1>
            <p className="mt-3 text-sm text-obsidian/70">Saving pieces is coming soon.</p>
            <Link to="/shop" className="mt-8 bg-obsidian px-8 py-3.5 text-[13px] font-medium text-cream transition-colors hover:bg-obsidian/85">
                Browse the shop
            </Link>
        </main>
    )
}

export default Wishlist
