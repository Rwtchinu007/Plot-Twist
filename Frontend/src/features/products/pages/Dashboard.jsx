import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { Plus, Search } from 'lucide-react'
import { useProduct } from '../hooks/useProduct'
import { getStockSummary } from '../inventory'
import { primaryButton, secondaryButton } from '../../Shared/styles'
import SellerProductCard from '../components/SellerProductCard'

const views = [
    { name: 'all', label: 'All pieces', matches: () => true },
    { name: 'low', label: 'Running low', matches: ({ low }) => low > 0 },
    { name: 'out', label: 'Sold-out sizes', matches: ({ out }) => out > 0 },
    { name: 'empty', label: 'No sizes yet', matches: ({ sizes }) => sizes === 0 },
]

const Dashboard = () => {
    const { handleGetSellerProduct } = useProduct()
    const products = useSelector(state => state.product.sellerProducts)
    const [ status, setStatus ] = useState('loading') // 'loading', 'ready' or 'failed'
    const [ view, setView ] = useState('all')
    const [ search, setSearch ] = useState('')

    const load = () => handleGetSellerProduct()
        .then(() => setStatus('ready'))
        .catch(() => setStatus('failed'))

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { load() }, [])

    // MongoDB ids start with the creation time, so the biggest id is the newest product
    const items = [ ...products ]
        .sort((a, b) => b._id.localeCompare(a._id))
        .map(product => ({ product, summary: getStockSummary(product) }))
    const total = items.reduce((sum, { summary }) => sum + summary.total, 0)

    // Views with nothing in them are hidden, except the one that is open
    const tabs = views
        .map(tab => ({ ...tab, count: items.filter(({ summary }) => tab.matches(summary)).length }))
        .filter(tab => tab.name === 'all' || tab.name === view || tab.count > 0)
    const activeView = views.find(({ name }) => name === view)
    const shown = items.filter(({ product, summary }) =>
        activeView.matches(summary) && product.title.toLowerCase().includes(search.trim().toLowerCase()))

    // Shows the saved list right away when coming back, while a fresh one loads
    const isReady = status === 'ready' || products.length > 0

    return (
        <main className="min-h-screen bg-porcelain font-sans text-obsidian">
            <div className="px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-12">
                <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                    <div>
                        <h1 className="font-display text-3xl leading-tight tracking-[-0.01em] lg:text-4xl">Your pieces</h1>
                        {products.length > 0 && <p className="mt-1.5 text-sm text-ash">{products.length} {products.length === 1 ? 'piece' : 'pieces'}, {total.toLocaleString('en-IN')} in stock</p>}
                    </div>
                    <Link to="/seller/create-product" className={primaryButton}><Plus size={16} strokeWidth={1.5} /> New listing</Link>
                </header>

                {!isReady ? (
                    status === 'failed' ? (
                        <div role="alert" className="py-20 text-center">
                            <p className="font-display text-2xl tracking-[-0.01em]">Something went wrong.</p>
                            <p className="mt-3 text-sm text-ash">Your pieces could not be loaded. Check your connection and try again.</p>
                            <button type="button" onClick={() => { setStatus('loading'); load() }} className={`${secondaryButton} mt-7`}>Try again</button>
                        </div>
                    ) : (
                        <div aria-busy="true" aria-label="Loading your pieces" className="grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                            {[ 1, 2, 3, 4 ].map(card => <div key={card} className="aspect-[2/3] bg-porcelain-shade motion-safe:animate-pulse" />)}
                        </div>
                    )
                ) : products.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-display text-2xl tracking-[-0.01em]">Nothing listed yet.</p>
                        <p className="mt-2 text-sm text-ash">List a piece and it shows up here and in the shop.</p>
                    </div>
                ) : (
                    <>
                        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between lg:mb-10">
                            <div role="group" aria-label="Filter by stock" className="-mx-4 flex gap-6 overflow-x-auto px-4 text-[13px] [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.name}
                                        type="button"
                                        aria-pressed={view === tab.name}
                                        onClick={() => setView(tab.name)}
                                        className={`shrink-0 cursor-pointer border-b py-2 transition-colors duration-300 ${view === tab.name ? 'border-obsidian font-medium' : 'border-transparent text-ash hover:text-obsidian'}`}
                                    >
                                        {tab.label} <span className="ml-0.5 tabular-nums text-ash">{tab.count}</span>
                                    </button>
                                ))}
                            </div>
                            <label className="flex h-11 items-center gap-2.5 border-b border-obsidian/25 transition-colors focus-within:border-obsidian md:w-60">
                                <Search size={16} strokeWidth={1.5} className="shrink-0" />
                                <input type="search" aria-label="Search your pieces" placeholder="Search your pieces" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-ash/70 sm:text-[13px]" />
                            </label>
                        </div>

                        {shown.length > 0 ? (
                            <div className="grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                                {shown.map(({ product }) => <SellerProductCard key={product._id} product={product} />)}
                            </div>
                        ) : (
                            <p role="status" className="py-20 text-center text-sm text-ash">{search ? `Nothing matches “${search}”.` : 'Nothing here right now.'}</p>
                        )}
                    </>
                )}
            </div>
        </main>
    )
}

export default Dashboard
