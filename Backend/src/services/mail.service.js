import nodemailer from "nodemailer";
import { config } from "../config/config.js";
import { BANNER_CID, writeMail } from "./mailTemplate.js";

const { BREVO_API_KEY, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = config

const usesBrevo = Boolean(BREVO_API_KEY && MAIL_FROM)
const usesSmtp = !usesBrevo && Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS)

// Without one of the two, emails are shown in the backend terminal while developing
export const isMailSetUp = usesBrevo || usesSmtp

const transport = usesSmtp && nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    requireTLS: SMTP_PORT !== 465, // never sends the password over an open connection
    auth: { user: SMTP_USER, pass: SMTP_PASS }
})

// Signs in to the email account without sending anything. Throws when that doesn't work
export const checkMailAccount = () => usesBrevo ? askBrevo("account") : transport.verify()

async function askBrevo(address, content) {
    const response = await fetch(`https://api.brevo.com/v3/${address}`, {
        method: content ? "POST" : "GET",
        headers: { "api-key": BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
        body: content && JSON.stringify(content),
        signal: AbortSignal.timeout(15000)
    })
    const answer = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(`Brevo ${response.status}: ${answer.message || "no details"}`)
    return answer
}

const sendWithBrevo = ({ to, subject, text, html }) => askBrevo("smtp/email", {
    // MAIL_FROM is an address, or a name and an address: Plot Twist <shop@example.com>
    sender: { name: "Plot Twist", email: MAIL_FROM.match(/<(.+)>/)?.[ 1 ] || MAIL_FROM.trim() },
    to: [ { email: to } ],
    subject,
    textContent: text,
    // Brevo can't put the banner inside the email, so it is loaded from the website
    htmlContent: html.replace(`cid:${BANNER_CID}`, `${config.FRONTEND_URL}/email-banner.jpg`)
})

async function sendMail({ to, subject, ...content }) {
    const { text, html, attachments } = writeMail(content)
    if (usesBrevo) return await sendWithBrevo({ to, subject, text, html })
    if (transport) return await transport.sendMail({ from: MAIL_FROM || `Plot Twist <${SMTP_USER}>`, to, subject, text, html, attachments })

    // Never in production, because the message can hold a private link
    if (config.NODE_ENV === "production") throw new Error("Email is not set up: fill in the Brevo or SMTP settings")
    console.log(`\n[email not set up] To: ${to}\nSubject: ${subject}\n\n${text}\n`)
}

export const sendPasswordResetMail = (user, link) => sendMail({
    to: user.email,
    subject: "Reset your Plot Twist password",
    title: "Choose a new password",
    preview: "Your link works once and expires in 30 minutes.",
    greeting: `Hi ${user.fullname},`,
    lines: [ "Forgot your password? It happens. Use the button below to choose a new one. The link works once and expires in 30 minutes." ],
    button: { label: "Choose a new password", link },
    note: "Didn't ask for this? You can ignore this email. Your password stays the same."
})

export const sendVerificationMail = (user, link) => sendMail({
    to: user.email,
    subject: "Confirm your email for Plot Twist",
    title: "Confirm your email",
    preview: "One tap and your account is ready.",
    greeting: `Hi ${user.fullname},`,
    lines: [ "Welcome to Plot Twist. Confirm that this address is yours, and your account is ready. The link expires in 24 hours." ],
    button: { label: "Confirm my email", link },
    note: "Didn't create an account with Plot Twist? You can ignore this email."
})

export const sendEmailChangedMail = (user, oldEmail) => sendMail({
    to: oldEmail,
    subject: "Your Plot Twist email was changed",
    title: "Your email was changed",
    preview: "This address no longer belongs to your account.",
    greeting: `Hi ${user.fullname},`,
    lines: [ "The email address of your Plot Twist account was just changed. This address no longer belongs to it." ],
    note: "If this wasn't you, contact us right away."
})

export const sendTestMail = (to) => sendMail({
    to,
    subject: "Plot Twist email works",
    title: "Your emails work",
    preview: "Plot Twist can reach your customers.",
    greeting: "Good news,",
    lines: [ "Your shop can send emails. This is what your customers will see." ],
    button: { label: "Open the shop", link: config.FRONTEND_URL }
})
