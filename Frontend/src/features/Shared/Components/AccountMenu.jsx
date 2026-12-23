import { useState } from 'react'
import { Link } from 'react-router'
import { User } from 'lucide-react'

// Account icon. Signed out: goes to login. Signed in: opens a small menu.
const AccountMenu = ({ user, className }) => {
    const [ open, setOpen ] = useState(false)

    if (!user) {
        return (
            <Link to="/login" aria-label="Sign in" className={className}>
                <User size={20} strokeWidth={1.5} />
            </Link>
        )
    }

    return (
        <div className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
            <button
                type="button"
                aria-label="Account"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={className}
            >
                <User size={20} strokeWidth={1.5} />
            </button>

            {/* Invisible layer over the page: clicking anywhere outside closes the menu */}
            {open && <div className="fixed inset-0" onClick={() => setOpen(false)} />}

            {open && (
                <div className="absolute right-0 top-full mt-[13px] w-56 border border-obsidian/15 bg-porcelain p-5 text-[13px] text-obsidian">
                    <p className="truncate font-medium">{user.fullname}</p>
                    <p className="mt-1 truncate text-xs text-obsidian/80">{user.email}</p>
                    {user.role === 'seller' && (
                        <Link
                            to="/seller/dashboard"
                            onClick={() => setOpen(false)}
                            className="mt-4 block border-t border-obsidian/10 pt-4 font-medium transition-colors hover:text-burgundy"
                        >
                            Seller dashboard
                        </Link>
                    )}
                </div>
            )}
        </div>
    )
}

export default AccountMenu
