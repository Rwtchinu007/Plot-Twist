import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { LogOut, User } from 'lucide-react'
import { useLogout } from '../../auth/hook/useLogout'
import { getMenuLinks } from '../accountLinks'
import Avatar from './Avatar'

const rowStyle = 'flex w-full cursor-pointer items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-obsidian/5 hover:text-burgundy focus-visible:bg-obsidian/5 focus-visible:outline-none'

// Account icon with a small menu. Signed out it offers login and register.
const AccountMenu = ({ user, className }) => {
    const [ open, setOpen ] = useState(false)
    const menuRef = useRef(null)
    const buttonRef = useRef(null)
    const { handleLogout, isLoggingOut } = useLogout()

    // Clicking or tabbing anywhere else closes the menu
    useEffect(() => {
        if (!open) return
        const closeOutside = (e) => { if (!menuRef.current.contains(e.target)) setOpen(false) }
        document.addEventListener('pointerdown', closeOutside)
        document.addEventListener('focusin', closeOutside)
        return () => {
            document.removeEventListener('pointerdown', closeOutside)
            document.removeEventListener('focusin', closeOutside)
        }
    }, [ open ])

    const handleKeyDown = (e) => {
        if (!open) return
        if (e.key === 'Escape') {
            setOpen(false)
            buttonRef.current.focus()
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            const rows = [ ...menuRef.current.querySelectorAll('[data-row]') ]
            const current = rows.indexOf(document.activeElement)
            const next = e.key === 'ArrowDown' ? current + 1 : current <= 0 ? rows.length - 1 : current - 1
            rows[ next % rows.length ].focus()
        }
    }

    const close = () => setOpen(false)

    return (
        <div ref={menuRef} className="relative" onKeyDown={handleKeyDown}>
            <button
                ref={buttonRef}
                type="button"
                aria-label={user ? `Account menu for ${user.fullname}` : 'Account menu'}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={className}
            >
                {user ? <Avatar user={user} className="size-6 text-[10px] ring-1 ring-current/40" /> : <User size={20} strokeWidth={1.5} />}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-[13px] w-64 animate-menu-in border border-obsidian/15 bg-porcelain text-[13px] text-obsidian">
                    {user ? (
                        <>
                            <div className="flex items-center gap-3 border-b border-obsidian/10 px-5 py-4">
                                <Avatar user={user} className="size-10 text-sm" />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">{user.fullname}</p>
                                    <p className="mt-0.5 truncate text-xs text-ash">{user.email}</p>
                                </div>
                            </div>
                            <nav aria-label="Account" className="py-2">
                                {getMenuLinks(user).map(link => (
                                    <Link key={link.to} data-row to={link.to} onClick={close} className={rowStyle}>
                                        <link.icon size={16} strokeWidth={1.5} /> {link.label}
                                    </Link>
                                ))}
                            </nav>
                            <div className="border-t border-obsidian/10 py-2">
                                <button type="button" data-row disabled={isLoggingOut} onClick={async () => { await handleLogout(); close() }} className={rowStyle}>
                                    <LogOut size={16} strokeWidth={1.5} /> {isLoggingOut ? 'Logging out…' : 'Logout'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="p-5">
                            <p className="font-display text-xl tracking-[-0.01em]">Your story starts here.</p>
                            <p className="mt-1.5 leading-relaxed text-ash">Sign in to see your orders and saved pieces.</p>
                            <Link data-row to="/login" onClick={close} className="mt-4 flex h-10 items-center justify-center bg-obsidian font-medium text-porcelain transition-colors hover:bg-obsidian/85">Login</Link>
                            <Link data-row to="/register" onClick={close} className="mt-2 flex h-10 items-center justify-center border border-obsidian/25 font-medium transition-colors hover:border-obsidian">Register</Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default AccountMenu
