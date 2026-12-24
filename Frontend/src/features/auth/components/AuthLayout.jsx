import { Link } from 'react-router'
import Logo from '../../Shared/Components/Logo'
import ContinueWithGoogle from './ContinueWithGoogle'

const serif = { fontFamily: 'var(--font-display)' }

// Shared design for the login and register pages.
// Mobile and tablet: logo and form only. Laptop and up (lg): photo on the left, form on the right.
// "roomy" adds space between sections, so the shorter login form fills the card like register does.
const AuthLayout = ({ image, title, subtitle, switchText, switchLabel, switchTo, roomy, hideGoogle, children }) => {
    return (
        <div
            className="min-h-screen bg-porcelain text-obsidian sm:flex sm:items-center sm:justify-center sm:bg-obsidian sm:p-10 lg:p-12"
            style={{ fontFamily: 'var(--font-sans)' }}
        >

            <main className="w-full bg-porcelain p-2 sm:max-w-[520px] sm:rounded-3xl lg:grid lg:min-h-[690px] lg:max-w-[1200px] lg:grid-cols-2 lg:[zoom:0.9]">

                {/* Photo (laptop and up). The media query stops phones from downloading it */}
                <div className="relative hidden overflow-hidden rounded-2xl text-porcelain lg:block">
                    <picture>
                        <source media="(min-width: 1024px)" srcSet={image} />
                        <img alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
                    </picture>
                    <div className="absolute inset-0 bg-linear-to-b from-obsidian/70 via-obsidian/15 to-obsidian/95" />

                    <Link to="/" className="absolute left-8 top-7">
                        <Logo className="h-14 w-auto" />
                    </Link>

                    <div className="absolute bottom-7 left-8">
                        <p className="text-6xl leading-none tracking-tight" style={serif}>
                            Dress against <br />
                            <em>the <span className="ml-1 mt-2.5 inline-block bg-burgundy px-3 pb-2 pt-0.5">script.</span></em>
                        </p>
                        <p className="mt-3 text-sm text-porcelain/85">Not your usual story.</p>
                    </div>
                </div>

                {/* Form */}
                <div className="mx-auto flex w-full max-w-[464px] flex-col px-4 py-7 sm:px-6">
                    <Link to="/" className="mb-10 self-start lg:hidden">
                        <Logo className="h-12 w-auto" />
                    </Link>

                    <header className={`mb-6 ${roomy ? 'lg:mb-10' : ''}`}>
                        <h1 className="text-[44px] leading-none tracking-tight" style={serif}>{title}</h1>
                        <p className="mt-2 text-sm text-obsidian/80">{subtitle}</p>
                    </header>

                    {children}

                    {!hideGoogle && (
                        <>
                            <div className={`my-4 flex items-center gap-4 text-xs text-obsidian/80 ${roomy ? 'lg:my-8' : ''}`}>
                                <span className="h-px flex-1 bg-obsidian/15" />
                                or continue with
                                <span className="h-px flex-1 bg-obsidian/15" />
                            </div>

                            <ContinueWithGoogle />
                        </>
                    )}

                    {/* mt-auto keeps this at the bottom of the card on both pages */}
                    <footer className="mt-auto pt-6 text-center text-obsidian/80">
                        <p className="text-sm">
                            {switchText}{' '}
                            <Link to={switchTo} className="font-semibold text-burgundy underline underline-offset-4">
                                {switchLabel}
                            </Link>
                        </p>
                        <p className="mt-2 text-xs">
                            By continuing, you agree to our{' '}
                            <Link to="/info/terms" className="underline underline-offset-2">Terms and Conditions</Link> and{' '}
                            <Link to="/info/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
                        </p>
                    </footer>
                </div>
            </main>
        </div>
    )
}

export default AuthLayout
