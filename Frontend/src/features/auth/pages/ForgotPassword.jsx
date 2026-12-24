import { useState } from 'react'
import { useLocation } from 'react-router'
import { forgotPassword } from '../service/auth.api'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import AuthLayout from '../components/AuthLayout'
import AuthField from '../components/AuthField'

const ForgotPassword = () => {
    // Filled in already when the email was typed on the login page
    const [ email, setEmail ] = useState(useLocation().state?.email || '')
    const [ sentTo, setSentTo ] = useState('')
    const [ message, setMessage ] = useState('')
    const [ loading, setLoading ] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        setLoading(true)
        try {
            await forgotPassword(email)
            setSentTo(email)
        } catch (error) {
            setMessage(getErrorMessage(error, 'Could not send the link. Please try again.'))
        }
        setLoading(false)
    }

    return (
        <AuthLayout
            image="/auth_login.webp"
            title={sentTo ? 'Check your email.' : 'Forgot password?'}
            subtitle={sentTo ? '' : 'Enter your email and we will send you a link to choose a new one.'}
            switchText="Remembered it?"
            switchLabel="Sign in"
            switchTo="/login"
            roomy
            hideGoogle
        >
            {sentTo ? (
                <div role="status" className="text-sm leading-relaxed">
                    <p>If <span className="font-semibold">{sentTo}</span> has an account, a reset link is on its way. It expires in 30 minutes.</p>
                    <p className="mt-4 text-obsidian/80">Nothing after a few minutes? Look in your spam folder, or{' '}
                        <button type="button" onClick={() => setSentTo('')} className="cursor-pointer underline underline-offset-4 hover:text-burgundy">try again</button>.
                    </p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-7">
                    <AuthField
                        label="Email address" type="email" name="email"
                        placeholder="you@example.com" autoComplete="email"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                    />
                    {message && <p role="alert" className="text-sm text-burgundy lg:-my-3">{message}</p>}
                    <button type="submit" disabled={loading} className="h-11 cursor-pointer rounded-lg bg-obsidian text-sm font-semibold text-porcelain hover:bg-obsidian/85 disabled:opacity-60">
                        {loading ? 'Sending...' : 'Send reset link'}
                    </button>
                </form>
            )}
        </AuthLayout>
    )
}

export default ForgotPassword
