import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { NavLink, Outlet, useLocation } from 'react-router'
import { LogOut } from 'lucide-react'
import Avatar from '../../Shared/Components/Avatar'
import { getAccountLinks } from '../../Shared/accountLinks'
import ResendLink from '../components/ResendLink'
import { useLogout } from '../../auth/hook/useLogout'

// Laptops: a list on the left. Phones and tablets: one row under the name that scrolls sideways.
const linkStyle = ({ isActive }) =>
    `flex shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap border-b py-3 text-[13px] transition-colors hover:text-burgundy disabled:opacity-50 lg:border-b-0 lg:border-l lg:py-2.5 lg:pl-5 ${isActive ? 'border-obsidian font-medium text-obsidian' : 'border-transparent text-ash'}`

const AccountLayout = () => {
    const user = useSelector(state => state.auth.user)
    const { handleLogout, isLoggingOut } = useLogout()
    const { pathname } = useLocation()
    const navRef = useRef(null)

    // On phones, bring the current page's tab into view
    useEffect(() => {
        const nav = navRef.current
        const active = nav.querySelector('[aria-current="page"]')
        if (active) nav.scrollTo({ left: active.offsetLeft - nav.offsetLeft - 16 })
    }, [ pathname ])

    return (
        <div className="mx-auto min-h-[75vh] max-w-7xl px-4 pb-20 pt-8 font-sans text-obsidian sm:px-6 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-20 lg:pb-28 lg:pt-16">
            <aside className="mb-10 lg:sticky lg:top-28 lg:mb-0 lg:self-start">
                <div className="flex items-center gap-4 lg:mb-8">
                    <Avatar user={user} className="size-12 text-base" />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{user.fullname}</p>
                        <p className="mt-0.5 truncate text-[13px] text-ash">{user.email}</p>
                    </div>
                </div>

                <nav ref={navRef} aria-label="Account" className="-mx-4 mt-5 flex gap-6 overflow-x-auto border-b border-obsidian/10 px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:flex-col lg:gap-0 lg:border-b-0 lg:overflow-visible lg:border-l lg:px-0 lg:*:-ml-px">
                    {getAccountLinks(user).map(link => (
                        <NavLink key={link.to} to={link.to} end={link.end} className={linkStyle}>
                            <link.icon size={16} strokeWidth={1.5} className="hidden lg:block" /> {link.label}
                        </NavLink>
                    ))}
                    <button type="button" disabled={isLoggingOut} onClick={handleLogout} className={linkStyle({ isActive: false })}>
                        <LogOut size={16} strokeWidth={1.5} className="hidden lg:block" /> {isLoggingOut ? 'Logging out…' : 'Logout'}
                    </button>
                </nav>
            </aside>

            <main className="min-w-0">
                {!user.emailVerified && (
                    <div className="mb-10 border border-obsidian/15 p-5 text-sm">
                        <p className="font-medium">Confirm your email</p>
                        <p className="mb-3 mt-1 leading-relaxed text-ash">We send a link to {user.email}. Opening it shows that the address is yours.</p>
                        <ResendLink />
                    </div>
                )}
                <Outlet />
            </main>
        </div>
    )
}

export default AccountLayout
