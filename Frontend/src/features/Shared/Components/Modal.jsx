import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

// A dialog over the page. The browser keeps the keyboard focus inside it and gives it back on close.
// While "locked" (e.g. during a save) it can't be closed.
const Modal = ({ title, onClose, locked = false, className = 'max-w-lg', children }) => {
    const ref = useRef(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        dialog.showModal()
        document.documentElement.style.overflow = 'hidden' // the page behind doesn't scroll
        return () => {
            document.documentElement.style.overflow = ''
            dialog.close()
        }
    }, [])

    const close = () => !locked && onClose()

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            // File pickers inside the dialog also send "cancel", so only listen to the dialog itself
            onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); close() } }}
            onMouseDown={(e) => e.target === ref.current && close()}
            className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain bg-porcelain font-sans text-obsidian backdrop:bg-obsidian/50 ${className}`}
        >
            <div className="p-5 sm:p-8">
                <div className="mb-6 flex items-start justify-between gap-6">
                    <h2 id={titleId} className="font-display text-2xl leading-tight tracking-[-0.01em]">{title}</h2>
                    <button type="button" aria-label="Close" disabled={locked} onClick={close} className="-m-2 flex size-10 shrink-0 cursor-pointer items-center justify-center transition-opacity hover:opacity-60">
                        <X size={20} strokeWidth={1.5} />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}

export default Modal
