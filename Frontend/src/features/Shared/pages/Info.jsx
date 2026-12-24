import { Link, useParams } from 'react-router'
import { legalPages } from '../legal'
import { primaryButton } from '../styles'

// The privacy policy and the terms. Their text is in legal.js
const Info = () => {
    const { page } = useParams()
    const legal = legalPages[ page ]

    if (!legal) {
        return (
            <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center font-sans text-obsidian">
                <h1 className="font-display text-3xl tracking-[-0.01em]">Page not found</h1>
                <p className="mt-3 text-sm text-ash">This page does not exist.</p>
                <Link to="/shop" className={`${primaryButton} mt-8`}>Go to the shop</Link>
            </main>
        )
    }

    return (
        <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 font-sans text-obsidian sm:px-6 lg:pb-28 lg:pt-16">
            <header className="max-w-2xl">
                <p className="text-[13px] text-ash">Last updated {legal.updated}</p>
                <h1 className="mt-2 font-display text-4xl leading-tight tracking-[-0.01em] lg:text-5xl">{legal.title}</h1>
                <p className="mt-5 leading-relaxed text-ash">{legal.intro}</p>
            </header>

            <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-20">
                {/* On phones the page is short enough to scroll, so the list is only shown on laptops */}
                <nav aria-label="On this page" className="hidden self-start lg:sticky lg:top-28 lg:block">
                    <ul className="border-l border-obsidian/15 text-[13px]">
                        {legal.sections.map(({ id, title }) => (
                            <li key={id}><a href={`#${id}`} className="block py-1.5 pl-5 text-ash transition-colors hover:text-burgundy">{title}</a></li>
                        ))}
                    </ul>
                </nav>

                <div className="max-w-2xl">
                    {legal.sections.map(({ id, title, text, list, email }) => (
                        <section key={id} id={id} className="scroll-mt-24 border-t border-obsidian/15 py-7">
                            <h2 className="font-display text-xl tracking-[-0.01em]">{title}</h2>
                            {text && (
                                <p className="mt-3 text-[15px] leading-relaxed text-ash">
                                    {text}{email && <> <a href={`mailto:${email}`} className="text-obsidian underline underline-offset-4 hover:text-burgundy">{email}</a>.</>}
                                </p>
                            )}
                            {list && (
                                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ash marker:text-obsidian/40">
                                    {list.map(item => <li key={item}>{item}</li>)}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </main>
    )
}

export default Info
