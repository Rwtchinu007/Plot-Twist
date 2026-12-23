import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'

// Two lines, two fonts: a clean modern sans, then an italic serif.
// The serif is set slightly bigger because its letters are naturally smaller.
const lines = [
    { text: 'Every fit', style: 'font-tight font-normal tracking-[-0.04em] text-[14vw] md:text-[4.4vw]' },
    { text: 'tells a story.', style: 'font-display italic tracking-[-0.015em] text-[16vw] md:text-[5vw]' },
]

// Campaign banner on the home page. The negative margin slides it under the transparent navbar.
// The text always sits in the open sky: above the models on phones, to their left on bigger screens.
const Hero = () => {
    return (
        <section className="relative -mt-14 overflow-hidden bg-[#517e9f] font-sans text-cream md:bg-obsidian lg:-mt-16">

            {/* Phones: the top padding adds more sky (same blue as the photo) to make room for the text */}
            <div className="relative animate-photo-in pt-[44vw] motion-reduce:animate-none md:pt-0">

                {/* On laptops the height follows the screen, but stays between 45vw and 56.25vw so no model is cropped */}
                <img
                    src="/hero_campaign.jpg"
                    alt="Four models in Plot Twist streetwear leaning on a green vintage car"
                    fetchPriority="high"
                    className="aspect-[19/20] w-full object-cover object-[55%_100%] [mask-image:linear-gradient(transparent,black_22%)] md:aspect-video md:[mask-image:none] lg:aspect-auto lg:h-[clamp(45vw,88svh,56.25vw)]"
                />

                {/* Shade behind the navbar, then behind the text on bigger screens */}
                <div className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-black/60 to-transparent md:h-32" />
                <div className="absolute inset-0 hidden bg-linear-to-r from-black/60 to-transparent to-45% md:block" />
            </div>

            <div className="absolute left-0 top-20 pl-4 sm:pl-6 md:top-[25%] lg:pl-10">
                <h1 aria-label="Every fit tells a story.">
                    {lines.map((line, index) => (
                        // The outer span hides each line until it slides up; the padding leaves room for the tail of the "y"
                        <span key={line.text} aria-hidden="true" className={`-mb-[0.2em] block overflow-hidden whitespace-nowrap pb-[0.2em] pr-[0.1em] leading-none ${line.style}`}>
                            <span
                                className="block animate-line-up motion-reduce:animate-none"
                                style={{ animationDelay: `${0.3 + index * 0.15}s` }}
                            >
                                {line.text}
                            </span>
                        </span>
                    ))}
                </h1>

                {/* Clear glass pill that softly fills with cream on hover */}
                <Link
                    to="/new-arrivals"
                    className="group mt-6 flex h-10 w-fit animate-fade-in items-center gap-2 rounded-full border border-cream/50 bg-cream/10 px-5 text-[13px] font-medium backdrop-blur-sm transition-colors duration-500 ease-out hover:border-cream hover:bg-cream hover:text-obsidian motion-reduce:animate-none md:mt-5 md:h-9 md:gap-2 md:px-4 md:text-xs lg:mt-9 lg:h-11 lg:gap-3 lg:px-6 lg:text-sm"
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
