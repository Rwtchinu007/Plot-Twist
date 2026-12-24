import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import Avatar from '../../Shared/Components/Avatar'
import Field from '../../Shared/Components/Field'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, secondaryButton, textButton } from '../../Shared/styles'
import { useAccount } from '../hook/useAccount'
import Notice from '../components/Notice'
import PageTitle from '../components/PageTitle'

const photoTypes = [ 'image/jpeg', 'image/png', 'image/webp', 'image/avif' ]

const PersonalDetails = () => {
    const user = useSelector(state => state.auth.user)
    const { handleUpdateProfile, handleUploadAvatar, handleRemoveAvatar } = useAccount()
    const fileRef = useRef(null)

    const saved = { fullname: user.fullname, email: user.email, contact: user.contact || '' }
    const [ form, setForm ] = useState(saved)
    const [ currentPassword, setCurrentPassword ] = useState('')
    const [ busy, setBusy ] = useState(null) // 'form' or 'photo'
    const [ notice, setNotice ] = useState(null)
    const [ photoNotice, setPhotoNotice ] = useState(null)

    const emailChanged = form.email !== saved.email
    const hasChanges = Object.keys(saved).some(key => form[ key ] !== saved[ key ])

    const handleChange = (e) => {
        setForm({ ...form, [ e.target.name ]: e.target.value })
        setNotice(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setBusy('form')
        setNotice(null)
        try {
            const data = await handleUpdateProfile({ ...form, ...(emailChanged && { currentPassword }) })
            setForm({ fullname: data.user.fullname, email: data.user.email, contact: data.user.contact || '' })
            setCurrentPassword('')
            setNotice({ text: 'Your details are saved.' })
        } catch (error) {
            setNotice({ text: getErrorMessage(error), isError: true })
        }
        setBusy(null)
    }

    const changePhoto = async (request, text) => {
        setBusy('photo')
        setPhotoNotice(null)
        try {
            await request()
            setPhotoNotice({ text })
        } catch (error) {
            setPhotoNotice({ text: getErrorMessage(error), isError: true })
        }
        setBusy(null)
    }

    const handleFile = (e) => {
        const file = e.target.files[ 0 ]
        e.target.value = '' // the same file can be picked again
        if (!file) return
        if (!photoTypes.includes(file.type)) return setPhotoNotice({ text: 'Choose a JPG, PNG, WebP or AVIF photo.', isError: true })
        if (file.size > 5 * 1024 * 1024) return setPhotoNotice({ text: 'The photo must be smaller than 5 MB.', isError: true })
        changePhoto(() => handleUploadAvatar(file), 'Your photo is updated.')
    }

    return (
        <>
            <PageTitle title="Personal Details" text="Your name and contact details for orders and deliveries." />

            <section aria-label="Profile picture" className="flex flex-wrap items-center gap-6 border-t border-obsidian/15 py-8">
                <Avatar user={user} className="size-20 text-2xl" />
                <div>
                    <div className="flex flex-wrap items-center gap-5">
                        <button type="button" disabled={busy === 'photo'} onClick={() => fileRef.current.click()} className={secondaryButton}>
                            {busy === 'photo' ? 'Saving…' : user.avatar ? 'Change photo' : 'Add a photo'}
                        </button>
                        {user.avatar && (
                            <button type="button" disabled={busy === 'photo'} onClick={() => changePhoto(handleRemoveAvatar, 'Your photo is removed.')} className={textButton}>Remove</button>
                        )}
                    </div>
                    <input ref={fileRef} type="file" accept={photoTypes.join(',')} aria-label="Profile picture" onChange={handleFile} className="hidden" />
                    {photoNotice ? <Notice notice={photoNotice} className="mt-3" /> : <p className="mt-3 text-xs text-ash">JPG, PNG, WebP or AVIF, up to 5 MB.</p>}
                </div>
            </section>

            <form onSubmit={handleSubmit} className="border-t border-obsidian/15 py-8">
                <div className="grid max-w-3xl gap-x-10 gap-y-7 sm:grid-cols-2">
                    <Field label="Full name" name="fullname" autoComplete="name" required minLength={3} maxLength={80} value={form.fullname} onChange={handleChange} />
                    <Field
                        label="Phone number" name="contact" type="tel" autoComplete="tel-national"
                        pattern="[0-9]{10}" title="Enter a 10-digit number" placeholder="9876543210"
                        value={form.contact} onChange={handleChange}
                    />
                    <Field
                        label="Email address" name="email" type="email" autoComplete="email" required
                        disabled={!user.hasPassword}
                        value={form.email} onChange={handleChange}
                    />
                    {emailChanged && (
                        <Field
                            label="Current password" type="password" autoComplete="current-password" required
                            hint="We ask for this to change your email."
                            value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                    )}
                </div>
                {!user.hasPassword && (
                    <p className="mt-4 text-[13px] text-ash">
                        Your email comes from Google. <Link to="/account/security" className="underline underline-offset-4 hover:text-burgundy">Set a password</Link> first to change it.
                    </p>
                )}

                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <button type="submit" disabled={!hasChanges || busy === 'form'} className={primaryButton}>{busy === 'form' ? 'Saving…' : 'Save changes'}</button>
                    {hasChanges && busy !== 'form' && (
                        <button type="button" onClick={() => { setForm(saved); setCurrentPassword(''); setNotice(null) }} className={textButton}>Cancel</button>
                    )}
                    <Notice notice={notice} />
                </div>
            </form>
        </>
    )
}

export default PersonalDetails
