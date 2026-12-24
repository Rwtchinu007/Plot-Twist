// The heading on the shop pages: a small plain label, a large title with its last word in burgundy italics,
// and a short line with the number of pieces
const ShopHeader = ({ label, title, text, count }) => {
    const words = title.split(' ')
    const lastWord = words.pop()

    return (
        <header className="mb-8 lg:mb-12">
            <p className="text-[13px] text-ash">{label}</p>
            <h1 className="mt-2 font-display text-[2.5rem] leading-[1.05] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
                {words.join(' ')} <em className="text-burgundy">{lastWord}</em>
            </h1>
            <div className="mt-4 flex min-h-5 flex-wrap items-baseline justify-between gap-x-8 gap-y-1 text-sm text-ash">
                {text && <p>{text}</p>}
                {count > 0 && <p>{count} {count === 1 ? 'piece' : 'pieces'}</p>}
            </div>
        </header>
    )
}

export default ShopHeader
