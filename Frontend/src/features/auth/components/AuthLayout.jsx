import { Link } from 'react-router'
import Logo from '../../Shared/Components/Logo'
import ContinueWithGoogle from './ContinueWithGoogle'

const serif = { fontFamily: "'Instrument Serif', serif" }

// Shared design for the login and register pages.
// Mobile and tablet: logo and form only. Laptop and up (lg): photo on the left, form on the right.
// "roomy" adds space between sections, so the shorter login form fills the card like register does.
const AuthLayout = ({ image, title, subtitle, switchText, switchLabel, switchTo, roomy, children }) => {
    return (
        <div
            className="min-h-screen bg-white text-[#111] sm:flex sm:items-center sm:justify-center sm:bg-[#f4f1ec] sm:p-10 lg:p-12"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <link
                href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap"
                rel="stylesheet"
            />

            <main className="w-full bg-white p-2 sm:max-w-[520px] sm:rounded-3xl sm:shadow-xl sm:shadow-black/5 lg:grid lg:min-h-[690px] lg:max-w-[1200px] lg:grid-cols-2 lg:[zoom:0.9]">

                {/* Photo (laptop and up). The media query stops phones from downloading it */}
                <div className="relative hidden overflow-hidden rounded-2xl text-white lg:block">
                    <picture>
                        <source media="(min-width: 1024px)" srcSet={image} />
                        <img alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_12%]" />
                    </picture>
                    <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/15 to-black/85" />

                    <Link to="/" className="absolute left-8 top-7">
                        <Logo className="h-14 w-auto" />
                    </Link>

                    <div className="absolute bottom-7 left-8">
                        <p className="text-6xl leading-none tracking-tight" style={serif}>
                            Dress against <br />
                            <em>the script.</em>
                        </p>
                        <p className="mt-3 text-sm text-white/85">Not your usual story.</p>
                    </div>
                </div>

                {/* Form */}
                <div className="mx-auto flex w-full max-w-[464px] flex-col px-4 py-7 sm:px-6">
                    <Link to="/" className="mb-10 self-start lg:hidden">
                        <Logo className="h-12 w-auto" />
                    </Link>

                    <header className={`mb-6 ${roomy ? 'lg:mb-10' : ''}`}>
                        <h1 className="text-[44px] leading-none tracking-tight" style={serif}>{title}</h1>
                        <p className="mt-2 text-sm text-[#66625d]">{subtitle}</p>
                    </header>

                    {children}

                    <div className={`my-4 flex items-center gap-4 text-xs text-[#66625d] ${roomy ? 'lg:my-8' : ''}`}>
                        <span className="h-px flex-1 bg-[#dedad4]" />
                        or continue with
                        <span className="h-px flex-1 bg-[#dedad4]" />
                    </div>

                    <ContinueWithGoogle />

                    {/* mt-auto keeps this at the bottom of the card on both pages */}
                    <footer className="mt-auto pt-6 text-center text-[#66625d]">
                        <p className="text-sm">
                            {switchText}{' '}
                            <Link to={switchTo} className="font-semibold text-[#111] underline underline-offset-4">
                                {switchLabel}
                            </Link>
                        </p>
                        <p className="mt-2 text-xs">
                            By continuing, you agree to our Terms &amp; Conditions and Privacy Policy.
                        </p>
                    </footer>
                </div>
            </main>
        </div>
    )
}

export default AuthLayout
