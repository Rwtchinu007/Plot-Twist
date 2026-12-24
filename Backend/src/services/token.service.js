import crypto from "crypto";

// Links in emails carry a random token. Only its fingerprint is stored, so a leaked database can't be used to open them
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex")

export const createToken = () => {
    const token = crypto.randomBytes(32).toString("hex")
    return { token, tokenHash: hashToken(token) }
}
