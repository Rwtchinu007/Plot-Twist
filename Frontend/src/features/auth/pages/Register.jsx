import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../hook/useAuth'
import AuthLayout from '../components/AuthLayout'
import AuthField from '../components/AuthField'

const Register = () => {
    const { handleRegister } = useAuth()
    const navigate = useNavigate()

    const [ formData, setFormData ] = useState({
        fullname: '',
        contact: '',
        email: '',
        password: '',
        isSeller: false,
    })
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
            await handleRegister(formData)
            navigate('/verify-email')
        } catch (error) {
            const data = error.response?.data
            setMessage(data?.message || data?.errors?.[ 0 ]?.msg || 'Could not create your account. Please try again.')
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            image="/auth_register.webp"
            title="Make it yours."
            subtitle="Ordinary ends here. Create your account."
            switchText="Already a member?"
            switchLabel="Sign in"
            switchTo="/login"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
                    <AuthField
                        label="Full name" name="fullname"
                        placeholder="Your name" autoComplete="name" minLength={3}
                        value={formData.fullname} onChange={handleChange}
                    />
                    <AuthField
                        label="Contact number" type="tel" name="contact"
                        placeholder="9876543210" autoComplete="tel-national"
                        pattern="[0-9]{10}" title="Enter a 10-digit number"
                        value={formData.contact} onChange={handleChange}
                    />
                </div>
                <AuthField
                    label="Email address" type="email" name="email"
                    placeholder="you@example.com" autoComplete="email"
                    value={formData.email} onChange={handleChange}
                />
                <AuthField
                    label="Password" type="password" name="password"
                    placeholder="At least 8 characters" autoComplete="new-password" minLength={8}
                    value={formData.password} onChange={handleChange}
                />

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                        type="checkbox" name="isSeller" className="size-4 accent-burgundy"
                        checked={formData.isSeller} onChange={handleChange}
                    />
                    Register as a seller
                </label>

                {message && <p role="alert" className="text-sm text-burgundy">{message}</p>}

                <button
                    type="submit" disabled={loading}
                    className="h-11 cursor-pointer rounded-lg bg-obsidian text-sm font-semibold text-porcelain hover:bg-obsidian/85 disabled:opacity-60"
                >
                    {loading ? 'Creating account...' : 'Create account'}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Register
