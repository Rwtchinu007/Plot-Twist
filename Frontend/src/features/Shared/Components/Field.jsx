import { useId } from 'react'
import { inputStyle } from '../styles'

// Label + input + an optional hint or error. Pass as="textarea" for longer text
const Field = ({ as = 'input', inputClassName = '', label, hint, error, className = '', ...inputProps }) => {
    const id = useId()
    const Input = as

    return (
        <div className={className}>
            <label htmlFor={id} className="block text-[13px] text-ash">{label}</label>
            <Input
                id={id}
                className={`${inputStyle} ${inputClassName}`}
                aria-invalid={error ? true : undefined}
                aria-describedby={error || hint ? `${id}-note` : undefined}
                {...inputProps}
            />
            {(error || hint) && (
                <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? 'text-burgundy' : 'text-ash'}`}>{error || hint}</p>
            )}
        </div>
    )
}

export default Field
