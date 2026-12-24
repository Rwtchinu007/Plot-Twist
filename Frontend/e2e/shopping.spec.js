import { expect, test } from '@playwright/test'
import { PASSWORD, fakeRazorpay, signIn, signUp } from './helpers'

const fillAddress = async (page) => {
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Address', { exact: true }).fill('12 Linking Road')
    await dialog.getByLabel('City').fill('Mumbai')
    await dialog.getByLabel('State').fill('Maharashtra')
    await dialog.getByLabel('PIN code').fill('400050')
    await dialog.getByRole('button', { name: 'Save address' }).click()
    await expect(dialog).toBeHidden()
}

const openProduct = async (page, title) => {
    await page.goto(`/shop?search=${encodeURIComponent(title)}`)
    await page.locator('main article').first().getByRole('link').click()
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
}

test('register, sign in, save a piece and move it to the cart', async ({ page }) => {
    const email = `new${Date.now()}@e2e.test`
    await page.goto('/')
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('link', { name: 'Register' }).click()
    await page.getByLabel('Full name').fill('Mira Kapoor')
    await page.getByLabel('Contact number').fill(String(Date.now()).slice(-10))
    await page.getByLabel('Email address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()
    await page.getByRole('link', { name: 'Continue to the shop' }).click()
    await expect(page).toHaveURL('/')

    await page.getByRole('button', { name: /Account menu for Mira/ }).click()
    await expect(page.getByRole('link', { name: 'Seller Dashboard' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toBeVisible()

    // Saved as a guest, still there after signing in
    await page.goto('/women')
    await page.getByRole('button', { name: /^Save .* to wishlist$/ }).first().click()
    await page.goto('/login')
    await page.getByLabel('Email address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill('wrong-password')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('alert')).toHaveText('Invalid email or password')
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/')

    await page.goto('/account/wishlist')
    await page.getByRole('combobox').selectOption({ label: 'S' })
    await page.getByRole('button', { name: 'Move to cart' }).click()
    await expect(page.getByText('Nothing saved yet.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Shopping cart, 1 item' })).toBeVisible()
})

test('choose a size, change quantities, pay and see the order', async ({ page }) => {
    await signUp(page)
    await fakeRazorpay(page, 'pay')
    await openProduct(page, 'Test Piece 7')
    await page.locator('aside').getByRole('button', { name: 'Olive' }).click()
    await page.locator('aside').getByRole('button', { name: 'M', exact: true }).click()
    await expect(page.getByText('Only 3 left')).toBeVisible()
    await page.getByRole('button', { name: 'L, out of stock' }).click()
    await expect(page.locator('aside').getByRole('button', { name: 'Out of stock', exact: true })).toBeDisabled()
    await page.locator('aside').getByRole('button', { name: 'M', exact: true }).click()
    await page.locator('aside').getByRole('button', { name: 'Add to cart' }).click()
    await page.getByRole('link', { name: 'View cart' }).click()

    const summary = page.getByRole('region', { name: 'Order summary' })
    const more = page.getByRole('button', { name: 'Increase quantity' })
    await expect(summary).toContainText('₹1,105') // 1006 + 99 shipping
    await more.click()
    await expect(summary).toContainText('₹2,111')
    await more.click()
    await expect(more).toBeDisabled() // only three in stock
    await page.getByRole('button', { name: 'Decrease quantity' }).click()
    await expect(summary).toContainText('₹2,111')

    await summary.getByRole('button', { name: 'Add delivery address' }).click()
    await fillAddress(page)
    await summary.getByRole('button', { name: 'Proceed to checkout' }).click()
    await expect(page).toHaveURL(/order-success/)
    await expect(page.getByRole('main')).toContainText('Test Piece 7')
    await expect(page.getByRole('main')).toContainText('Mumbai')
    await expect(page.getByRole('link', { name: 'Shopping cart, 0 items' })).toBeVisible()
    expect(await page.evaluate(() => window.paidAmount)).toBe(211100)

    await page.getByRole('link', { name: 'View my orders' }).click()
    await expect(page.getByText('Being prepared')).toBeVisible()
    await openProduct(page, 'Test Piece 7')
    await page.locator('aside').getByRole('button', { name: 'Olive' }).click()
    await page.locator('aside').getByRole('button', { name: 'M', exact: true }).click()
    await expect(page.getByText('Only 1 left')).toBeVisible()
})

for (const [ result, message ] of [ [ 'cancel', 'Payment not completed' ], [ 'fake', 'Payment verification failed' ] ]) {
    test(`after a ${result} payment the cart is still there`, async ({ page }) => {
        await signUp(page)
        await fakeRazorpay(page, result)
        await openProduct(page, 'Test Piece 9')
        await page.locator('aside').getByRole('button', { name: 'Add to cart' }).click()
        await page.getByRole('link', { name: 'View cart' }).click()
        await page.getByRole('button', { name: 'Add delivery address' }).click()
        await fillAddress(page)
        await page.getByRole('button', { name: 'Proceed to checkout' }).click()
        await expect(page.getByText(message)).toBeVisible()
        await expect(page.getByRole('button', { name: 'Proceed to checkout' })).toBeEnabled()
        await expect(page.getByRole('link', { name: 'Shopping cart, 1 item' })).toBeVisible()
    })
}

test('update the profile, manage addresses and log out', async ({ page }) => {
    await signUp(page)
    await page.goto('/account')
    await page.getByLabel('Full name').fill('Mira K')
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Your details are saved.')).toBeVisible()

    const menu = page.getByRole('navigation', { name: 'Account' })
    await menu.getByRole('link', { name: 'Saved Addresses' }).click()
    await page.getByRole('button', { name: 'Add address' }).click()
    await fillAddress(page)
    await expect(page.getByText('Default', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('No addresses yet.')).toBeVisible()

    await menu.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toBeVisible()
    await page.goto('/account')
    await expect(page).toHaveURL('/login')
})

test('logging out also works when the tab is closed right away', async ({ page, context }) => {
    await signUp(page)
    await page.goto('/')
    await page.getByRole('button', { name: /Account menu for/ }).click()
    const started = page.waitForRequest('**/api/auth/logout')
    await page.getByRole('button', { name: 'Logout' }).click()
    await started
    await page.close()
    await expect.poll(async () => (await context.request.get('/api/auth/me')).status()).toBe(401)
})

test('confirming an email with the link', async ({ page }) => {
    await signIn(page, 'unconfirmed@e2e.test')
    await page.goto('/account')
    await expect(page.getByText('Confirm your email', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send link' })).toBeEnabled()

    await page.goto(`/verify-email#${'b'.repeat(64)}`)
    await expect(page.getByRole('heading', { name: 'That did not work.' })).toBeVisible()
    await page.goto('/')
    await page.goto(`/verify-email#${'a'.repeat(64)}`)
    await expect(page.getByRole('heading', { name: 'Email confirmed.' })).toBeVisible()

    await page.goto('/account')
    await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible()
    await expect(page.getByText('Confirm your email', { exact: true })).toHaveCount(0)
    await page.goto('/verify-email')
    await expect(page).toHaveURL('/account')
})

test('an unconfirmed email is explained at checkout', async ({ page }) => {
    await signUp(page)
    // The test backend has no email account, so it never asks for this itself
    await page.route('**/api/cart/payment/create/order', route => route.fulfill({ status: 403, json: { message: 'Confirm your email before you check out.' } }))
    await openProduct(page, 'Test Piece 11')
    await page.locator('aside').getByRole('button', { name: 'Add to cart' }).click()
    await page.getByRole('link', { name: 'View cart' }).click()
    await page.getByRole('button', { name: 'Add delivery address' }).click()
    await fillAddress(page)
    await page.getByRole('button', { name: 'Proceed to checkout' }).click()
    await expect(page.getByText('Confirm your email before you check out.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send the link again' })).toBeVisible()
})
