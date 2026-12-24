import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'

// Full-width campaign banner between the men's and women's rows.
// Hovering rewrites the headline: a burgundy block wipes over "rules." and leaves "story."
// Laptops: the words sit in the dark space left of the model.
// Phones and tablets: the photo fades into a dark area below, which holds the words.
const RulesBanner = () => {
    return (
        <section aria-label="Rewrite the rules" className="group/banner relative overflow-hidden bg-obsidian font-sans text-porcelain">
            <div className="relative aspect-[5/6] sm:aspect-[4/3] lg:aspect-auto lg:h-[75svh] lg:min-h-[500px]">
                <img
                    src="/campaign_rules-1860.webp"
                    srcSet="/campaign_rules-960.webp 960w, /campaign_rules-1860.webp 1860w"
                    sizes="(min-width: 1024px) 100vw, 180vw"
                    alt="Model in a blue graphic T-shirt in front of a concrete tower at dusk"
                    loading="lazy"
                    className="h-full w-full object-cover object-[60%_100%] lg:object-[20%_60%]"
                />
                <div className="absolute inset-0 bg-linear-to-t from-obsidian to-transparent to-35% lg:bg-linear-to-r lg:from-obsidian/80 lg:to-50%" />
            </div>

            <div className="relative -mt-10 px-4 pb-12 sm:px-6 lg:absolute lg:inset-y-0 lg:left-0 lg:mt-0 lg:flex lg:flex-col lg:justify-center lg:pb-0">
                <h2 aria-label="Rewrite the rules." className="font-block text-[clamp(4.5rem,25vw,9.5rem)] uppercase leading-[1.04] tracking-[-0.01em] lg:text-[min(8.2vw,16svh)]">
                    <span className="block">Rewrite</span>
                    <span className="block">the</span>
                    {/* Both words share one grid cell, so "story." lands exactly on top of "rules." */}
                    <span className="grid w-fit">
                        <span className="[grid-area:1/1]">rules.</span>
                        <span
                            aria-hidden="true"
                            className="-mx-[0.08em] bg-burgundy px-[0.08em] [clip-path:inset(0_100%_0_0)] [grid-area:1/1] transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-focus-within/banner:[clip-path:inset(0)] group-hover/banner:[clip-path:inset(0)] motion-reduce:transition-none"
                        >
                            story.
                        </span>
                    </span>
                </h2>
                <p className="mt-4 font-display text-2xl italic tracking-[-0.01em] lg:text-[1.75rem]">Wear your own story.</p>

                {/* Same clear glass pill as the hero button */}
                <Link
                    to="/shop?collection=off-script"
                    className="group/link mt-6 flex h-11 w-fit items-center gap-3 rounded-full border border-porcelain/50 bg-porcelain/10 px-6 text-sm font-medium backdrop-blur-sm transition-colors duration-500 ease-out hover:border-porcelain hover:bg-porcelain hover:text-obsidian lg:mt-7"
                >
                    Cop the fit
                    <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-500 ease-out group-hover/link:translate-x-1" />
                </Link>
            </div>
        </section>
    )
}

export default RulesBanner
