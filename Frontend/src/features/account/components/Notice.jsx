// A short message after an action. Screen readers read it out when it changes.
const Notice = ({ notice, className = '' }) => (
    <p role="status" className={`text-[13px] ${notice?.isError ? 'text-burgundy' : 'text-moss'} ${className}`}>{notice?.text}</p>
)

export default Notice
