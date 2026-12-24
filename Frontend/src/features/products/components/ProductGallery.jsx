import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { responsive } from '../photos'

const arrowStyle = 'flex size-10 cursor-pointer items-center justify-center bg-porcelain transition-colors duration-300 hover:bg-obsidian hover:text-porcelain'

// A sideways strip of photos. On laptops the extra space at the end lets the last photo slide out from behind the price card.
const ProductGallery = ({ images, title, discount }) => {
    const listRef = useRef(null)

    const move = (direction) => {
        const photo = listRef.current.firstElementChild
        listRef.current.scrollBy({ left: direction * (photo.offsetWidth + 8) })
    }

    return (
        <div className="relative">
            <ul
                ref={listRef}
                tabIndex={0} // lets the arrow keys scroll the photos
                aria-label={`Photos of ${title}`}
                className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:scroll-smooth lg:pr-[440px] [&::-webkit-scrollbar]:hidden"
            >
                {images.map((image, index) => (
                    <li key={image.url} className="isolate aspect-[3/4] w-[86vw] shrink-0 snap-start bg-porcelain-shade md:w-[48vw] lg:w-[33vw]">
                        <img
                            {...responsive(image.url, '(min-width: 1024px) 33vw, (min-width: 768px) 48vw, 86vw')}
                            alt={`${title}, photo ${index + 1} of ${images.length}`}
                            loading={index < 3 ? 'eager' : 'lazy'}
                            draggable={false}
                            className="h-full w-full object-cover mix-blend-multiply"
                        />
                    </li>
                ))}
            </ul>

            {discount > 0 && (
                <span className="absolute left-4 top-4 bg-burgundy px-2 py-1.5 text-xs leading-none text-porcelain sm:left-6">{discount}% off</span>
            )}

            {images.length > 1 && (
                <div className="absolute bottom-6 left-6 hidden gap-1 md:flex">
                    <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className={arrowStyle}><ChevronLeft size={18} strokeWidth={1.5} /></button>
                    <button type="button" aria-label="Next photo" onClick={() => move(1)} className={arrowStyle}><ChevronRight size={18} strokeWidth={1.5} /></button>
                </div>
            )}
        </div>
    )
}

export default ProductGallery
