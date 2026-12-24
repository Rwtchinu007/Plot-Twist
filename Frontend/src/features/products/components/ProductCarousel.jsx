import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import ProductCard from './ProductCard'
import ProductCardSkeleton from './ProductCardSkeleton'
import { getColorCards } from '../colorCards'

// Hidden on phones, where people swipe
const arrowStyle = 'hidden size-8 cursor-pointer items-center justify-center border border-porcelain-dark transition-colors duration-300 sm:flex hover:border-obsidian disabled:cursor-default disabled:border-porcelain-dark disabled:text-obsidian/35'

// Each width is the row minus the gaps, shared between the visible cards
const cardWidth = 'w-[calc((100%-0.5rem)/2)] shrink-0 snap-start md:w-[calc((100%-1rem)/3)] lg:w-[calc((100%-1.5rem)/4)]'

// A row of products: 2 on phones, 3 on tablets, 4 on laptops.
// The browser handles swiping and snapping; the arrows move the row by one full view.
// While "isLoading" it shows placeholders of the same size, so the page below stays in place.
// "priority" is for a row near the top: its first photos start loading right away.
const ProductCarousel = ({ title, products, viewAllTo, className = '', isLoading = false, priority = false }) => {
    // One card per product, in its first colour
    const cards = getColorCards(products).slice(0, products.length)
    const listRef = useRef(null)
    const [ atStart, setAtStart ] = useState(true)
    const [ atEnd, setAtEnd ] = useState(false)

    const updateArrows = () => {
        const list = listRef.current
        if (!list) return
        setAtStart(list.scrollLeft <= 2)
        setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 2)
    }

    useEffect(() => {
        updateArrows()
        window.addEventListener('resize', updateArrows)
        return () => window.removeEventListener('resize', updateArrows)
    }, [ products.length ])

    const move = (direction) => {
        listRef.current.scrollBy({ left: direction * listRef.current.clientWidth })
    }

    if (products.length === 0 && !isLoading) return null

    return (
        <section aria-label={title} className={`bg-porcelain px-4 font-sans text-obsidian sm:px-6 ${className}`}>
            <div className="mb-6 flex items-center justify-between gap-4 lg:mb-9">
                <h2 className="font-display text-2xl tracking-[-0.01em] lg:text-[1.75rem]">{title}</h2>
                <div className="flex shrink-0 items-center gap-2">
                    {viewAllTo && <Link to={viewAllTo} className="text-sm underline underline-offset-4 transition-colors hover:text-burgundy sm:mr-4">View all</Link>}
                    <button type="button" aria-label="Previous products" disabled={atStart} onClick={() => move(-1)} className={arrowStyle}>
                        <svg viewBox="0 0 8 10" fill="currentColor" className="h-2" aria-hidden="true"><path d="M7 0v10L1 5z" /></svg>
                    </button>
                    <button type="button" aria-label="Next products" disabled={atEnd} onClick={() => move(1)} className={arrowStyle}>
                        <svg viewBox="0 0 8 10" fill="currentColor" className="h-2" aria-hidden="true"><path d="M1 0v10l6-5z" /></svg>
                    </button>
                </div>
            </div>

            <ul
                ref={listRef}
                aria-busy={isLoading || undefined}
                onScroll={updateArrows}
                className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
            >
                {products.length === 0
                    ? [ 1, 2, 3, 4 ].map(number => <li key={number} className={cardWidth}><ProductCardSkeleton /></li>)
                    : cards.map(({ id, product, color }, index) => (
                        <li key={id} className={cardWidth}>
                            <ProductCard product={product} color={color} priority={priority && index < 4} />
                        </li>
                    ))}
            </ul>
        </section>
    )
}

export default ProductCarousel
