import { useState } from 'react'
import Field from '../../Shared/Components/Field'
import Modal from '../../Shared/Components/Modal'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, textButton } from '../../Shared/styles'
import Notice from './Notice'

const empty = { label: '', fullname: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' }

// Adds a new address, or edits the one passed in
const AddressForm = ({ address, user, onSave, onClose }) => {
    const [ form, setForm ] = useState(() => address
        ? Object.fromEntries(Object.keys(empty).map(key => [ key, address[ key ] || '' ]))
        : { ...empty, fullname: user.fullname, phone: user.contact || '' })
    const [ isDefault, setIsDefault ] = useState(false)
    const [ isSaving, setIsSaving ] = useState(false)
    const [ notice, setNotice ] = useState(null)

    const fieldProps = (name) => ({
        name,
        value: form[ name ],
        onChange: (e) => setForm({ ...form, [ name ]: e.target.value }),
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            await onSave(address?._id, { ...form, isDefault })
        } catch (error) {
            setNotice({ text: getErrorMessage(error), isError: true })
            setIsSaving(false)
        }
    }

    return (
        <Modal title={address ? 'Edit address' : 'Add an address'} onClose={onClose} locked={isSaving} className="max-w-xl">
            <form onSubmit={handleSubmit}>
                <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                    <Field label="Full name" required maxLength={80} autoComplete="name" {...fieldProps('fullname')} />
                    <Field label="Phone number" type="tel" required pattern="[0-9]{10}" title="Enter a 10-digit number" autoComplete="tel-national" {...fieldProps('phone')} />
                    <Field label="Address" required maxLength={120} autoComplete="address-line1" placeholder="House number and street" className="sm:col-span-2" {...fieldProps('line1')} />
                    <Field label="Apartment, landmark (optional)" maxLength={120} autoComplete="address-line2" className="sm:col-span-2" {...fieldProps('line2')} />
                    <Field label="City" required maxLength={60} autoComplete="address-level2" {...fieldProps('city')} />
                    <Field label="State" required maxLength={60} autoComplete="address-level1" {...fieldProps('state')} />
                    <Field label="PIN code" required inputMode="numeric" pattern="[0-9]{6}" title="Enter a 6-digit PIN code" autoComplete="postal-code" {...fieldProps('pincode')} />
                    <Field label="Label (optional)" maxLength={20} placeholder="Home, Work" {...fieldProps('label')} />
                </div>

                {!address?.isDefault && (
                    <label className="mt-7 flex cursor-pointer items-center gap-2.5 text-sm">
                        <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="size-4 accent-obsidian" />
                        Use as my default delivery address
                    </label>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <button type="submit" disabled={isSaving} className={primaryButton}>{isSaving ? 'Saving…' : 'Save address'}</button>
                    <button type="button" disabled={isSaving} onClick={onClose} className={textButton}>Cancel</button>
                    <Notice notice={notice} />
                </div>
            </form>
        </Modal>
    )
}

export default AddressForm
