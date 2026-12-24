import { useState } from 'react'
import { cardSizes, responsive } from '../photos'

const FALLBACK = '/editorial_warm.webp'

// A product photo that recovers when it can't be loaded: first it tries the original file,
// then it shows a neutral picture, so there is never a broken image
const ProductPhoto = ({ url, ...imgProps }) => {
    const [ failed, setFailed ] = useState({ url: null, times: 0 })
    const times = failed.url === url ? failed.times : 0

    const source = times === 0 ? responsive(url, cardSizes) : { src: times === 1 ? `${url}?retry=1` : FALLBACK }

    return (
        <img
            // A new element for each try, so the browser doesn't hold on to the failed one
            key={`${url}-${times}`}
            {...source}
            draggable={false}
            {...imgProps}
            onError={() => { if (times < 2) setFailed({ url, times: times + 1 }) }}
        />
    )
}

export default ProductPhoto
