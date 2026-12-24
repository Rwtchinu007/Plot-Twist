import { useState } from 'react'
import Field from '../../Shared/Components/Field'
import Modal from '../../Shared/Components/Modal'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, textButton } from '../../Shared/styles'
import { getPriceError } from '../inventory'
import PhotoPicker from './inventory/PhotoPicker'

// Edits the title, description, prices and photos of a product
const ProductEditor = ({ product, onSave, onClose }) => {
    const saved = {
        title: product.title,
        description: product.description || '',
        priceAmount: String(product.price.amount),
        mrp: product.mrp ? String(product.mrp) : '',
    }
    const savedPhotos = (product.images || []).map(image => image.url)

    const [ form, setForm ] = useState(saved)
    const [ photos, setPhotos ] = useState({ saved: savedPhotos, files: [] })
    const [ isSaving, setIsSaving ] = useState(false)
    const [ error, setError ] = useState('')

    const errors = {
        priceAmount: getPriceError(form.priceAmount),
        mrp: form.mrp.trim() === '' ? null
            : getPriceError(form.mrp) || (Number(form.mrp) < Number(form.priceAmount) ? "Can't be lower than the price" : null),
    }
    const ownPrices = product.variants.filter(variant => variant.price && variant.price.amount !== product.price.amount).length

    const fieldProps = (name) => ({
        value: form[ name ],
        error: errors[ name ],
        disabled: isSaving,
        onChange: (e) => setForm({ ...form, [ name ]: e.target.value }),
    })

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Only what is different is sent
        const changes = Object.fromEntries(Object.entries(form)
            .map(([ name, value ]) => [ name, value.trim() ])
            .filter(([ name, value ]) => value !== saved[ name ]))
        if (photos.files.length || photos.saved.length !== savedPhotos.length) {
            changes.keepImages = JSON.stringify(photos.saved)
            changes.newFiles = photos.files
        }
        if (Object.keys(changes).length === 0) return onClose()

        setIsSaving(true)
        setError('')
        try {
            await onSave(changes)
        } catch (error) {
            setError(getErrorMessage(error, 'Could not save the product. Please try again.'))
            setIsSaving(false)
        }
    }

    return (
        <Modal title="Edit product" onClose={onClose} locked={isSaving} className="max-w-2xl">
            <form onSubmit={handleSubmit}>
                <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                    <Field label="Title" required maxLength={120} className="sm:col-span-2" {...fieldProps('title')} />
                    <Field
                        as="textarea" rows={3} label="Description" required maxLength={5000} className="sm:col-span-2"
                        inputClassName="h-auto! min-h-24 resize-none py-3 leading-relaxed [field-sizing:content]"
                        {...fieldProps('description')}
                    />
                    <Field label={`Price (${product.price.currency})`} inputMode="decimal" {...fieldProps('priceAmount')} />
                    <Field label="Original price (optional)" inputMode="decimal" hint="Shown crossed out when it is higher than the price." {...fieldProps('mrp')} />
                </div>
                {ownPrices > 0 && (
                    <p className="mt-4 text-[13px] text-ash">{ownPrices} {ownPrices === 1 ? 'size has its' : 'sizes have their'} own price and will keep it.</p>
                )}

                <p className="mb-2.5 mt-7 text-[13px] text-ash">Product photos ({photos.saved.length + photos.files.length}). Colors with their own photos show those in the shop.</p>
                <PhotoPicker label="Product photos" {...photos} onChange={setPhotos} disabled={isSaving} />

                {error && <p role="alert" className="mt-6 text-[13px] text-burgundy">{error}</p>}
                <div className="mt-8 flex flex-wrap items-center gap-6">
                    <button type="submit" disabled={isSaving || Object.values(errors).some(Boolean)} className={primaryButton}>{isSaving ? 'Saving…' : 'Save changes'}</button>
                    <button type="button" disabled={isSaving} onClick={onClose} className={textButton}>Cancel</button>
                </div>
            </form>
        </Modal>
    )
}

export default ProductEditor
