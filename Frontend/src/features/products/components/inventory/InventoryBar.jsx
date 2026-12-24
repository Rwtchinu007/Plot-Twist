import { useState } from 'react'
import { inputStyle, primaryButton, secondaryButton, textButton } from '../../../Shared/styles'
import { bulkActions } from '../../inventory'

// Stays at the bottom of the screen while variants are selected or changes are not saved
const InventoryBar = ({ selectedCount, onApply, onClearSelection, unsavedCount, hasErrors, isSaving, onSave, onDiscard }) => {
    const [ actionName, setActionName ] = useState(bulkActions[ 0 ].value)
    const [ number, setNumber ] = useState('')

    const action = bulkActions.find(({ value }) => value === actionName)
    const isStock = action.field === 'stock'
    const isValid = number.trim() !== '' && (isStock ? /^\d+$/.test(number.trim()) : Number(number) > 0) && Number(number) <= (action.max || (isStock ? 100000 : 10000000))

    const handleApply = (e) => {
        e.preventDefault()
        if (!isValid) return
        onApply(action, Number(number))
        setNumber('')
    }

    if (selectedCount === 0 && unsavedCount === 0) return null

    return (
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-obsidian bg-porcelain px-4 text-[13px] sm:-mx-6 sm:px-6">
            {selectedCount > 0 && (
                <form onSubmit={handleApply} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
                    <p className="w-full sm:w-auto"><span className="font-medium">{selectedCount} selected</span> <button type="button" onClick={onClearSelection} className={`${textButton} ml-3`}>Clear</button></p>
                    <div className="flex flex-1 items-center gap-3 sm:justify-end">
                        <select aria-label="Bulk change" value={actionName} onChange={(e) => setActionName(e.target.value)} className="h-11 min-w-0 cursor-pointer border-b border-obsidian/25 bg-transparent text-base outline-none focus:border-obsidian sm:text-[13px]">
                            {bulkActions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                        </select>
                        <input
                            aria-label={action.label}
                            aria-invalid={number !== '' && !isValid ? true : undefined}
                            inputMode={isStock ? 'numeric' : 'decimal'}
                            placeholder="0"
                            value={number}
                            onChange={(e) => setNumber(e.target.value)}
                            className={`${inputStyle} max-w-24 text-center`}
                        />
                        <button type="submit" disabled={!isValid || isSaving} className={`${secondaryButton} px-5`}>Apply</button>
                    </div>
                </form>
            )}
            {unsavedCount > 0 && (
                <div className={`flex items-center justify-between gap-5 py-3 ${selectedCount > 0 ? 'border-t border-obsidian/10' : ''}`}>
                    <p className="flex items-center gap-2.5">
                        <span className="size-1.5 shrink-0 rounded-full bg-ochre" />
                        {hasErrors ? 'Fix the marked numbers to save' : `${unsavedCount} unsaved ${unsavedCount === 1 ? 'variant' : 'variants'}`}
                    </p>
                    <div className="flex items-center gap-5">
                        <button type="button" disabled={isSaving} onClick={onDiscard} className={textButton}>Discard</button>
                        <button type="button" disabled={isSaving || hasErrors} onClick={onSave} className={primaryButton}>{isSaving ? 'Saving…' : 'Save changes'}</button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default InventoryBar
