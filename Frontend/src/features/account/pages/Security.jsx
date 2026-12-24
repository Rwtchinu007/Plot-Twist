import { useState } from 'react'
import { useSelector } from 'react-redux'
import Field from '../../Shared/Components/Field'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { primaryButton, secondaryButton } from '../../Shared/styles'
import { useAccount } from '../hook/useAccount'
import Notice from '../components/Notice'
import PageTitle from '../components/PageTitle'

const empty = { currentPassword: '', newPassword: '', repeatPassword: '' }

const Section = ({ title, text, children }) => (
    <section className="grid gap-x-12 gap-y-6 border-t border-obsidian/15 py-9 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div>
            <h2 className="font-display text-xl tracking-[-0.01em]">{title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ash">{text}</p>
        </div>
        <div>{children}</div>
    </section>
)

const Security = () => {
    const user = useSelector(state => state.auth.user)
    const { handleChangePassword, handleSignOutOtherDevices } = useAccount()

    const [ form, setForm ] = useState(empty)
    const [ showPasswords, setShowPasswords ] = useState(false)
    const [ busy, setBusy ] = useState(null) // 'password' or 'devices'
    const [ notice, setNotice ] = useState(null)
    const [ devicesNotice, setDevicesNotice ] = useState(null)

    const mismatch = form.repeatPassword !== '' && form.repeatPassword !== form.newPassword
    const fieldProps = (name) => ({
        type: showPasswords ? 'text' : 'password',
        required: true,
        value: form[ name ],
        onChange: (e) => { setForm({ ...form, [ name ]: e.target.value }); setNotice(null) },
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.newPassword !== form.repeatPassword) return
        setBusy('password')
        try {
            const data = await handleChangePassword({
                newPassword: form.newPassword,
                ...(user.hasPassword && { currentPassword: form.currentPassword }),
            })
            setForm(empty)
            setNotice({ text: data.message })
        } catch (error) {
            setNotice({ text: getErrorMessage(error), isError: true })
        }
        setBusy(null)
    }

    const handleDevices = async () => {
        setBusy('devices')
        try {
            const data = await handleSignOutOtherDevices()
            setDevicesNotice({ text: `${data.message}.` })
        } catch (error) {
            setDevicesNotice({ text: getErrorMessage(error), isError: true })
        }
        setBusy(null)
    }

    return (
        <>
            <PageTitle title="Account Security" text="Your password and the devices signed in to your account." />

            <Section
                title={user.hasPassword ? 'Change password' : 'Set a password'}
                text={user.hasPassword ? 'Changing it signs out your other devices.' : 'You sign in with Google. With a password you can also sign in by email.'}
            >
                <form onSubmit={handleSubmit} className="max-w-sm space-y-6">
                    {/* Tells password managers which account this is for */}
                    <input type="email" autoComplete="username" value={user.email} readOnly hidden />
                    {user.hasPassword && <Field label="Current password" autoComplete="current-password" {...fieldProps('currentPassword')} />}
                    <Field label="New password" autoComplete="new-password" minLength={8} hint="At least 8 characters." {...fieldProps('newPassword')} />
                    <Field label="Repeat new password" autoComplete="new-password" error={mismatch && 'The passwords are not the same.'} {...fieldProps('repeatPassword')} />
                    <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
                        <input type="checkbox" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} className="size-4 accent-obsidian" />
                        Show passwords
                    </label>
                    <button type="submit" disabled={busy === 'password' || mismatch} className={primaryButton}>{busy === 'password' ? 'Saving…' : 'Save password'}</button>
                    <Notice notice={notice} />
                </form>
            </Section>

            <Section title="Signed-in devices" text="Lost a phone, or used a shared computer?">
                <button type="button" disabled={busy === 'devices'} onClick={handleDevices} className={secondaryButton}>
                    {busy === 'devices' ? 'Signing out…' : 'Sign out other devices'}
                </button>
                <Notice notice={devicesNotice} className="mt-3" />
            </Section>

            <Section title="Ways to sign in" text="How you can open this account.">
                <dl className="max-w-sm text-sm">
                    {[ [ 'Email and password', user.hasPassword ], [ 'Google', user.hasGoogle ] ].map(([ name, isOn ]) => (
                        <div key={name} className="flex justify-between gap-6 border-b border-obsidian/10 py-3 first:pt-0">
                            <dt>{name}</dt>
                            <dd className={isOn ? 'text-moss' : 'text-ash'}>{isOn ? 'On' : 'Not set up'}</dd>
                        </div>
                    ))}
                </dl>
            </Section>
        </>
    )
}

export default Security
