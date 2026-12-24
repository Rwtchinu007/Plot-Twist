import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { ArrowRight, Mail } from 'lucide-react'
import { collections } from '../../products/collections'
import Logo from './Logo'

const instagramUrl = 'https://www.instagram.com/krw_verse/'
const twitterUrl = 'https://x.com/chinu_codes'
const linkedinUrl = 'https://www.linkedin.com/in/kshitiz-rawat0806/'

// Public: everyone can see this address. When it is empty, the email icon is hidden.
const contactEmail = 'rwtchinu007@gmail.com'

// Computers open a new message in Gmail, because many have no email program set up.
// Phones open their own email app.
const emailUrl = window.matchMedia?.('(pointer: coarse)').matches
    ? `mailto:${contactEmail}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`

// The line under a link grows from the left on hover
const linkStyle = 'relative inline-block py-0.5 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100'

const Footer = () => {
    const user = useSelector(state => state.auth.user)
    const [ message, setMessage ] = useState('')

    const columns = [
        {
            title: 'Shop',
            links: [
                { label: 'All products', to: '/shop' },
                { label: 'New arrivals', to: '/new-arrivals' },
                { label: 'Women', to: '/women' },
                { label: 'Men', to: '/men' },
            ],
        },
        {
            title: 'Collections',
            links: [
                ...collections.map(({ title, slug }) => ({ label: title, to: `/shop?collection=${slug}` })),
                { label: 'All categories', to: '/collections' },
            ],
        },
        {
            title: 'Account',
            links: [
                ...(user ? [] : [ { label: 'Sign in', to: '/login' } ]),
                { label: 'Wishlist', to: '/wishlist' },
                { label: 'Shopping cart', to: '/cart' },
            ],
        },
        {
            title: 'Legal',
            links: [
                { label: 'Privacy Policy', to: '/info/privacy' },
                { label: 'Terms and Conditions', to: '/info/terms' },
            ],
        },
    ]

    const handleSubscribe = (e) => {
        e.preventDefault()
        // Sending the email needs a backend route first, so be honest about it for now
        setMessage('Sign-ups open soon. Your email was not saved.')
    }

    return (
        <footer className="bg-porcelain px-4 font-sans text-obsidian sm:px-6">

            {/* Oversized logo between two lines */}
            <Link to="/" className="flex justify-center border-y border-obsidian/15 py-8 lg:py-10">
                <Logo className="h-auto w-[86%] max-w-[760px] md:w-[62%] lg:w-[42%]" />
            </Link>

            <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,4fr)]">

                {/* Newsletter and social */}
                <div className="border-b border-obsidian/15 py-9 md:border-b-0 md:border-r md:pr-6 lg:py-11">
                    <h2 className="font-mono text-[13px]">Newsletter</h2>
                    <form onSubmit={handleSubscribe} className="mt-5 flex items-center border-b border-obsidian/30 transition-colors duration-300 focus-within:border-obsidian">
                        <input
                            type="email"
                            name="email"
                            required
                            autoComplete="email"
                            aria-label="Email address"
                            placeholder="you@example.com"
                            className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ash/80 lg:text-[13px]"
                        />
                        <button type="submit" aria-label="Subscribe" className="group flex size-10 shrink-0 cursor-pointer items-center justify-end">
                            <ArrowRight size={16} strokeWidth={1.75} className="transition-transform duration-300 group-hover:translate-x-1" />
                        </button>
                    </form>
                    <p role="status" className="mt-3 text-xs leading-relaxed text-ash">
                        {message || 'Exclusive drops and offers. Unsubscribe any time.'}
                    </p>

                    {/* Replace these with the Plot Twist profile links once the accounts exist */}
                    <div className="-ml-2.5 mt-5 flex">
                        <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex size-10 items-center justify-center transition-colors hover:text-burgundy">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                                <circle cx="12" cy="12" r="4.25" />
                                <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
                            </svg>
                        </a>
                        <a href={twitterUrl} target="_blank" rel="noreferrer" aria-label="Twitter (X)" className="flex size-10 items-center justify-center transition-colors hover:text-burgundy">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                        </a>
                        <a href={linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="flex size-10 items-center justify-center transition-colors hover:text-burgundy">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.79 2.66 4.79 6.12V21h-4v-5.01c0-1.2-.02-2.73-1.67-2.73-1.66 0-1.92 1.3-1.92 2.64V21H9.5V9.75Z" />
                            </svg>
                        </a>
                        {contactEmail && (
                            <a href={emailUrl} target="_blank" rel="noreferrer" aria-label="Email us" className="flex size-10 items-center justify-center transition-colors hover:text-burgundy">
                                <Mail size={19} strokeWidth={1.75} />
                            </a>
                        )}
                    </div>
                </div>

                {/* Links */}
                <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-9 py-9 md:pl-8 lg:grid-cols-4 lg:py-11 lg:pl-12">
                    {columns.map(column => (
                        <div key={column.title}>
                            <h2 className="font-mono text-[13px]">{column.title}</h2>
                            <ul className="mt-4 space-y-1 text-[13px] text-ash">
                                {column.links.map(link => (
                                    <li key={link.label}>
                                        <Link to={link.to} className={`${linkStyle} transition-colors hover:text-obsidian`}>{link.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>

            <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-obsidian/15 py-5 font-mono text-[11px] uppercase">
                <p>© Plot Twist {new Date().getFullYear()}</p>
                <p>Dress against the <span className="text-burgundy">script</span></p>
            </div>
        </footer>
    )
}

export default Footer
