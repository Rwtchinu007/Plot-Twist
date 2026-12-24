import { secondaryButton } from '../../Shared/styles'

// What a page shows before its data is there: quiet placeholder lines, or an error with a retry button
const LoadState = ({ error, onRetry }) => error ? (
    <div role="alert" className="border-t border-obsidian/15 py-12">
        <p className="text-sm">{error}</p>
        <button type="button" onClick={onRetry} className={`${secondaryButton} mt-5`}>Try again</button>
    </div>
) : (
    <div aria-busy="true" aria-label="Loading" className="border-t border-obsidian/15">
        {[ 1, 2, 3 ].map(row => (
            <div key={row} className="flex gap-5 border-b border-obsidian/10 py-6 motion-safe:animate-pulse">
                <div className="h-24 w-16 bg-porcelain-shade" />
                <div className="flex-1 space-y-3 pt-1">
                    <div className="h-3.5 w-1/3 bg-porcelain-shade" />
                    <div className="h-3.5 w-1/5 bg-porcelain-shade" />
                </div>
            </div>
        ))}
    </div>
)

export default LoadState
