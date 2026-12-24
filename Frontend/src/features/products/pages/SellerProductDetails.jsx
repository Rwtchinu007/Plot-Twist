import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, Navigate, useParams } from 'react-router'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { useProduct } from '../hooks/useProduct'
import { formatPrice } from '../../Shared/formatPrice'
import LoadState from '../../account/components/LoadState'
import EmptyState from '../../account/components/EmptyState'
import { thumbnail } from '../photos'
import ProductEditor from '../components/ProductEditor'
import DeleteProduct from '../components/DeleteProduct'
import InventoryManager from '../components/inventory/InventoryManager'

const actionStyle = 'flex cursor-pointer items-center gap-2 py-1 transition-colors hover:text-burgundy'

const SellerProductDetails = () => {
    const { productId } = useParams()
    const user = useSelector(state => state.auth.user)
    const { handleGetProductById, handleUpdateProduct, handleDeleteProduct } = useProduct()
    const [ dialog, setDialog ] = useState(null) // 'edit' or 'delete'
    const [ isDeleted, setIsDeleted ] = useState(false)
    const [ product, setProduct ] = useState(null)
    const [ error, setError ] = useState(null) // 'missing' or 'failed'
    const [ attempt, setAttempt ] = useState(1)

    useEffect(() => {
        let isCurrent = true // ignore a slow answer if another product was opened meanwhile
        handleGetProductById(productId)
            .then(data => { if (isCurrent) { setProduct(data); setError(null) } })
            .catch(error => { if (isCurrent) setError([ 400, 404 ].includes(error.response?.status) ? 'missing' : 'failed') })
        return () => { isCurrent = false }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ productId, attempt ])

    const handleSave = async (changes) => {
        setProduct(await handleUpdateProduct(productId, changes))
        setDialog(null)
    }

    const handleDelete = async () => {
        await handleDeleteProduct(productId)
        setIsDeleted(true)
    }

    // Leaves the inventory first, so it can't ask about unsaved changes of a deleted product
    if (isDeleted) return <Navigate to="/seller/dashboard" replace />

    const isReady = product?._id === productId
    // The server refuses changes to other sellers' products, so don't offer them
    const isMissing = error === 'missing' || (isReady && product.seller !== user.id)

    return (
        <main className="mx-auto min-h-[75vh] max-w-6xl px-4 pb-16 pt-8 font-sans text-obsidian sm:px-6 lg:pt-12">
            <Link to="/seller/dashboard" className="text-[13px] text-ash underline underline-offset-4 hover:text-burgundy">All my products</Link>

            {isMissing ? (
                <div className="mt-8"><EmptyState title="We can't find this product." text="It may have been removed, or it belongs to another seller." linkText="Go to my products" linkTo="/seller/dashboard" /></div>
            ) : !isReady ? (
                <div className="mt-8"><LoadState error={error && 'We could not load this product. Please try again.'} onRetry={() => { setError(null); setAttempt(attempt + 1) }} /></div>
            ) : (
                <>
                    <header className="mb-12 mt-6 flex gap-5 sm:gap-8">
                        <img src={thumbnail(product.images?.[ 0 ]?.url) || '/editorial_warm.webp'} alt="" className="aspect-[2/3] w-24 shrink-0 self-start bg-porcelain-shade object-cover sm:w-32" />
                        <div className="min-w-0">
                            <h1 className="font-display text-3xl leading-tight tracking-[-0.01em] lg:text-4xl">{product.title}</h1>
                            <p className="mt-2 text-sm">
                                {formatPrice(product.price.amount, product.price.currency)}
                                {product.mrp > product.price.amount && <s className="ml-2 text-ash">{formatPrice(product.mrp, product.price.currency)}</s>}
                            </p>
                            <p className="mt-3 line-clamp-3 max-w-xl text-sm leading-relaxed text-ash">{product.description}</p>
                            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
                                <button type="button" onClick={() => setDialog('edit')} className={actionStyle}><Pencil size={14} strokeWidth={1.5} /> Edit product</button>
                                <Link to={`/product/${product._id}`} className={actionStyle}><Eye size={15} strokeWidth={1.5} /> View in shop</Link>
                                <button type="button" onClick={() => setDialog('delete')} className={actionStyle}><Trash2 size={14} strokeWidth={1.5} /> Delete</button>
                            </div>
                        </div>
                    </header>
                    <InventoryManager key={product._id} product={product} onProductChange={setProduct} />

                    {dialog === 'edit' && <ProductEditor product={product} onSave={handleSave} onClose={() => setDialog(null)} />}
                    {dialog === 'delete' && <DeleteProduct product={product} onDelete={handleDelete} onClose={() => setDialog(null)} />}
                </>
            )}
        </main>
    )
}

export default SellerProductDetails
