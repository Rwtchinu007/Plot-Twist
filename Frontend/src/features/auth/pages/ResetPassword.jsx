import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { resetPassword } from '../service/auth.api'
import { setUser } from '../state/auth.slice'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import AuthLayout from '../components/AuthLayout'
import AuthField from '../components/AuthField'

// Opened from the email. The token is the part of the address after the #
const ResetPassword = () => {
    const token = useLocation().hash.slice(1)
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const [ form, setForm ] = useState({ newPassword: '', repeatPassword: '' })
    const [ message, setMessage ] = useState('')
    const [ loading, setLoading ] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [ e.target.name ]: e.target.value })
        setMessage('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.newPassword !== form.repeatPassword) return setMessage('The passwords are not the same.')

        setLoading(true)
        try {
            const data = await resetPassword({ token, newPassword: form.newPassword })
            dispatch(setUser(null)) // the reset signs out every device, this one too
            navigate('/login', { replace: true, state: { notice: data.message } })
        } catch (error) {
            setMessage(getErrorMessage(error, 'Could not save your password. Please try again.'))
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            image="/auth_login.webp"
            title={token ? 'New password.' : 'This link is not complete.'}
            subtitle={token ? 'Choose one you do not use anywhere else.' : 'Open the link from your email again, or ask for a new one.'}
            switchText="Need a new link?"
            switchLabel="Send it again"
            switchTo="/forgot-password"
            roomy
            hideGoogle
        >
            {token ? (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-7">
                    <AuthField
                        label="New password" type="password" name="newPassword"
                        placeholder="At least 8 characters" autoComplete="new-password" minLength={8}
                        value={form.newPassword} onChange={handleChange}
                    />
                    <AuthField
                        label="Repeat new password" type="password" name="repeatPassword"
                        placeholder="Type it once more" autoComplete="new-password"
                        value={form.repeatPassword} onChange={handleChange}
                    />
                    {message && <p role="alert" className="text-sm text-burgundy lg:-my-3">{message}</p>}
                    <button type="submit" disabled={loading} className="h-11 cursor-pointer rounded-lg bg-obsidian text-sm font-semibold text-porcelain hover:bg-obsidian/85 disabled:opacity-60">
                        {loading ? 'Saving...' : 'Save password'}
                    </button>
                </form>
            ) : (
                <Link to="/login" className="self-start text-sm underline underline-offset-4 hover:text-burgundy">Back to sign in</Link>
            )}
        </AuthLayout>
    )
}

export default ResetPassword
