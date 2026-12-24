// Which photos are shown and which ones can be uploaded

// Returns [ main photo, hover photo ].
// Catalogue products have a category, and their photos follow an order: 2nd is the front view, 5th is usually the back.
// Sneakers start with a clean side view. Seller uploads just use their first two photos.
export const getPhotos = (images = [], category) => {
    const urls = images.map(image => image.url)
    if (category && category !== 'Sneakers' && urls.length >= 3) return [ urls[ 1 ], urls[ 4 ] || urls[ 0 ] ]
    return [ urls[ 0 ] || '/editorial_warm.webp', urls[ 1 ] ]
}

export const MAX_PHOTOS = 7
export const photoTypes = [ 'image/jpeg', 'image/png', 'image/webp', 'image/avif' ]

// Keeps the files that can be uploaded and still fit, with a message about the ones that were left out
export const pickPhotos = (files, currentCount) => {
    const picked = [ ...files ]
    const good = picked.filter(file => photoTypes.includes(file.type) && file.size <= 5 * 1024 * 1024)
    const added = good.slice(0, Math.max(0, MAX_PHOTOS - currentCount))

    let message = ''
    if (good.length < picked.length) message = 'Photos must be JPG, PNG, WebP or AVIF and smaller than 5 MB.'
    else if (added.length < good.length) message = `Only ${MAX_PHOTOS} photos fit.`
    return { added, message }
}

// Asks ImageKit for a photo that is only as wide as needed. Other addresses stay as they are
const resize = (url, width) => url?.startsWith('https://ik.imagekit.io/') ? `${url}?tr=w-${width},c-at_max` : url

// For small pictures in lists
export const thumbnail = (url) => resize(url, 300)

// For big pictures: the browser picks the size that fits its screen.
// "sizes" says how wide the picture is shown, e.g. "25vw"
export const responsive = (url, sizes) => {
    if (resize(url, 1) === url) return { src: url }
    return {
        src: resize(url, 800),
        srcSet: [ 300, 500, 800, 1200 ].map(width => `${resize(url, width)} ${width}w`).join(', '),
        sizes,
    }
}

export const cardSizes = '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw'
