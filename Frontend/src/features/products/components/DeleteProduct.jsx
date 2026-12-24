import { useState } from 'react'
import Modal from '../../Shared/Components/Modal'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, secondaryButton } from '../../Shared/styles'

// Asks once more before a product is deleted
const DeleteProduct = ({ product, onDelete, onClose }) => {
    const [ isDeleting, setIsDeleting ] = useState(false)
    const [ error, setError ] = useState('')
    const count = product.variants.length

    const handleDelete = async () => {
        setIsDeleting(true)
        setError('')
        try {
            await onDelete()
        } catch (error) {
            setError(getErrorMessage(error, 'Could not delete the product. Please try again.'))
            setIsDeleting(false)
        }
    }

    return (
        <Modal title={`Delete ${product.title}?`} onClose={onClose} locked={isDeleting} className="max-w-md">
            <p className="text-sm leading-relaxed text-ash">
                This removes the product{count > 0 && ` and its ${count} ${count === 1 ? 'variant' : 'variants'}`} from the shop and from every cart. It can&apos;t be undone. Past orders are not affected.
            </p>
            {error && <p role="alert" className="mt-4 text-[13px] text-burgundy">{error}</p>}
            <div className="mt-7 flex gap-3">
                <button type="button" disabled={isDeleting} onClick={onClose} className={secondaryButton}>Keep it</button>
                <button type="button" disabled={isDeleting} onClick={handleDelete} className={`${primaryButton} bg-burgundy hover:bg-burgundy/85`}>{isDeleting ? 'Deleting…' : 'Delete product'}</button>
            </div>
        </Modal>
    )
}

export default DeleteProduct
