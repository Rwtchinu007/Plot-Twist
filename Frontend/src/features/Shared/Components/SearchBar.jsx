import { Search } from 'lucide-react'
import { useNavigate } from 'react-router'

// Opens the shop page filtered by what was typed, e.g. /shop?search=tee
const SearchBar = ({ className = '', autoFocus = false, onSearch }) => {
    const navigate = useNavigate()

    const handleSubmit = (e) => {
        e.preventDefault()
        const text = e.target.search.value.trim()
        navigate(text ? `/shop?search=${encodeURIComponent(text)}` : '/shop')
        onSearch?.()
    }

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className={`flex items-center gap-2.5 border-b border-current/30 transition-[border-color] focus-within:border-current ${className}`}
        >
            <button type="submit" aria-label="Search" className="cursor-pointer">
                <Search size={18} strokeWidth={1.5} />
            </button>
            <input
                type="search"
                name="search"
                aria-label="Search products"
                placeholder="Search"
                autoFocus={autoFocus}
                className="h-9 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-inherit placeholder:opacity-75 lg:text-[13px]"
            />
        </form>
    )
}

export default SearchBar
