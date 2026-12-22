import { useState } from 'react'

// Label + input. Password fields also get a show/hide button.
const AuthField = ({ label, type = 'text', ...inputProps }) => {
    const [ showPassword, setShowPassword ] = useState(false)
    const isPassword = type === 'password'

    return (
        <div>
            <label htmlFor={inputProps.name} className="mb-1.5 block text-sm font-medium leading-5">{label}</label>
            <div className="relative">
                <input
                    id={inputProps.name}
                    type={showPassword ? 'text' : type}
                    required
                    className={`h-11 w-full rounded-lg border border-[#dedad4] bg-[#faf9f7] px-3.5 text-base outline-none placeholder:text-[#7a756f] focus:border-[#111] focus:bg-white focus:ring-1 focus:ring-[#111] sm:text-sm ${isPassword ? 'pr-12' : ''}`}
                    {...inputProps}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-[#66625d] hover:text-[#111]"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z" />
                            <circle cx="12" cy="12" r="3" />
                            {showPassword && <path d="M4 20 20 4" />}
                        </svg>
                    </button>
                )}
            </div>
        </div>
    )
}

export default AuthField
