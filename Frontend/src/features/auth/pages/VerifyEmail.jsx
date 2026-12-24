import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, Navigate, useLocation } from 'react-router'
import { verifyEmail } from '../service/auth.api'
import { useAuth } from '../hook/useAuth'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import ResendLink from '../../account/components/ResendLink'
import AuthLayout from '../components/AuthLayout'

const Continue = () => (
    <Link to="/" replace className="flex h-11 items-center justify-center rounded-lg bg-obsidian text-sm font-semibold text-porcelain hover:bg-obsidian/85">Continue to the shop</Link>
)

// Two uses: right after registering it says to check the inbox, and the link in the email opens it
// with a token after the #
const VerifyEmail = () => {
    const { user, loading } = useSelector(state => state.auth)
    const { handleGetMe } = useAuth()
    const token = useLocation().hash.slice(1)
    const [ status, setStatus ] = useState(token ? 'checking' : 'waiting') // or 'done' or 'failed'
    const [ message, setMessage ] = useState('')

    useEffect(() => {
        if (!token) return
        verifyEmail(token)
            .then(() => {
                setStatus('done')
                handleGetMe() // so the reminders disappear
            })
            .catch(error => {
                setStatus('failed')
                setMessage(getErrorMessage(error, 'Could not confirm your email. Please open the link again.'))
            })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (status === 'waiting' && !loading) {
        if (!user) return <Navigate to="/login" replace />
        if (user.emailVerified) return <Navigate to="/account" replace />
    }

    // Signed in with an account that is confirmed by now, e.g. when the link is opened twice
    const isDone = status === 'done' || (status === 'failed' && user?.emailVerified)

    const texts = isDone ? [ 'Email confirmed.', 'Thank you. Your account is ready.' ]
        : status === 'checking' ? [ 'One moment.', 'We are confirming your email.' ]
            : status === 'failed' ? [ 'That did not work.', message ]
                : [ 'Check your email.', user ? `We sent a link to ${user.email}. Open it to confirm your email address.` : '' ]

    return (
        <AuthLayout
            image="/auth_register.webp"
            title={texts[ 0 ]}
            subtitle={texts[ 1 ]}
            switchText="Wrong account?"
            switchLabel="Sign in"
            switchTo="/login"
            roomy
            hideGoogle
        >
            <div role="status" aria-busy={status === 'checking'} className="flex flex-col gap-6">
                {status !== 'checking' && !isDone && (user
                    ? <div className="text-sm"><p className="mb-2 text-obsidian/80">It works for 24 hours. Nothing there?</p><ResendLink label="Send the link again" /></div>
                    : status === 'failed' && <p className="text-sm">Sign in and we can send you a new link.</p>)}
                {status !== 'checking' && <Continue />}
            </div>
        </AuthLayout>
    )
}

export default VerifyEmail
