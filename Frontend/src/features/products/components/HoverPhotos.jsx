import { useState } from 'react'
import ProductPhoto from './ProductPhoto'

// "multiply" lets the card colour show through the white background of the photos
const photoStyle = 'absolute inset-0 h-full w-full object-cover mix-blend-multiply transition-opacity duration-500 ease-out'

// The photo on a product card, with a second one on hover.
// The second is only downloaded once a mouse comes over the card, which halves the photos on a page.
// "priority" is for cards that are visible right away: their photos don't wait for the scroll position
const HoverPhotos = ({ photo, hoverPhoto, alt, priority = false }) => {
    const [ wantsHover, setWantsHover ] = useState(false)
    const [ loadedUrl, setLoadedUrl ] = useState(null)
    const isReady = hoverPhoto && loadedUrl === hoverPhoto

    return (
        <div className="group/hover absolute inset-0" onPointerEnter={(e) => { if (e.pointerType === 'mouse') setWantsHover(true) }}>
            <ProductPhoto
                url={photo}
                alt={alt}
                loading={priority ? 'eager' : 'lazy'}
                className={`${photoStyle} ${isReady ? 'group-hover/hover:opacity-0' : ''}`}
            />
            {wantsHover && hoverPhoto && (
                <ProductPhoto
                    url={hoverPhoto}
                    alt=""
                    onLoad={() => setLoadedUrl(hoverPhoto)}
                    className={`${photoStyle} opacity-0 ${isReady ? 'group-hover/hover:opacity-100' : ''}`}
                />
            )}
        </div>
    )
}

export default HoverPhotos
