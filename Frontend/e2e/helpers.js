import crypto from 'node:crypto'
import { expect } from '@playwright/test'

export const PASSWORD = 'password1'
const digits = () => String(crypto.randomInt(1e9, 9.9e9))

// Creates an account and signs this browser in, without going through the form
export async function signUp(page, { seller = false } = {}) {
    const account = { email: `user${digits()}@e2e.test`, contact: digits(), password: PASSWORD, fullname: 'Mira Kapoor', isSeller: seller }
    expect((await page.request.post('/api/auth/register', { data: account })).status()).toBe(200)
    return account
}

export const signIn = async (page, email) =>
    expect((await page.request.post('/api/auth/login', { data: { email, password: PASSWORD } })).status()).toBe(200)

// Takes the place of the Razorpay window. "result" is "pay", "cancel" or "fake" (a wrong signature)
export async function fakeRazorpay(page, result) {
    await page.exposeFunction('signPayment', (orderId) => result === 'fake' ? 'f'.repeat(64)
        : crypto.createHmac('sha256', 'test-key-secret').update(`${orderId}|pay_e2e`).digest('hex'))
    await page.route('https://checkout.razorpay.com/**', route => route.fulfill({
        contentType: 'text/javascript',
        body: `window.Razorpay = class {
            constructor(options) { this.options = options }
            on() {}
            async open() {
                window.paidAmount = this.options.amount
                if (${JSON.stringify(result)} === 'cancel') return this.options.modal.ondismiss()
                const razorpay_signature = await window.signPayment(this.options.order_id)
                this.options.handler({ razorpay_order_id: this.options.order_id, razorpay_payment_id: 'pay_e2e', razorpay_signature })
            }
        }`,
    }))
}

// Photos that the page shows as broken
export const brokenPhotos = (page) => page.locator('img').evaluateAll(images => images
    .filter(image => image.complete && image.naturalWidth === 0 && image.currentSrc).map(image => image.currentSrc))
