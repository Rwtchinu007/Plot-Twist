import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../hook/useAuth'
import AuthLayout from '../components/AuthLayout'
import AuthField from '../components/AuthField'

const Login = () => {
    const { handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ formData, setFormData ] = useState({ email: '', password: '', remember: false })
    const [ message, setMessage ] = useState('')
    const [ loading, setLoading ] = useState(false)

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData({ ...formData, [ name ]: type === 'checkbox' ? checked : value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        setLoading(true)

        try {
            const user = await handleLogin(formData)
            navigate(user.role === 'seller' ? '/seller/dashboard' : '/')
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not sign in. Please try again.')
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            image="/auth_login.jpg"
            title="Welcome back."
            subtitle="Every fit tells a story. Pick up yours."
            switchText="New to Plot Twist?"
            switchLabel="Create account"
            switchTo="/register"
            roomy
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-7">
                <AuthField
                    label="Email address" type="email" name="email"
                    placeholder="you@example.com" autoComplete="email"
                    value={formData.email} onChange={handleChange}
                />
                <AuthField
                    label="Password" type="password" name="password"
                    placeholder="Enter your password" autoComplete="current-password"
                    value={formData.password} onChange={handleChange}
                />

                <div className="flex items-center justify-between text-sm">
                    <label className="flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox" name="remember" className="size-4 accent-[#111]"
                            checked={formData.remember} onChange={handleChange}
                        />
                        Remember me
                    </label>
                    <button
                        type="button"
                        onClick={() => setMessage('Password reset is not available yet.')}
                        className="cursor-pointer underline underline-offset-4"
                    >
                        Forgot password?
                    </button>
                </div>

                {message && <p role="alert" className="text-sm text-[#b42318]">{message}</p>}

                <button
                    type="submit" disabled={loading}
                    className="h-11 cursor-pointer rounded-lg bg-[#111] text-sm font-semibold text-white hover:bg-[#333] disabled:opacity-60"
                >
                    {loading ? 'Signing in...' : 'Sign in'}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Login
