import { useState } from 'react'

// "Kshitiz Rawat" -> "KR"
const getInitials = (name = '') => {
    const words = name.trim().split(/\s+/)
    return [ words[ 0 ], words.length > 1 && words.at(-1) ].filter(Boolean).map(word => [ ...word ][ 0 ]).join('').toUpperCase()
}

// The user's photo, or their initials when there is none or it can't be loaded
const Avatar = ({ user, className = 'size-7 text-[11px]' }) => {
    const [ brokenUrl, setBrokenUrl ] = useState(null)
    const hasPhoto = user.avatar && user.avatar !== brokenUrl

    return (
        <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-obsidian font-medium leading-none tracking-wide text-porcelain ${className}`}>
            {hasPhoto
                ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" onError={() => setBrokenUrl(user.avatar)} className="size-full object-cover" />
                : <span aria-hidden="true">{getInitials(user.fullname)}</span>}
        </span>
    )
}

export default Avatar
