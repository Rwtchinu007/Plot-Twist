import { useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router"
import { useRazorpay } from "react-razorpay"
import { getErrorMessage } from "../../Shared/getErrorMessage"
import { useCart } from "./useCart"

// The payment, step by step: create the order, open the Razorpay window, let the server check the payment
export const useCheckout = () => {
    const user = useSelector(state => state.auth.user)
    const { handleCreateCartOrder, handleVerifyCartOrder, handleGetCart } = useCart()
    const { Razorpay, error: scriptError } = useRazorpay()
    const navigate = useNavigate()

    const [ step, setStep ] = useState("idle") // "idle", "opening", "paying" or "confirming"
    const [ message, setMessage ] = useState("")
    const [ needsVerification, setNeedsVerification ] = useState(false) // the email has to be confirmed first

    const stop = (text) => {
        setMessage(text)
        setStep("idle")
    }

    async function handlePaid(response) {
        setStep("confirming")
        try {
            await handleVerifyCartOrder(response)
        } catch (error) {
            return stop(`${getErrorMessage(error, "We could not confirm your payment.")} If money left your account, send us this order number: ${response.razorpay_order_id}`)
        }
        navigate(`/order-success?order_id=${response.razorpay_order_id}`)
        handleGetCart().catch(console.error) // the paid pieces are out of the cart now
    }

    async function handleCheckout(addressId) {
        if (scriptError || !Razorpay) return stop("The payment window could not be loaded. Check your connection and refresh the page.")

        setMessage("")
        setNeedsVerification(false)
        setStep("opening")
        try {
            const { order, key } = await handleCreateCartOrder(addressId)

            let isPaid = false
            const payment = new Razorpay({
                key,
                amount: order.amount, // in paise
                currency: order.currency,
                order_id: order.id,
                name: "Plot Twist",
                handler: (response) => {
                    isPaid = true
                    handlePaid(response)
                },
                prefill: {
                    name: user.fullname,
                    email: user.email,
                    contact: user.contact,
                },
                modal: {
                    ondismiss: () => { if (!isPaid) stop("Payment not completed. Your cart is still here.") },
                },
                theme: {
                    color: "#262628", // Razorpay needs a plain hex colour
                },
            })
            setStep("paying")
            payment.open()
        } catch (error) {
            setNeedsVerification(error.response?.status === 403)
            handleGetCart().catch(console.error) // shows the current stock if that was the problem
            stop(getErrorMessage(error, "Could not start the payment. Please try again."))
        }
    }

    return { handleCheckout, step, message, needsVerification }
}
