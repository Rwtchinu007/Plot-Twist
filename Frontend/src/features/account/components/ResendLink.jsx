import { useState } from 'react'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import { textButton } from '../../Shared/styles'
import { useAccount } from '../hook/useAccount'
import Notice from './Notice'

// Sends the email with the confirmation link
const ResendLink = ({ label = 'Send link' }) => {
    const { handleResendVerification } = useAccount()
    const [ isSending, setIsSending ] = useState(false)
    const [ notice, setNotice ] = useState(null)

    const handleClick = async () => {
        setIsSending(true)
        try {
            await handleResendVerification()
            setNotice({ text: 'Sent. Look in your inbox and spam folder.' })
        } catch (error) {
            setNotice({ text: getErrorMessage(error, 'Could not send the link. Please try again.'), isError: true })
        }
        setIsSending(false)
    }

    return (
        <>
            <button type="button" disabled={isSending} onClick={handleClick} className={textButton}>{isSending ? 'Sending…' : label}</button>
            <Notice notice={notice} className={notice ? 'mt-2' : ''} />
        </>
    )
}

export default ResendLink
