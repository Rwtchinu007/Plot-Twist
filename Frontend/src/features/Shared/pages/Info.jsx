import { Link, useParams } from 'react-router'

// Text for the legal links in the footer. The real policies still have to be written.
const pages = {
    privacy: { title: 'Privacy policy', text: 'Our privacy policy is being written and will be published here.' },
    terms: { title: 'Terms of service', text: 'Our terms of service are being written and will be published here.' },
}

const Info = () => {
    const { page } = useParams()
    const { title, text } = pages[ page ] || { title: 'Page not found', text: 'This page does not exist.' }

    return (
        <main className="min-h-[60vh] px-4 py-14 font-sans text-obsidian sm:px-6 lg:py-20">
            <h1 className="font-display text-3xl tracking-[-0.01em] lg:text-[2rem]">{title}</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">{text}</p>
            <Link to="/shop" className="mt-8 inline-block text-sm underline underline-offset-4 transition-colors hover:text-burgundy">Back to the shop</Link>
        </main>
    )
}

export default Info
