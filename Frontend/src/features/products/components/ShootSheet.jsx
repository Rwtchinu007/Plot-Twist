import { useState } from 'react'
import { Plus, X } from 'lucide-react'

// The shots buyers look for. They only name the empty frames; any photo can go anywhere
const shots = [ 'Cover', 'Front', 'Back', 'Side', 'Detail', 'Fabric', 'Fit' ]

// The photos of a new listing, like the sheet of a photo shoot: a big cover and six small frames.
// Selecting a small photo makes it the cover.
const ShootSheet = ({ photos, onPickFiles, onDropFiles, onMakeCover, onRemove, disabled }) => {
    const [ isDragging, setIsDragging ] = useState(false)

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        if (!disabled) onDropFiles(e.dataTransfer.files)
    }

    return (
        <ul
            aria-label="Photos"
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false) }}
            onDrop={handleDrop}
            className="grid grid-cols-5 gap-2"
        >
            {shots.map((shot, index) => {
                const photo = photos[ index ]
                const isCover = index === 0
                const isNext = index === photos.length // the frame the next photo lands in

                return (
                    <li key={photo?.url || shot} className={`relative aspect-[2/3] ${isCover ? 'col-span-3 row-span-3' : ''}`}>
                        {photo ? (
                            <>
                                <button
                                    type="button"
                                    disabled={disabled || isCover}
                                    aria-label={isCover ? 'Cover photo' : `Use photo ${index + 1} as the cover`}
                                    onClick={() => onMakeCover(photo)}
                                    className="group block size-full animate-fade-in cursor-pointer overflow-hidden bg-porcelain-shade disabled:cursor-default motion-reduce:animate-none"
                                >
                                    <img src={photo.url} alt="" className="size-full object-cover" />
                                    {!isCover && (
                                        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-obsidian py-1.5 text-center text-[11px] text-porcelain opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">Make cover</span>
                                    )}
                                </button>
                                {isCover && <span className="absolute left-3 top-3 bg-burgundy px-2 py-1 text-[11px] leading-none text-porcelain">Cover</span>}
                                <button
                                    type="button"
                                    disabled={disabled}
                                    aria-label={`Remove photo ${index + 1}`}
                                    onClick={() => onRemove(photo)}
                                    className="absolute right-0 top-0 flex size-7 cursor-pointer items-center justify-center bg-porcelain transition-colors duration-300 hover:bg-obsidian hover:text-porcelain"
                                >
                                    <X size={13} strokeWidth={1.75} />
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                disabled={disabled}
                                aria-label={`Add photos: ${shot}`}
                                onClick={onPickFiles}
                                className={`group flex size-full cursor-pointer flex-col items-center justify-center gap-1.5 text-center transition-colors duration-300 ${isNext && isDragging ? 'bg-burgundy text-porcelain' : 'bg-porcelain-shade/70 text-ash hover:bg-porcelain-shade hover:text-obsidian'}`}
                            >
                                <Plus size={isCover ? 26 : 16} strokeWidth={1.25} className="transition-transform duration-500 ease-out group-hover:rotate-90 motion-reduce:transition-none" />
                                {isCover ? (
                                    <>
                                        <span className="mt-2 px-4 font-display text-2xl italic leading-tight tracking-[-0.01em] sm:text-3xl">{isDragging ? 'Let it drop.' : 'Drop the cover shot'}</span>
                                        <span className="text-xs sm:text-[13px]">or browse your files</span>
                                    </>
                                ) : <span className="text-[11px] sm:text-xs">{shot}</span>}
                            </button>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}

export default ShootSheet
