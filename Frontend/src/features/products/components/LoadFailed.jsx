import { secondaryButton } from '../../Shared/styles'

// Shown in the place of the products when the list could not be loaded
const LoadFailed = ({ onRetry, className = 'py-24' }) => (
    <div role="alert" className={`text-center font-sans text-sm text-obsidian ${className}`}>
        <p>The products could not be loaded. Check your connection and try again.</p>
        <button type="button" onClick={onRetry} className={`${secondaryButton} mt-6`}>Try again</button>
    </div>
)

export default LoadFailed
