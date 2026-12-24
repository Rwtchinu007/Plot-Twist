import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'
import { Plus, Search } from 'lucide-react'
import Modal from '../../../Shared/Components/Modal'
import { getErrorMessage } from '../../../Shared/getErrorMessage'
import { primaryButton, secondaryButton, textButton } from '../../../Shared/styles'
import { useProduct } from '../../hooks/useProduct'
import { getCellName, getPrice, getPriceError, getStatus, getStockError, groupByColor, statuses, withDraft } from '../../inventory'
import ColorGroup from './ColorGroup'
import InventoryBar from './InventoryBar'
import VariantCreator from './VariantCreator'
import VariantEditor from './VariantEditor'

const selectStyle = 'h-11 min-w-0 cursor-pointer border-b border-obsidian/25 bg-transparent text-base outline-none focus:border-obsidian sm:text-[13px]'
const noFilters = { search: '', color: '', status: '' }

// The variants of one product, grouped by colour. Stock and bulk changes are collected as drafts and saved together.
const InventoryManager = ({ product, onProductChange }) => {
    const { handleUpdateVariants, handleUpdateVariant, handleCreateVariants } = useProduct()
    const { variants } = product
    const groups = groupByColor(variants)

    const [ drafts, setDrafts ] = useState({}) // { variantId: { stock, price } }, only values that differ
    const [ selected, setSelected ] = useState(new Set())
    const [ filters, setFilters ] = useState(noFilters)
    // A few colours start open; a long list starts closed so it can be scanned
    const [ open, setOpen ] = useState(() => new Set(groups.slice(0, groups.length > 3 ? 1 : 3).map(group => group.key)))
    const [ editing, setEditing ] = useState(null)
    const [ isCreating, setIsCreating ] = useState(false)
    const [ isSaving, setIsSaving ] = useState(false)
    const [ notice, setNotice ] = useState(null)

    const unsavedIds = Object.keys(drafts)
    const hasUnsaved = unsavedIds.length > 0
    const hasErrors = Object.values(drafts).some(draft =>
        (draft.stock !== undefined && getStockError(draft.stock)) || (draft.price !== undefined && getPriceError(draft.price)))

    // Ask before leaving with unsaved changes, both inside the site and when closing the tab
    const blocker = useBlocker(({ currentLocation, nextLocation }) => hasUnsaved && currentLocation.pathname !== nextLocation.pathname)
    useEffect(() => {
        if (!hasUnsaved) return
        const warn = (e) => e.preventDefault()
        window.addEventListener('beforeunload', warn)
        return () => window.removeEventListener('beforeunload', warn)
    }, [ hasUnsaved ])

    /* Numbers at the top */
    const stocks = variants.map(variant => variant.stock || 0)
    const metrics = [
        [ 'Variants', variants.length ],
        [ 'Total inventory', stocks.reduce((sum, stock) => sum + stock, 0) ],
        [ 'Low stock', stocks.filter(stock => getStatus(stock) === 'low').length, 'text-ochre' ],
        [ 'Out of stock', stocks.filter(stock => getStatus(stock) === 'out').length, 'text-burgundy' ],
    ]

    /* Filters. The status filter looks at the saved stock, so a size doesn't vanish while its number is being typed */
    const words = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const visibleGroups = groups
        .filter(group => !filters.color || group.key === filters.color)
        .map(group => ({
            ...group,
            allVariants: group.variants,
            variants: group.variants.filter(variant => {
                const text = `${Object.values(variant.attributes || {}).join(' ')} ${variant.sku || ''}`.toLowerCase()
                return words.every(word => text.includes(word)) && (!filters.status || getStatus(variant.stock || 0) === filters.status)
            }),
        }))
        .filter(group => group.variants.length > 0)
    const visibleVariants = visibleGroups.flatMap(group => group.variants)
    const isFiltered = Object.values(filters).some(Boolean)
    const allOpen = visibleGroups.length > 0 && visibleGroups.every(group => open.has(group.key))

    // Bulk changes never touch variants that a filter is hiding
    const selectedVariants = visibleVariants.filter(variant => selected.has(variant._id))

    const changeFilter = (name, value) => {
        setFilters({ ...filters, [ name ]: value })
        if (value) setOpen(new Set(groups.map(group => group.key))) // show the matches
    }

    const handleSelect = (ids, isOn) => {
        const next = new Set(selected)
        ids.forEach(id => isOn ? next.add(id) : next.delete(id))
        setSelected(next)
    }

    // Keeps a draft only while it differs from the saved value
    const addDraft = (list, variant, field, value) => {
        const saved = field === 'stock' ? variant.stock || 0 : getPrice(variant, product)
        const isSame = String(value).trim() !== '' && Number(value) === saved

        const draft = { ...list[ variant._id ], [ field ]: String(value) }
        if (isSame) delete draft[ field ]

        const next = { ...list, [ variant._id ]: draft }
        if (Object.keys(draft).length === 0) delete next[ variant._id ]
        return next
    }

    const handleStockChange = (variant, value) => {
        setNotice(null)
        setDrafts(list => addDraft(list, variant, 'stock', value))
    }

    const handleApplyBulk = ({ field, apply }, number) => {
        setNotice(null)
        setDrafts(selectedVariants.reduce((list, variant) => {
            const current = withDraft(variant, list[ variant._id ], product)[ field ]
            return addDraft(list, variant, field, apply(current, number))
        }, drafts))
    }

    const handleSave = async () => {
        setIsSaving(true)
        setNotice(null)
        try {
            const updates = unsavedIds.map(variantId => {
                const { stock, price } = drafts[ variantId ]
                return { variantId, ...(stock !== undefined && { stock: Number(stock) }), ...(price !== undefined && { price: Number(price) }) }
            })
            onProductChange(await handleUpdateVariants(product._id, updates))
            setDrafts({})
            setSelected(new Set())
            setNotice({ text: `${updates.length} ${updates.length === 1 ? 'variant' : 'variants'} saved.` })
        } catch (error) {
            // The drafts stay, so nothing has to be typed again
            setNotice({ text: getErrorMessage(error, 'Could not save. Your changes are still here, please try again.'), isError: true })
        }
        setIsSaving(false)
    }

    const handleSaveVariant = async (variant, changes) => {
        if (Object.keys(changes).length) onProductChange(await handleUpdateVariant(product._id, variant._id, changes))
        setDrafts(list => Object.fromEntries(Object.entries(list).filter(([ id ]) => id !== variant._id)))
        setEditing(null)
        setNotice({ text: `${getCellName(variant)} saved.` })
    }

    const handleCreate = async (newVariants, photoGroups) => {
        const updated = await handleCreateVariants(product._id, newVariants, photoGroups)
        const created = updated.variants.slice(-newVariants.length)
        onProductChange(updated)
        setFilters(noFilters)
        setOpen(new Set([ ...open, ...groupByColor(created).map(group => group.key) ]))
        setIsCreating(false)
        setNotice({ text: `${created.length} ${created.length === 1 ? 'variant' : 'variants'} created.` })
    }

    return (
        <section aria-labelledby="inventory-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="inventory-title" className="font-display text-2xl tracking-[-0.01em] lg:text-[1.75rem]">Variants and inventory</h2>
                <button type="button" onClick={() => setIsCreating(true)} className={primaryButton}><Plus size={16} strokeWidth={1.5} /> Add variants</button>
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-y-6 border-y border-obsidian/15 py-6 sm:grid-cols-4">
                {metrics.map(([ name, value, color ]) => (
                    <div key={name}>
                        <dt className="text-[13px] text-ash">{name}</dt>
                        <dd className={`mt-1 text-2xl tabular-nums ${value > 0 && color ? color : ''}`}>{value.toLocaleString('en-IN')}</dd>
                    </div>
                ))}
            </dl>

            {variants.length === 0 ? (
                <div className="py-16 text-center">
                    <p className="font-display text-2xl tracking-[-0.01em]">No variants yet.</p>
                    <p className="mt-2 text-sm text-ash">Add colors and sizes so buyers can order this piece.</p>
                </div>
            ) : (
                <>
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
                        <label className="flex h-11 w-full items-center gap-2.5 border-b border-obsidian/25 transition-colors focus-within:border-obsidian sm:w-60">
                            <Search size={16} strokeWidth={1.5} className="shrink-0" />
                            <input type="search" aria-label="Search variants" placeholder="Search color, size or SKU" value={filters.search} onChange={(e) => changeFilter('search', e.target.value)} className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-ash/70 sm:text-[13px]" />
                        </label>
                        <select aria-label="Color" value={filters.color} onChange={(e) => changeFilter('color', e.target.value)} className={`${selectStyle} flex-1 sm:flex-none`}>
                            <option value="">All colors</option>
                            {groups.map(group => <option key={group.key} value={group.key}>{group.name}</option>)}
                        </select>
                        <select aria-label="Stock status" value={filters.status} onChange={(e) => changeFilter('status', e.target.value)} className={`${selectStyle} flex-1 sm:flex-none`}>
                            <option value="">Any stock</option>
                            {Object.entries(statuses).map(([ value, { label } ]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                        {isFiltered && <button type="button" onClick={() => setFilters(noFilters)} className={textButton}>Clear filters</button>}
                    </div>

                    <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-obsidian/15 text-[13px]">
                        <label className="flex cursor-pointer items-center gap-3 sm:gap-4">
                            <input
                                type="checkbox"
                                checked={visibleVariants.length > 0 && selectedVariants.length === visibleVariants.length}
                                ref={(input) => { if (input) input.indeterminate = selectedVariants.length > 0 && selectedVariants.length < visibleVariants.length }}
                                onChange={(e) => handleSelect(visibleVariants.map(variant => variant._id), e.target.checked)}
                                className="size-4 cursor-pointer accent-obsidian"
                            />
                            Select {isFiltered ? `the ${visibleVariants.length} shown` : 'all'}
                        </label>
                        <button type="button" onClick={() => setOpen(new Set(allOpen ? [] : groups.map(group => group.key)))} className={textButton}>
                            {allOpen ? 'Collapse all' : 'Expand all'}
                        </button>
                    </div>

                    {visibleGroups.length === 0 && <p className="border-b border-obsidian/15 py-12 text-center text-sm text-ash">No variants match these filters.</p>}
                    <ul>
                        {visibleGroups.map(group => (
                            <ColorGroup
                                key={group.key}
                                group={group}
                                product={product}
                                drafts={drafts}
                                selected={selected}
                                isOpen={open.has(group.key)}
                                onToggleOpen={() => {
                                    const next = new Set(open)
                                    if (!next.delete(group.key)) next.add(group.key)
                                    setOpen(next)
                                }}
                                onSelect={handleSelect}
                                onStockChange={handleStockChange}
                                onEdit={setEditing}
                                disabled={isSaving}
                            />
                        ))}
                    </ul>
                </>
            )}

            <p role="status" className={`text-[13px] ${notice ? 'py-4' : ''} ${notice?.isError ? 'text-burgundy' : 'text-moss'}`}>{notice?.text}</p>

            <InventoryBar
                selectedCount={selectedVariants.length}
                onApply={handleApplyBulk}
                onClearSelection={() => setSelected(new Set())}
                unsavedCount={unsavedIds.length}
                hasErrors={hasErrors}
                isSaving={isSaving}
                onSave={handleSave}
                onDiscard={() => { setDrafts({}); setNotice(null) }}
            />

            {editing && <VariantEditor variant={editing} draft={drafts[ editing._id ]} product={product} onSave={handleSaveVariant} onClose={() => setEditing(null)} />}
            {isCreating && <VariantCreator product={product} onCreate={handleCreate} onClose={() => setIsCreating(false)} />}

            {blocker.state === 'blocked' && (
                <Modal title="Leave without saving?" onClose={() => blocker.reset()} className="max-w-md">
                    <p className="text-sm leading-relaxed text-ash">You changed {unsavedIds.length} {unsavedIds.length === 1 ? 'variant' : 'variants'} and have not saved yet.</p>
                    <div className="mt-7 flex gap-3">
                        <button type="button" onClick={() => blocker.reset()} className={primaryButton}>Keep editing</button>
                        <button type="button" onClick={() => blocker.proceed()} className={secondaryButton}>Leave</button>
                    </div>
                </Modal>
            )}
        </section>
    )
}

export default InventoryManager
