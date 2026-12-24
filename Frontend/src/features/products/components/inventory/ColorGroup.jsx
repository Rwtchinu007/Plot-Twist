import { ChevronDown, Pencil } from 'lucide-react'
import { formatPrice } from '../../../Shared/formatPrice'
import { thumbnail } from '../../photos'
import { formatPriceRange, getCellName, getStatus, getStockError, statuses, withDraft } from '../../inventory'

const cellStyle = 'min-w-24 px-1.5 text-center'
// The first column stays in place while the sizes scroll sideways
const nameStyle = 'sticky left-0 z-1 w-14 min-w-14 bg-porcelain pr-2 text-left text-xs font-normal text-ash sm:w-18 sm:min-w-18'

// One colour: a header row that opens and closes, and a small table with one column per size
const ColorGroup = ({ group, product, drafts, selected, isOpen, onToggleOpen, onSelect, onStockChange, onEdit, disabled }) => {
    const { variants } = group
    const current = variants.map(variant => withDraft(variant, drafts[ variant._id ], product))

    // The header row is about the whole colour, also when a filter hides some sizes
    const wholeColor = group.allVariants.map(variant => withDraft(variant, drafts[ variant._id ], product))
    const total = wholeColor.reduce((sum, { stock }) => sum + stock, 0)
    const counts = { low: 0, out: 0, available: 0 }
    wholeColor.forEach(({ stock }) => counts[ getStatus(stock) ]++)
    const unsaved = group.allVariants.filter(variant => drafts[ variant._id ]).length

    const ids = variants.map(variant => variant._id)
    const selectedCount = ids.filter(id => selected.has(id)).length
    const panelId = `sizes-${group.key.replace(/\W+/g, '-')}`

    return (
        <li className="border-b border-obsidian/15">
            <div className="flex items-center gap-3 sm:gap-4">
                <input
                    type="checkbox"
                    aria-label={`Select all sizes in ${group.name}`}
                    checked={selectedCount === ids.length}
                    ref={(input) => { if (input) input.indeterminate = selectedCount > 0 && selectedCount < ids.length }}
                    onChange={(e) => onSelect(ids, e.target.checked)}
                    className="size-4 shrink-0 cursor-pointer accent-obsidian"
                />
                <h3 className="min-w-0 flex-1">
                    <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={onToggleOpen} className="group flex w-full cursor-pointer items-center gap-4 py-4 text-left text-sm">
                        <span className="h-15 w-10 shrink-0 bg-porcelain-shade">
                            {group.image && <img src={thumbnail(group.image)} alt="" loading="lazy" className="size-full object-cover" />}
                        </span>
                        <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,1fr)_9rem_6rem] sm:items-center md:grid-cols-[minmax(0,1fr)_9rem_6rem_11rem]">
                            <span className="flex min-w-0 items-center gap-2.5">
                                {group.hex && <span className="size-3.5 shrink-0 rounded-full ring-1 ring-inset ring-obsidian/20" style={{ background: group.hex }} />}
                                <span className="truncate font-medium transition-colors group-hover:text-burgundy">{group.name}</span>
                                {unsaved > 0 && <span className="shrink-0 text-xs text-ochre">{unsaved} unsaved</span>}
                            </span>
                            <span className="text-ash sm:text-obsidian">
                                {formatPriceRange(wholeColor.map(({ price }) => price), product.price.currency)}
                                <span className="sm:hidden"> · {total} in total</span>
                            </span>
                            <span className="hidden sm:block">{total} in total</span>
                            <span className="flex gap-4 text-xs sm:hidden md:flex">
                                {[ 'low', 'out' ].map(status => counts[ status ] > 0 && (
                                    <span key={status} className={`flex items-center gap-1.5 ${statuses[ status ].text}`}>
                                        <span className={`size-1.5 rounded-full ${statuses[ status ].dot}`} /> {counts[ status ]} {status}
                                    </span>
                                ))}
                            </span>
                        </span>
                        <ChevronDown size={18} strokeWidth={1.5} className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                </h3>
            </div>

            {isOpen && (
                <div id={panelId} className="overflow-x-auto pb-6 sm:pl-8">
                    <table className="text-[13px]">
                        <caption className="sr-only">Stock and price for each size in {group.name}</caption>
                        <thead>
                            <tr>
                                <th scope="col" className={nameStyle}>Size</th>
                                {variants.map(variant => (
                                    <th key={variant._id} scope="col" className={`${cellStyle} pb-2 font-normal`}>
                                        <label className="inline-flex cursor-pointer items-center gap-2 py-1">
                                            <input type="checkbox" checked={selected.has(variant._id)} onChange={(e) => onSelect([ variant._id ], e.target.checked)} className="size-3.5 cursor-pointer accent-obsidian" />
                                            {getCellName(variant)}
                                        </label>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <th scope="row" className={nameStyle}>Stock</th>
                                {variants.map((variant, index) => {
                                    const draft = drafts[ variant._id ]?.stock
                                    const error = draft !== undefined && getStockError(draft)
                                    const status = statuses[ getStatus(current[ index ].stock) ]
                                    const isChanged = draft !== undefined
                                    return (
                                        <td key={variant._id} className={`${cellStyle} align-top`}>
                                            <input
                                                type="text"
                                                size={6}
                                                inputMode="numeric"
                                                disabled={disabled}
                                                aria-label={`Stock for ${group.name}, ${getCellName(variant)}`}
                                                aria-invalid={error ? true : undefined}
                                                aria-describedby={`${variant._id}-status`}
                                                value={draft ?? variant.stock ?? 0}
                                                onFocus={(e) => e.target.select()}
                                                onChange={(e) => onStockChange(variant, e.target.value)}
                                                className={`h-10 w-full border bg-transparent text-center text-base tabular-nums outline-none transition-colors focus:border-obsidian focus:ring-1 focus:ring-obsidian disabled:opacity-60 sm:text-sm ${error ? 'border-burgundy' : isChanged ? 'border-obsidian bg-porcelain-light' : status.border}`}
                                            />
                                            <p id={`${variant._id}-status`} className={`mt-1.5 text-[11px] leading-tight ${error ? 'text-burgundy' : status.text}`}>
                                                {error || status.label}
                                                {isChanged && !error && <span className="block text-ash">was {variant.stock || 0}</span>}
                                            </p>
                                        </td>
                                    )
                                })}
                            </tr>
                            <tr>
                                <th scope="row" className={`${nameStyle} pt-3`}>Price</th>
                                {variants.map((variant, index) => (
                                    <td key={variant._id} className={`${cellStyle} pt-3 align-top`}>
                                        {formatPrice(current[ index ].price, product.price.currency)}
                                        {drafts[ variant._id ]?.price !== undefined && (
                                            <span className="block text-[11px] text-ash">was {formatPrice(withDraft(variant, {}, product).price, product.price.currency)}</span>
                                        )}
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <th scope="row" className={nameStyle}><span className="sr-only">Edit</span></th>
                                {variants.map(variant => (
                                    <td key={variant._id} className={`${cellStyle} pt-1`}>
                                        <button
                                            type="button"
                                            disabled={disabled}
                                            title={variant.sku ? `SKU ${variant.sku}` : undefined}
                                            aria-label={`Edit ${group.name}, ${getCellName(variant)}`}
                                            onClick={() => onEdit(variant)}
                                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 px-2 text-xs text-ash transition-colors hover:text-burgundy"
                                        >
                                            <Pencil size={13} strokeWidth={1.5} /> Edit
                                        </button>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </li>
    )
}

export default ColorGroup
