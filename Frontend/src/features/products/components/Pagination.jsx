import { Link, useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Page numbers to show: always the first, the last and the ones around the current page.
// A jump in the numbers becomes a "…", e.g. 1 … 4 5 6 … 11
const getItems = (page, pageCount) => {
    const items = []
    let previous = 0
    for (let number = 1; number <= pageCount; number++) {
        const isEdge = number === 1 || number === pageCount
        if (!isEdge && Math.abs(number - page) > 1) continue
        if (number - previous > 1) items.push(`gap-${number}`)
        items.push(number)
        previous = number
    }
    return items
}

const boxStyle = 'flex size-10 items-center justify-center text-sm transition-colors duration-300'

// The page lives in the address (?page=2), so refresh, back and sharing a link all work
const Pagination = ({ page, pageCount }) => {
    const [ searchParams ] = useSearchParams()

    if (pageCount <= 1) return null

    const linkTo = (number) => {
        const params = new URLSearchParams(searchParams)
        if (number === 1) params.delete('page')
        else params.set('page', number)
        return { search: params.toString() }
    }

    const arrow = (number, label, icon) => {
        const isDisabled = number < 1 || number > pageCount
        return isDisabled
            ? <span aria-hidden="true" className={`${boxStyle} text-obsidian/25`}>{icon}</span>
            : <Link to={linkTo(number)} aria-label={label} className={`${boxStyle} hover:text-burgundy`}>{icon}</Link>
    }

    return (
        <nav aria-label="Pages" className="mt-14 flex items-center justify-center sm:gap-1 lg:mt-20">
            {arrow(page - 1, 'Previous page', <ChevronLeft size={18} strokeWidth={1.5} />)}

            {getItems(page, pageCount).map(item => typeof item === 'number' ? (
                <Link
                    key={item}
                    to={linkTo(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? 'page' : undefined}
                    className={`${boxStyle} ${item === page ? 'bg-obsidian text-porcelain' : 'hover:text-burgundy'}`}
                >
                    {item}
                </Link>
            ) : (
                <span key={item} className="w-5 text-center text-sm text-ash sm:w-8">…</span>
            ))}

            {arrow(page + 1, 'Next page', <ChevronRight size={18} strokeWidth={1.5} />)}
        </nav>
    )
}

export default Pagination
