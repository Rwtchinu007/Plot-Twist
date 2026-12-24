import nodemailer from "nodemailer";
import { config } from "../config/config.js";
import { writeMail } from "./mailTemplate.js";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = config

// All three are needed. Without them, emails are shown in the backend terminal while developing
export const isMailSetUp = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS)

const transport = isMailSetUp && nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    requireTLS: SMTP_PORT !== 465, // never sends the password over an open connection
    auth: { user: SMTP_USER, pass: SMTP_PASS }
})

// Signs in to the email account without sending anything. Throws when that doesn't work
export const checkMailAccount = () => transport.verify()

async function sendMail({ to, subject, ...content }) {
    const { text, html, attachments } = writeMail(content)
    if (transport) return await transport.sendMail({ from: MAIL_FROM || `Plot Twist <${SMTP_USER}>`, to, subject, text, html, attachments })

    // Never in production, because the message can hold a private link
    if (config.NODE_ENV === "production") throw new Error("Email is not set up: fill in the SMTP settings")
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
