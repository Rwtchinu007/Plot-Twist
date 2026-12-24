import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'

// Two lines, two fonts: a clean modern sans, then an italic serif.
// The serif is set slightly bigger because its letters are naturally smaller.
const lines = [
    { text: 'Every fit', style: 'font-sans font-normal tracking-[-0.04em] text-[14vw] md:text-[4.4vw]' },
    { text: 'tells a story.', style: 'font-display italic tracking-[-0.03em] text-[13.5vw] md:text-[4.3vw]' },
]

// Campaign banner on the home page. The negative margin slides it under the transparent navbar.
// The text always sits in the open sky: above the models on phones, to their left on bigger screens.
const Hero = () => {
    return (
        <section className="relative -mt-14 overflow-hidden bg-[#517e9f] font-sans text-porcelain md:bg-obsidian lg:-mt-16">

            {/* Phones: the top padding adds more sky (same blue as the photo) to make room for the text */}
            <div className="relative animate-photo-in pt-[44vw] motion-reduce:animate-none md:pt-0">

                {/* On laptops the height follows the screen, but stays between 45vw and 56.25vw so no model is cropped */}
                <img
                    // The same list is preloaded in index.html
                    src="/hero_campaign-2000.webp"
                    srcSet="/hero_campaign-960.webp 960w, /hero_campaign-1400.webp 1400w, /hero_campaign-2000.webp 2000w"
                    sizes="(min-width: 768px) 100vw, 190vw"
                    alt="Four models in Plot Twist streetwear leaning on a green vintage car"
                    fetchPriority="high"
                    className="aspect-[19/20] w-full object-cover object-[55%_100%] [mask-image:linear-gradient(transparent,black_22%)] md:aspect-video md:[mask-image:none] lg:aspect-auto lg:h-[clamp(45vw,88svh,56.25vw)]"
                />

                {/* Shade behind the navbar, then behind the text on bigger screens */}
                <div className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-black/60 to-transparent md:h-32" />
                <div className="absolute inset-0 hidden bg-linear-to-r from-black/60 to-transparent to-45% md:block" />
            </div>

            <div className="absolute left-0 top-20 pl-4 sm:pl-6 md:top-[25%]">
                <h1 aria-label="Every fit tells a story.">
                    {lines.map((line, index) => (
                        // Each line fades in while rising slightly, the second just after the first
                        <span
                            key={line.text}
                            aria-hidden="true"
                            className={`block animate-line-in whitespace-nowrap leading-none motion-reduce:animate-none ${line.style}`}
                            style={{ animationDelay: `${0.3 + index * 0.2}s` }}
                        >
                            {line.text}
                        </span>
                    ))}
                </h1>

                {/* Clear glass pill that softly fills with light on hover */}
                <Link
                    to="/new-arrivals"
                    className="group mt-6 flex h-10 w-fit animate-fade-in items-center gap-2 rounded-full border border-porcelain/50 bg-porcelain/10 px-5 text-[13px] font-medium backdrop-blur-sm transition-colors duration-500 ease-out hover:border-porcelain hover:bg-porcelain hover:text-obsidian motion-reduce:animate-none md:mt-5 md:h-9 md:gap-2 md:px-4 md:text-xs lg:mt-9 lg:h-11 lg:gap-3 lg:px-6 lg:text-sm"
                    style={{ animationDelay: '0.9s' }}
                >
                    Explore the drop
                    <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-500 ease-out group-hover:translate-x-1" />
                </Link>
            </div>
        </section>
    )
}

export default Hero
