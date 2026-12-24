import { Link } from 'react-router'
import { collections } from '../collections'

// Two campaign photos: stacked on phones, side by side from tablets up
const CollectionBanners = () => {
    return (
        <section aria-label="Collections" className="grid gap-2 bg-porcelain px-4 font-sans sm:px-6 md:grid-cols-2">
            {collections.map(collection => {
                const words = collection.title.split(' ')
                const lastWord = words.pop()

                return (
                    <Link
                        key={collection.slug}
                        to={`/shop?collection=${collection.slug}`}
                        className="group relative block aspect-[6/5] overflow-hidden text-porcelain"
                    >
                        <img
                            src={`${collection.image}-1350.webp`}
                            srcSet={`${collection.image}-700.webp 700w, ${collection.image}-1350.webp 1350w`}
                            sizes="(min-width: 768px) 50vw, 100vw"
                            alt={collection.alt}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        {/* Shade only the bottom, where the text sits */}
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-obsidian/80 to-transparent" />

                        <div className="absolute bottom-4 left-4 lg:bottom-7 lg:left-7">
                            <h2 className="font-display text-2xl leading-none tracking-[-0.01em] sm:text-3xl lg:text-4xl">
                                {words.join(' ')} <em className="ml-0.5 inline-block bg-burgundy px-[0.25em] pb-[0.18em] pt-[0.06em]">{lastWord}</em>
                            </h2>
                            {/* A faint line is always there; a solid one draws over it on hover */}
                            <span className="relative mt-2 inline-block border-b border-porcelain/40 pb-1 text-[13px] sm:text-sm after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-porcelain after:transition-transform after:duration-500 group-hover:after:scale-x-100">
                                Shop the collection
                            </span>
                        </div>
                    </Link>
                )
            })}
        </section>
    )
}

export default CollectionBanners
