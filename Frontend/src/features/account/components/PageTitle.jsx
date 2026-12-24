// The heading of each account page, with an optional button on the right
const PageTitle = ({ title, text, children }) => (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-10">
        <div>
            <h1 className="font-display text-3xl leading-tight tracking-[-0.01em] lg:text-4xl">{title}</h1>
            {text && <p className="mt-2 max-w-lg text-sm leading-relaxed text-ash">{text}</p>}
        </div>
        {children}
    </header>
)

export default PageTitle
