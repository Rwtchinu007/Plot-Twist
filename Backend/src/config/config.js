import dotenv from "dotenv"
dotenv.config()


if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in environment variables")
}

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables")
}

if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("GOOGLE_CLIENT_ID is not defined in environment variables")
}

if (!process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("GOOGLE_CLIENT_SECRET is not defined in environment variables")
}

if (!process.env.IMAGEKIT_PRIVATE_KEY) {
    throw new Error("IMAGEKIT_PRIVATE_KEY is not defined in environment variables")
}

if (!process.env.RAZORPAY_KEY_ID) {
    throw new Error("RAZORPAY_KEY_ID is not defined in environment variables")
}

if (!process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("RAZORPAY_KEY_SECRET is not defined in environment variables")
}

// Render sets these two by itself
const isOnRender = process.env.RENDER === "true"
const websiteUrl = process.env.FRONTEND_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:5173"

export const config = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    NODE_ENV: process.env.NODE_ENV || "development",
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    FRONTEND_URL: websiteUrl.replace(/\/+$/, ""),
    // Sends emails over HTTPS. Needed on hosts that block email ports, like the free plan of Render
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    // Or the email account of the shop. Without either, emails are only shown in the terminal
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_USER: process.env.SMTP_USER,
    // Google shows its app passwords in groups of four letters, but they are used without the spaces
    SMTP_PASS: process.env.SMTP_HOST === "smtp.gmail.com" ? process.env.SMTP_PASS?.replace(/\s/g, "") : process.env.SMTP_PASS,
    MAIL_FROM: process.env.MAIL_FROM,
    // Optional: the secret chosen for the webhook in the Razorpay dashboard
    RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
    // How many proxies stand in front of this server. Needed online to see the visitors' real addresses
    TRUST_PROXY: Number(process.env.TRUST_PROXY) || (isOnRender ? 1 : 0),
    IS_ON_RENDER: isOnRender,
    RATE_LIMITS: process.env.RATE_LIMITS !== "off"
}

