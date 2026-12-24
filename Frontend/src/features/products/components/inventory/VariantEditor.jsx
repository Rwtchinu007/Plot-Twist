import { useState } from 'react'
import Field from '../../../Shared/Components/Field'
import Modal from '../../../Shared/Components/Modal'
import { getErrorMessage } from '../../../Shared/getErrorMessage'
import { primaryButton, textButton } from '../../../Shared/styles'
import { NO_COLOR, getCellName, getColor, getPrice, getPriceError, getStockError } from '../../inventory'
import PhotoPicker from './PhotoPicker'

// Edits the price, stock, SKU and photos of one variant
const VariantEditor = ({ variant, draft = {}, product, onSave, onClose }) => {
    const savedPhotos = (variant.images || []).map(image => image.url)
    const color = getColor(variant)
    const siblings = product.variants.filter(other => getColor(other) === color)

    // Starts with what was already typed in the table
    const [ form, setForm ] = useState({
        price: draft.price ?? String(getPrice(variant, product)),
        stock: draft.stock ?? String(variant.stock || 0),
        sku: variant.sku || '',
    })
    const [ photos, setPhotos ] = useState({ saved: savedPhotos, files: [] })
    const [ forWholeColor, setForWholeColor ] = useState(false)
    const [ isSaving, setIsSaving ] = useState(false)
    const [ error, setError ] = useState('')

    const sku = form.sku.trim()
    const errors = {
        price: getPriceError(form.price),
        stock: getStockError(form.stock),
        sku: sku && product.variants.some(other => other._id !== variant._id && other.sku?.toLowerCase() === sku.toLowerCase())
            ? 'Another variant already uses this SKU' : null,
    }

    const fieldProps = (name) => ({
        value: form[ name ],
        error: errors[ name ],
        disabled: isSaving,
        onChange: (e) => setForm({ ...form, [ name ]: e.target.value }),
    })

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Only what is different is sent, so nothing else can be overwritten
        const changes = {}
        if (Number(form.price) !== getPrice(variant, product)) changes.price = form.price
        if (Number(form.stock) !== (variant.stock || 0)) changes.stock = form.stock
        if (sku !== (variant.sku || '')) changes.sku = sku
        if (photos.files.length || photos.saved.length !== savedPhotos.length || forWholeColor) {
            changes.keepImages = JSON.stringify(photos.saved)
            changes.newFiles = photos.files
            if (forWholeColor) changes.applyImagesToColor = 'true'
        }

        setIsSaving(true)
        setError('')
        try {
            await onSave(variant, changes)
        } catch (error) {
            setError(getErrorMessage(error, 'Could not save this variant. Please try again.'))
            setIsSaving(false)
        }
    }

    return (
        <Modal title={[ color !== NO_COLOR && color, getCellName(variant) ].filter(Boolean).join(', ')} onClose={onClose} locked={isSaving} className="max-w-xl">
            <form onSubmit={handleSubmit}>
                <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                    <Field label={`Price (${product.price.currency})`} inputMode="decimal" {...fieldProps('price')} />
                    <Field label="Stock" inputMode="numeric" {...fieldProps('stock')} />
                    <Field label="SKU" maxLength={60} className="sm:col-span-2" {...fieldProps('sku')} />
                </div>

                <p className="mb-2.5 mt-7 text-[13px] text-ash">Photos ({photos.saved.length + photos.files.length})</p>
                <PhotoPicker label="Variant photos" {...photos} onChange={setPhotos} disabled={isSaving} />
                {color !== NO_COLOR && siblings.length > 1 && (
                    <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13px]">
                        <input type="checkbox" disabled={isSaving} checked={forWholeColor} onChange={(e) => setForWholeColor(e.target.checked)} className="size-4 accent-obsidian" />
                        Use these photos for all {siblings.length} sizes in {color}
                    </label>
                )}

                {error && <p role="alert" className="mt-6 text-[13px] text-burgundy">{error}</p>}
                <div className="mt-8 flex flex-wrap items-center gap-6">
                    <button type="submit" disabled={isSaving || Object.values(errors).some(Boolean)} className={primaryButton}>{isSaving ? 'Saving…' : 'Save variant'}</button>
                    <button type="button" disabled={isSaving} onClick={onClose} className={textButton}>Cancel</button>
                </div>
            </form>
        </Modal>
    )
}

export default VariantEditor
