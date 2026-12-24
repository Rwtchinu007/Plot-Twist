import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Plus } from 'lucide-react'
import Modal from '../../Shared/Components/Modal'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, secondaryButton, textButton } from '../../Shared/styles'
import { useAccount } from '../hook/useAccount'
import { useLoad } from '../hook/useLoad'
import AddressForm from '../components/AddressForm'
import EmptyState from '../components/EmptyState'
import LoadState from '../components/LoadState'
import Notice from '../components/Notice'
import PageTitle from '../components/PageTitle'

const Addresses = () => {
    const user = useSelector(state => state.auth.user)
    const { handleGetAddresses, handleSaveAddress, handleSetDefaultAddress, handleDeleteAddress } = useAccount()
    const { data, error, setData, handleRetry } = useLoad(handleGetAddresses)

    const [ editing, setEditing ] = useState(null) // an address, or {} for a new one
    const [ deleting, setDeleting ] = useState(null)
    const [ isBusy, setIsBusy ] = useState(false)
    const [ notice, setNotice ] = useState(null)

    const handleSave = async (id, address) => {
        setData(await handleSaveAddress(id, address))
        setEditing(null)
        setNotice({ text: 'Your address is saved.' })
    }

    // Used for the small actions in the list: they all answer with the new list
    const run = async (request, text) => {
        setIsBusy(true)
        setNotice(null)
        try {
            setData(await request)
            setNotice({ text })
        } catch (error) {
            setNotice({ text: getErrorMessage(error), isError: true })
        }
        setDeleting(null)
        setIsBusy(false)
    }

    return (
        <>
            <PageTitle title="Saved Addresses" text="New orders are sent to your default address.">
                {data && (
                    <button type="button" onClick={() => setEditing({})} className={primaryButton}>
                        <Plus size={16} strokeWidth={1.5} /> Add address
                    </button>
                )}
            </PageTitle>
            <Notice notice={notice} className={notice ? 'mb-5' : ''} />

            {!data ? <LoadState error={error} onRetry={handleRetry} />
                : data.addresses.length === 0 ? <EmptyState title="No addresses yet." text="Add one now and checkout gets shorter." />
                    : (
                        <ul className="border-t border-obsidian/15">
                            {data.addresses.map(address => (
                                <li key={address._id} className="flex flex-col justify-between gap-4 border-b border-obsidian/10 py-6 text-sm sm:flex-row">
                                    <div>
                                        <p className="flex items-baseline gap-3">
                                            <span className="font-medium">{address.label || address.fullname}</span>
                                            {address.isDefault && <span className="text-xs text-moss">Default</span>}
                                        </p>
                                        <address className="mt-2 not-italic leading-relaxed text-ash">
                                            {address.label && <>{address.fullname}<br /></>}
                                            {address.line1}{address.line2 && <>, {address.line2}</>}<br />
                                            {address.city}, {address.state} {address.pincode}<br />
                                            {address.phone}
                                        </address>
                                    </div>
                                    <div className="flex flex-wrap items-start gap-5">
                                        {!address.isDefault && (
                                            <button type="button" disabled={isBusy} onClick={() => run(handleSetDefaultAddress(address._id), 'Your default address is changed.')} className={textButton}>Set as default</button>
                                        )}
                                        <button type="button" disabled={isBusy} onClick={() => setEditing(address)} className={textButton}>Edit</button>
                                        <button type="button" disabled={isBusy} onClick={() => setDeleting(address)} className={textButton}>Delete</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

            {editing && <AddressForm address={editing._id ? editing : null} user={user} onSave={handleSave} onClose={() => setEditing(null)} />}

            {deleting && (
                <Modal title="Delete this address?" onClose={() => setDeleting(null)} locked={isBusy} className="max-w-md">
                    <p className="text-sm leading-relaxed text-ash">{deleting.line1}, {deleting.city} will be removed from your account. Past orders keep their address.</p>
                    <div className="mt-7 flex gap-3">
                        <button type="button" disabled={isBusy} onClick={() => run(handleDeleteAddress(deleting._id), 'The address is deleted.')} className={primaryButton}>{isBusy ? 'Deleting…' : 'Delete'}</button>
                        <button type="button" disabled={isBusy} onClick={() => setDeleting(null)} className={secondaryButton}>Keep it</button>
                    </div>
                </Modal>
            )}
        </>
    )
}

export default Addresses
