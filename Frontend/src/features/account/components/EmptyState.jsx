import { Link } from 'react-router'
import { primaryButton } from '../../Shared/styles'

const EmptyState = ({ title, text, linkText, linkTo }) => (
    <div className="border-t border-obsidian/15 py-16 text-center">
        <p className="font-display text-2xl tracking-[-0.01em]">{title}</p>
        <p className="mt-2 text-sm text-ash">{text}</p>
        {linkTo && <Link to={linkTo} className={`${primaryButton} mt-7`}>{linkText}</Link>}
    </div>
)

export default EmptyState
