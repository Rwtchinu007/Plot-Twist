import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { primaryButton } from '../styles'

// Shown instead of a page that could not be loaded or that broke, e.g. when the connection drops
// or when a new version of the shop came online while this tab was open. Loading again solves both.
const ErrorPage = () => {
    const error = useRouteError()

    useEffect(() => { console.error(error) }, [ error ])

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-porcelain px-6 text-center font-sans text-obsidian">
            <h1 className="font-display text-3xl tracking-[-0.01em] lg:text-4xl">This page did not load</h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">Check your connection and load it again.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
                <button type="button" onClick={() => window.location.reload()} className={primaryButton}>Load again</button>
                <a href="/" className="text-[13px] underline underline-offset-4 hover:text-burgundy">Go to the home page</a>
            </div>
        </main>
    )
}

export default ErrorPage
