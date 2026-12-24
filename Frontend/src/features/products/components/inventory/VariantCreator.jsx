import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import Field from '../../../Shared/Components/Field'
import Modal from '../../../Shared/Components/Modal'
import { getErrorMessage } from '../../../Shared/getErrorMessage'
import { inputStyle, primaryButton, secondaryButton, textButton } from '../../../Shared/styles'
import {
    NO_COLOR, compareSizes, getOptionNames, getPriceError, getSize, getSkuPrefix, getStockError, getVariantKey, groupByColor, makeSkus
} from '../../inventory'
import PhotoPicker from './PhotoPicker'

const commonSizes = [ 'XS', 'S', 'M', 'L', 'XL', 'XXL' ]
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

const Choice = ({ isOn, onClick, children }) => (
    <button type="button" aria-pressed={isOn} onClick={onClick} className={`flex h-10 min-w-11 cursor-pointer items-center justify-center gap-2 border px-3 text-[13px] transition-colors ${isOn ? 'border-obsidian bg-obsidian text-porcelain' : 'border-obsidian/25 hover:border-obsidian'}`}>
        {children}
    </button>
)

const Step = ({ title, children }) => (
    <fieldset className="border-t border-obsidian/15 py-6">
        <legend className="float-left mb-4 w-full text-sm font-medium">{title}</legend>
        <div className="clear-both">{children}</div>
    </fieldset>
)

// Pick colours and sizes, and every combination that doesn't exist yet is created in one go
const VariantCreator = ({ product, onCreate, onClose }) => {
    const names = getOptionNames(product.variants)
    const existingColors = groupByColor(product.variants).filter(group => group.name !== NO_COLOR)
    const existingSizes = product.variants.map(getSize).filter(Boolean)

    const [ colors, setColors ] = useState(() => existingColors.map(({ name, hex, variants }) => ({
        name, hex, isOn: false, files: [], source: variants.find(variant => variant.images?.length)?._id,
    })))
    const [ sizes, setSizes ] = useState(() => [ ...new Set(existingSizes.length ? existingSizes : commonSizes) ]
        .sort(compareSizes).map(name => ({ name, isOn: false })))

    const [ newColor, setNewColor ] = useState({ name: '', hex: '#262628' })
    const [ newSize, setNewSize ] = useState('')
    const [ extra, setExtra ] = useState({ name: '', value: '' })
    const [ stock, setStock ] = useState('0')
    const [ price, setPrice ] = useState(String(product.price.amount))
    const [ prefix, setPrefix ] = useState(() => getSkuPrefix(product))
    const [ skipped, setSkipped ] = useState([]) // combinations the seller switched off
    const [ isSaving, setIsSaving ] = useState(false)
    const [ error, setError ] = useState('')

    const toggle = (setList, name) => setList(list => list.map(item => item.name === name ? { ...item, isOn: !item.isOn } : item))

    // Typing a colour or size that is already listed just switches that one on
    const add = (list, setList, item) => {
        const name = item.name.trim()
        if (!name) return
        const found = list.find(other => same(other.name, name))
        setList(found
            ? list.map(other => other === found ? { ...other, isOn: true } : other)
            : [ ...list, { ...item, name, isOn: true } ])
    }
    const addColor = () => { add(colors, setColors, { ...newColor, files: [], isNew: true }); setNewColor({ ...newColor, name: '' }) }
    const addSize = () => { add(sizes, setSizes, { name: newSize }); setNewSize('') }
    const onEnter = (action) => (e) => { if (e.key === 'Enter') { e.preventDefault(); action() } }

    /* The combinations */
    const pickedColors = colors.filter(color => color.isOn)
    const pickedSizes = sizes.filter(size => size.isOn)
    const hasExtra = Boolean(extra.name.trim() && extra.value.trim())
    const existingKeys = new Set(product.variants.map(variant => getVariantKey(variant.attributes || {})))

    const rows = (pickedColors.length ? pickedColors : [ null ]).map(color => ({
        color,
        cells: (pickedSizes.length ? pickedSizes : [ null ]).map(size => {
            const attributes = {
                ...(color && { [ names.color ]: color.name }),
                ...(size && { [ names.size ]: size.name }),
                ...(hasExtra && { [ extra.name.trim() ]: extra.value.trim() }),
            }
            const key = getVariantKey(attributes)
            return { color, size, attributes, key, exists: existingKeys.has(key), isSkipped: skipped.includes(key) }
        }),
    }))
    const hasChoice = pickedColors.length > 0 || pickedSizes.length > 0
    const toCreate = hasChoice ? rows.flatMap(row => row.cells).filter(cell => !cell.exists && !cell.isSkipped) : []
    const existingCount = hasChoice ? rows.flatMap(row => row.cells).filter(cell => cell.exists).length : 0

    const extraError = /^\$|\./.test(extra.name.trim()) ? "Names can't contain a dot or start with $"
        : /^(colou?r|size)$/i.test(extra.name.trim()) ? 'Pick colors and sizes above' : null
    const errors = { stock: getStockError(stock), price: getPriceError(price), extra: extraError }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const skus = prefix.trim()
            ? makeSkus(prefix, toCreate.map(({ color, size }) => ({ color: color?.name, size: size?.name, extra: hasExtra && extra.value })), product.variants.map(variant => variant.sku))
            : []
        const withPhotos = pickedColors.filter(color => color.files.length)
        const variants = toCreate.map(({ color, attributes }, index) => ({
            attributes,
            stock: Number(stock),
            price: Number(price),
            sku: skus[ index ],
            colorHex: color?.hex,
            ...(color?.files.length ? { photoGroup: withPhotos.indexOf(color) } : color?.source && { copyImagesFrom: color.source }),
        }))

        setIsSaving(true)
        setError('')
        try {
            await onCreate(variants, withPhotos.map(color => color.files))
        } catch (error) {
            setError(getErrorMessage(error, 'Could not create the variants. Please try again.'))
            setIsSaving(false)
        }
    }

    return (
        <Modal title="Add variants" onClose={onClose} locked={isSaving} className="max-w-3xl">
            <form onSubmit={handleSubmit}>
                <Step title="Colors">
                    {colors.length > 0 && (
                        <div className="mb-5 flex flex-wrap gap-2">
                            {colors.map(color => (
                                <Choice key={color.name} isOn={color.isOn} onClick={() => toggle(setColors, color.name)}>
                                    {color.hex && <span className="size-3 rounded-full ring-1 ring-inset ring-current/30" style={{ background: color.hex }} />} {color.name}
                                </Choice>
                            ))}
                        </div>
                    )}
                    <div className="flex max-w-md items-end gap-3">
                        <input type="color" aria-label="Color of the swatch" value={newColor.hex} onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })} className="h-11 w-11 shrink-0 cursor-pointer bg-transparent" />
                        <input aria-label="New color name" placeholder="New color, e.g. Forest Green" maxLength={60} value={newColor.name} onKeyDown={onEnter(addColor)} onChange={(e) => setNewColor({ ...newColor, name: e.target.value })} className={inputStyle} />
                        <button type="button" disabled={!newColor.name.trim()} onClick={addColor} className={`${secondaryButton} shrink-0 px-4`}><Plus size={15} strokeWidth={1.5} /> Add</button>
                    </div>

                    {/* New colours need their own photos; the others reuse the photos they have */}
                    {pickedColors.filter(color => color.isNew).map(color => (
                        <div key={color.name} className="mt-6">
                            <p className="mb-2 text-[13px] text-ash">Photos for {color.name} (optional)</p>
                            <PhotoPicker
                                label={`Photos for ${color.name}`}
                                files={color.files}
                                disabled={isSaving}
                                onChange={({ files }) => setColors(list => list.map(item => item.name === color.name ? { ...item, files } : item))}
                            />
                        </div>
                    ))}
                </Step>

                <Step title="Sizes">
                    <div className="mb-5 flex flex-wrap gap-2">
                        {sizes.map(size => <Choice key={size.name} isOn={size.isOn} onClick={() => toggle(setSizes, size.name)}>{size.name}</Choice>)}
                    </div>
                    <div className="flex max-w-xs items-end gap-3">
                        <input aria-label="New size" placeholder="Another size, e.g. 3XL" maxLength={30} value={newSize} onKeyDown={onEnter(addSize)} onChange={(e) => setNewSize(e.target.value)} className={inputStyle} />
                        <button type="button" disabled={!newSize.trim()} onClick={addSize} className={`${secondaryButton} shrink-0 px-4`}><Plus size={15} strokeWidth={1.5} /> Add</button>
                    </div>
                </Step>

                <Step title="Details for all new variants">
                    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
                        <Field label="Stock for each" inputMode="numeric" value={stock} error={errors.stock} onChange={(e) => setStock(e.target.value)} />
                        <Field label={`Price (${product.price.currency})`} inputMode="decimal" value={price} error={errors.price} onChange={(e) => setPrice(e.target.value)} />
                        <Field label="SKU starts with" maxLength={30} hint="Leave empty for no SKU." value={prefix} onChange={(e) => setPrefix(e.target.value)} />
                        <Field label="Extra option (optional)" placeholder="e.g. Length" maxLength={30} value={extra.name} error={errors.extra} onChange={(e) => setExtra({ ...extra, name: e.target.value })} />
                        <Field label="Its value" placeholder="e.g. Long" maxLength={60} value={extra.value} onChange={(e) => setExtra({ ...extra, value: e.target.value })} />
                    </div>
                </Step>

                {hasChoice && (
                    <Step title="Combinations">
                        <p className="mb-4 text-[13px] text-ash">Untick any you don&apos;t sell.{existingCount > 0 && ` ${existingCount} already ${existingCount === 1 ? 'exists' : 'exist'} and will not change.`}</p>
                        <div className="overflow-x-auto">
                            <table className="text-[13px]">
                                <thead>
                                    <tr>
                                        <th scope="col" className="sticky left-0 bg-porcelain"><span className="sr-only">Color</span></th>
                                        {rows[ 0 ].cells.map(({ size }) => <th key={size?.name || 'one'} scope="col" className="min-w-14 px-2 pb-2 font-normal text-ash">{size?.name || 'One size'}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(({ color, cells }) => (
                                        <tr key={color?.name || 'none'}>
                                            <th scope="row" className="sticky left-0 max-w-36 truncate bg-porcelain py-2 pr-5 text-left font-normal">{color?.name || NO_COLOR}</th>
                                            {cells.map(cell => (
                                                <td key={cell.key} className="px-2 text-center">
                                                    {cell.exists
                                                        ? <Check size={16} strokeWidth={1.5} role="img" aria-label="Already exists" className="mx-auto text-ash/60" />
                                                        : <input
                                                            type="checkbox"
                                                            aria-label={Object.values(cell.attributes).join(', ')}
                                                            checked={!cell.isSkipped}
                                                            onChange={() => setSkipped(cell.isSkipped ? skipped.filter(key => key !== cell.key) : [ ...skipped, cell.key ])}
                                                            className="size-4 cursor-pointer align-middle accent-obsidian"
                                                        />}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Step>
                )}

                {error && <p role="alert" className="mb-4 text-[13px] text-burgundy">{error}</p>}
                <div className="flex flex-wrap items-center gap-6 border-t border-obsidian/15 pt-6">
                    <button type="submit" disabled={isSaving || toCreate.length === 0 || Object.values(errors).some(Boolean)} className={primaryButton}>
                        {isSaving ? 'Creating…' : toCreate.length === 0 ? 'Create variants' : `Create ${toCreate.length} ${toCreate.length === 1 ? 'variant' : 'variants'}`}
                    </button>
                    <button type="button" disabled={isSaving} onClick={onClose} className={textButton}>Cancel</button>
                    {hasChoice && toCreate.length === 0 && <p className="text-[13px] text-ash">Nothing new to create.</p>}
                </div>
            </form>
        </Modal>
    )
}

export default VariantCreator
