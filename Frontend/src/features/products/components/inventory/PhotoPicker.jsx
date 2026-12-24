import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { MAX_PHOTOS, photoTypes, pickPhotos, thumbnail } from '../../photos'

// Shows saved photos and newly picked files side by side, each with a remove button
const PhotoPicker = ({ label, saved = [], files, onChange, disabled }) => {
    const inputRef = useRef(null)
    const [ message, setMessage ] = useState('')

    const previews = useMemo(() => files.map(file => URL.createObjectURL(file)), [ files ])
    useEffect(() => () => previews.forEach(url => URL.revokeObjectURL(url)), [ previews ])

    const count = saved.length + files.length

    const handleFiles = (e) => {
        const { added, message } = pickPhotos(e.target.files, count)
        e.target.value = '' // the same file can be picked again
        setMessage(message)
        if (added.length) onChange({ saved, files: [ ...files, ...added ] })
    }

    const thumbs = [
        ...saved.map(url => ({ url, remove: () => onChange({ saved: saved.filter(other => other !== url), files }) })),
        ...files.map((file, index) => ({ url: previews[ index ], remove: () => onChange({ saved, files: files.filter(other => other !== file) }) })),
    ]

    return (
        <div>
            <div className="flex flex-wrap gap-2">
                {thumbs.map(({ url, remove }, index) => (
                    <div key={url} className="relative h-21 w-14 bg-porcelain-shade">
                        <img src={thumbnail(url)} alt={`${label} ${index + 1}`} className="size-full object-cover" />
                        <button type="button" disabled={disabled} aria-label={`Remove photo ${index + 1}`} onClick={remove} className="absolute right-0 top-0 flex size-6 cursor-pointer items-center justify-center bg-porcelain/90 transition-colors hover:text-burgundy">
                            <X size={13} strokeWidth={1.75} />
                        </button>
                    </div>
                ))}
                {count < MAX_PHOTOS && (
                    <button type="button" disabled={disabled} aria-label={`Add photos: ${label}`} onClick={() => inputRef.current.click()} className="flex h-21 w-14 cursor-pointer items-center justify-center border border-dashed border-obsidian/30 text-ash transition-colors hover:border-obsidian hover:text-obsidian">
                        <ImagePlus size={18} strokeWidth={1.25} />
                    </button>
                )}
            </div>
            <input ref={inputRef} type="file" multiple accept={photoTypes.join(',')} aria-label={label} onChange={handleFiles} className="hidden" />
            {message && <p role="status" className="mt-2 text-xs text-burgundy">{message}</p>}
        </div>
    )
}

export default PhotoPicker
