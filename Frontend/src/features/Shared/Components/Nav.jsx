import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, NavLink, useLocation } from 'react-router'
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../../cart/hook/useCart'
import { useLogout } from '../../auth/hook/useLogout'
import { getMenuLinks } from '../accountLinks'
import Logo from './Logo'
import SearchBar from './SearchBar'
import AccountMenu from './AccountMenu'
import Avatar from './Avatar'

const links = [
    { label: 'Shop', to: '/shop' },
    { label: 'Women', to: '/women' },
    { label: 'Men', to: '/men' },
    { label: 'New Arrivals', to: '/new-arrivals' },
]

const iconStyle = 'flex size-9 cursor-pointer items-center justify-center transition-opacity duration-300 hover:opacity-60'

// The line under a link grows from the left on hover and stays on the current page
const linkStyle = ({ isActive }) =>
    `relative py-1 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 ${isActive ? 'after:scale-x-100' : 'after:scale-x-0'}`

const Nav = () => {
    const user = useSelector(state => state.auth.user)
    const cartItems = useSelector(state => state.cart.items)
    const authError = useSelector(state => state.auth.error)
    const { handleGetCart } = useCart()
    const { handleLogout, isLoggingOut } = useLogout()

    const [ menuOpen, setMenuOpen ] = useState(false)
    const [ searchOpen, setSearchOpen ] = useState(false)
    const [ scrolled, setScrolled ] = useState(false)

    // See-through over the home page photo, solid everywhere else
    const isHome = useLocation().pathname === '/'
    const transparent = isHome && !scrolled && !menuOpen && !searchOpen

    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)

    // Load the cart after sign in, so the cart shows the right count on every page
    useEffect(() => {
        if (user) handleGetCart().catch(console.error)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ user?.id ])

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        handleScroll()
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const closeAll = () => {
        setMenuOpen(false)
        setSearchOpen(false)
    }

    return (
        <header
            className={`sticky top-0 z-40 border-b font-sans transition-colors duration-300 ${transparent ? 'border-transparent text-porcelain' : 'border-obsidian/10 bg-porcelain text-obsidian'}`}
            onKeyDown={(e) => e.key === 'Escape' && closeAll()}
        >
            {/* Two equal side columns keep the logo in the exact centre */}
            <div className="grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-4 sm:px-6 lg:h-16">

                {/* Left */}
                <div>
                    <button
                        type="button"
                        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={menuOpen}
                        onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false) }}
                        className={`${iconStyle} -ml-2 lg:hidden`}
                    >
                        {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
                    </button>

                    <nav aria-label="Main" className="hidden gap-5 whitespace-nowrap text-[13px] font-medium tracking-wide lg:flex xl:gap-8">
                        {links.map(link => (
                            <NavLink key={link.to} to={link.to} className={linkStyle}>{link.label}</NavLink>
                        ))}
                    </nav>
                </div>

                {/* Centre */}
                <Link to="/" onClick={closeAll} className="transition-opacity duration-300 hover:opacity-70">
                    <Logo className="h-8 w-auto lg:h-9" />
                </Link>

                {/* Right */}
                <div className="-mr-2 flex items-center justify-end lg:gap-2">
                    <SearchBar className="mr-4 hidden w-44 lg:flex xl:w-52" />

                    <button
                        type="button"
                        aria-label={searchOpen ? 'Close search' : 'Open search'}
                        aria-expanded={searchOpen}
                        onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false) }}
                        className={`${iconStyle} lg:hidden`}
                    >
                        {searchOpen ? <X size={20} strokeWidth={1.5} /> : <Search size={20} strokeWidth={1.5} />}
                    </button>

                    <Link to="/wishlist" onClick={closeAll} aria-label="Wishlist" className={iconStyle}>
                        <Heart size={20} strokeWidth={1.5} />
                    </Link>

                    {/* On mobile the account links are inside the menu */}
                    <div className="hidden lg:block">
                        <AccountMenu user={user} className={iconStyle} />
                    </div>

                    <Link
                        to="/cart"
                        onClick={closeAll}
                        aria-label={`Shopping cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
                        className={`${iconStyle} relative`}
                    >
                        <ShoppingBag size={20} strokeWidth={1.5} />
                        {itemCount > 0 && (
                            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-medium leading-none text-porcelain">
                                {itemCount > 99 ? '99+' : itemCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>

            {authError && <p role="alert" className="bg-burgundy px-4 py-2.5 text-center text-[13px] text-porcelain">{authError}</p>}

            {/* Mobile search */}
            {searchOpen && (
                <div className="px-4 pb-4 sm:px-6 lg:hidden">
                    <SearchBar autoFocus onSearch={closeAll} />
                </div>
            )}

            {/* Mobile menu */}
            {menuOpen && (
                <div className="absolute inset-x-0 top-full flex h-[calc(100dvh-3.5rem)] flex-col justify-between overflow-y-auto border-t border-obsidian/10 bg-porcelain px-4 py-8 sm:px-6 lg:hidden">
                    <nav aria-label="Mobile" className="flex flex-col items-start gap-6 text-2xl font-medium tracking-tight">
                        {links.map(link => (
                            <NavLink key={link.to} to={link.to} onClick={closeAll} className={linkStyle}>{link.label}</NavLink>
                        ))}
                    </nav>

                    <div className="mt-10 flex flex-col items-start gap-4 border-t border-obsidian/10 pt-6 text-[15px] font-medium">
                        {user ? (
                            <>
                                <div className="flex items-center gap-3">
                                    <Avatar user={user} className="size-10 text-sm" />
                                    <div className="min-w-0">
                                        <p className="truncate">{user.fullname}</p>
                                        <p className="truncate text-[13px] font-normal text-ash">{user.email}</p>
                                    </div>
                                </div>
                                {getMenuLinks(user).map(link => <Link key={link.to} to={link.to} onClick={closeAll}>{link.label}</Link>)}
                                <button type="button" disabled={isLoggingOut} onClick={async () => { await handleLogout(); closeAll() }} className="cursor-pointer">
                                    {isLoggingOut ? 'Logging out…' : 'Logout'}
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Login</Link>
                                <Link to="/register">Register</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}

export default Nav
