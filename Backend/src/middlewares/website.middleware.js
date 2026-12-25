import crypto from "crypto";
import express from "express";
import fs from "fs";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "../config/config.js";

// The built React site. While developing it doesn't exist, and Vite serves the pages instead
const folder = fileURLToPath(new URL("../../../Frontend/dist", import.meta.url))
const indexFile = path.join(folder, "index.html")
const banner = fileURLToPath(new URL("../assets/email-banner.jpg", import.meta.url))

// Browsers only run the small script inside index.html when its fingerprint is on the list
function getScriptHashes() {
    const html = fs.readFileSync(indexFile, "utf8").replace(/\r\n/g, "\n")
    return [ ...html.matchAll(/<script>([\s\S]*?)<\/script>/g) ]
        .map(([ , code ]) => `'sha256-${crypto.createHash("sha256").update(code).digest("base64")}'`)
}

// Where Google Analytics sends its visitor counts
const googleAnalytics = [ "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com" ]

const protectPages = () => helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: [ "'self'", ...getScriptHashes(), "https://*.razorpay.com", "https://*.googletagmanager.com" ],
            frameSrc: [ "https://*.razorpay.com" ],
            connectSrc: [ "'self'", "https://*.razorpay.com", ...googleAnalytics ],
            formAction: [ "'self'", "https://*.razorpay.com" ],
            imgSrc: [ "'self'", "data:", "blob:", "https:" ],
            upgradeInsecureRequests: config.NODE_ENV === "production" ? [] : null
        }
    },
    // Razorpay opens bank pages in a new window and checks which website the payment comes from
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" }
})

export function serveWebsite(app) {
    // Emails show this picture, so other websites may load it
    app.get("/email-banner.jpg", (_req, res) => {
        res.set("Cross-Origin-Resource-Policy", "cross-origin")
        res.sendFile(banner, { maxAge: "7d" })
    })

    if (!fs.existsSync(indexFile)) {
        app.get("/", (_req, res) => res.json({ message: "Server is running" }))
        return
    }

    app.use(protectPages())
    // The names of these files change with their content, so browsers can keep them
    app.use("/assets", express.static(path.join(folder, "assets"), { maxAge: "1y", immutable: true, fallthrough: false }))
    app.use(express.static(folder, { index: false, maxAge: "1h" }))
    // Every other address is a page of the React site
    app.get(/.*/, (_req, res) => {
        res.set("Cache-Control", "no-cache")
        res.sendFile(indexFile, { cacheControl: false })
    })
}
