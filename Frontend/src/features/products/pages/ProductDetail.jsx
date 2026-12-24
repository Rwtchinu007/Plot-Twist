import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useProduct } from '../hooks/useProduct'
import { useCart } from '../../cart/hook/useCart'
import { formatPrice } from '../../Shared/formatPrice'
import { getRelatedProducts } from '../relatedProducts'
import ProductGallery from '../components/ProductGallery'
import BuyCard from '../components/BuyCard'
import ProductInfo from '../components/ProductInfo'
import ProductCarousel from '../components/ProductCarousel'

// { Color: [ 'Black', 'Olive' ], Size: [ 'S', 'M' ] }
const getOptions = (variants) => {
    const options = {}
    for (const variant of variants) {
        for (const [ name, value ] of Object.entries(variant.attributes || {})) {
            options[ name ] = options[ name ] || []
            if (!options[ name ].includes(value)) options[ name ].push(value)
        }
    }
    return options
}

const ProductView = ({ product, allProducts }) => {
    const user = useSelector(state => state.auth.user)
    const [ searchParams ] = useSearchParams()
    const navigate = useNavigate()
    const { handleAddItem } = useCart()

    const variants = product.variants || []
    const options = getOptions(variants)

    // Start on the colour picked on the product card, in a size that is in stock
    const [ variant, setVariant ] = useState(() => {
        const inColor = variants.filter(item => item.attributes?.Color === searchParams.get('color'))
        const choices = inColor.length ? inColor : variants
        return choices.find(item => item.stock > 0) || choices[ 0 ]
    })
    const [ status, setStatus ] = useState({ state: 'idle', message: '' })

    // Changes one option and keeps the others the same where possible
    const handleChoose = (name, value) => {
        const matches = (item) => Object.keys(options).filter(key => item.attributes?.[ key ] === variant.attributes?.[ key ]).length
        const choices = variants
            .filter(item => item.attributes?.[ name ] === value)
            .sort((a, b) => matches(b) - matches(a))
        // A new colour moves to a size that is in stock if the current size is sold out in it
        const inStock = name === 'Color' && choices.find(item => item.stock > 0)
        setVariant(choices[ 0 ].stock > 0 ? choices[ 0 ] : inStock || choices[ 0 ])
        setStatus({ state: 'idle', message: '' })
    }

    const handleAdd = async () => {
        if (!user) return navigate('/login')

        setStatus({ state: 'adding', message: '' })
        try {
            await handleAddItem({ productId: product._id, variantId: variant._id })
            setStatus({ state: 'added', message: 'Added to your cart.' })
        } catch (error) {
            if (error.response?.status === 401) return navigate('/login') // the sign-in has expired
            setStatus({ state: 'error', message: error.response?.data?.message || 'Could not add this to your cart. Please try again.' })
        }
    }

    const images = [ variant?.images, product.images ].find(list => list?.length) || [ { url: '/editorial_warm.webp' } ]
    const price = variant?.price?.amount ? variant.price : product.price
    const discount = product.mrp > price.amount ? Math.round((1 - price.amount / product.mrp) * 100) : 0
    const shopPath = `/${(product.gender || 'shop').toLowerCase()}`
    const categoryPath = `${shopPath}?category=${encodeURIComponent(product.category || '')}`

    return (
        <main className="bg-porcelain font-sans text-obsidian">

            {/* The price card stays in view while this block is on screen, and stops where it ends */}
            <div className="relative">
                <nav aria-label="Breadcrumb" className="flex gap-2 px-4 py-3 text-[13px] text-ash sm:px-6">
                    <Link to={shopPath} className="hover:text-obsidian">{product.gender || 'Shop'}</Link>
                    {product.category && <><span aria-hidden="true">/</span><Link to={categoryPath} className="hover:text-obsidian">{product.category}</Link></>}
                </nav>

                <ProductGallery key={images[ 0 ].url} images={images} title={product.title} discount={discount} />

                {/* Laptops: floats on the right over the photos. Phones and tablets: sits below them */}
                <aside className="px-4 pt-4 sm:px-6 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:right-6 lg:w-[400px] lg:p-0">
                    <div className="lg:pointer-events-auto lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pt-3 lg:[scrollbar-width:none]">
                        <BuyCard product={product} variant={variant} options={options} onChoose={handleChoose} onAdd={handleAdd} status={status} />
                    </div>
                </aside>

                <div className="px-4 pb-10 pt-12 sm:px-6 lg:mr-[460px] lg:max-w-4xl lg:pb-16 lg:pt-16">
                    <ProductInfo product={product} colors={options.Color} />
                </div>

                {/* Phones and tablets: a slim bar keeps the price and button in reach */}
                <div className="sticky bottom-0 z-20 flex items-center justify-between gap-4 border-t border-obsidian/10 bg-porcelain px-4 py-3 sm:px-6 lg:hidden">
                    <div className="min-w-0 text-sm">
                        <p className="truncate">{product.title}</p>
                        <p className="truncate text-ash">
                            <span className={discount ? 'text-burgundy' : ''}>{formatPrice(price.amount, price.currency)}</span>
                            {variant?.attributes?.Size && ` · Size ${variant.attributes.Size}`}
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={!(variant?.stock > 0) || status.state === 'adding'}
                        onClick={handleAdd}
                        className="h-11 shrink-0 cursor-pointer bg-obsidian px-6 text-sm font-medium text-porcelain disabled:bg-obsidian/40"
                    >
                        {!(variant?.stock > 0) ? 'Out of stock' : status.state === 'added' ? 'Added' : 'Add to cart'}
                    </button>
                </div>
            </div>

            <ProductCarousel
                title="You may also like"
                products={getRelatedProducts(allProducts, product)}
                viewAllTo={product.category && categoryPath}
                className="pb-14 pt-10 lg:pb-20 lg:pt-14"
            />
        </main>
    )
}

const ProductDetail = () => {
    const { productId } = useParams()
    const allProducts = useSelector(state => state.product.products)
    const { handleGetProductById, handleGetAllProducts } = useProduct()
    const [ product, setProduct ] = useState(null)
    const [ failed, setFailed ] = useState(false)

    useEffect(() => {
        let isCurrent = true // ignore a slow answer if another product was opened meanwhile
        handleGetProductById(productId)
            .then(data => { if (isCurrent) { setProduct(data); setFailed(false) } })
            .catch(() => { if (isCurrent) setFailed(true) })
        return () => { isCurrent = false }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ productId ])

    // The related row needs the catalogue, which is missing when someone opens a product link directly
    useEffect(() => {
        if (allProducts.length === 0) handleGetAllProducts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (failed) {
        return (
            <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center font-sans">
                <h1 className="font-display text-3xl tracking-[-0.01em]">We can&apos;t find this piece.</h1>
                <Link to="/shop" className="mt-6 text-sm underline underline-offset-4 hover:text-burgundy">Browse the shop</Link>
            </main>
        )
    }

    // While the next product loads, don't show the previous one
    if (product?._id !== productId) return <main className="min-h-screen bg-porcelain" aria-busy="true" />

    // The key starts each product fresh, with its own colour, size and photos
    return <ProductView key={product._id} product={product} allProducts={allProducts} />
}

export default ProductDetail
