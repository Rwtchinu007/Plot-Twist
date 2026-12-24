import { expect, test } from '@playwright/test'
import { brokenPhotos, signIn, signUp } from './helpers'

const sizes = { phone: { width: 360, height: 740 }, tablet: { width: 820, height: 1180 }, desktop: { width: 1366, height: 768 } }
const guestPages = [ '/', '/shop', '/women', '/men', '/new-arrivals', '/bestsellers', '/collections', '/shop?category=Jeans', '/shop?search=nothing-here',
    '/shop?collection=off-script', '/wishlist', '/info/privacy', '/info/terms', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email#wrong' ]
const accountPages = [ '/cart', '/account', '/account/orders', '/account/wishlist', '/account/addresses', '/account/security', '/order-success' ]
const sellerPages = [ '/seller/dashboard', '/seller/create-product' ]

for (const [ name, viewport ] of Object.entries(sizes)) {
    test(`every page fits and works on a ${name}`, async ({ page }) => {
        test.setTimeout(120000)
        await page.setViewportSize(viewport)
        const problems = []
        let current
        page.on('pageerror', error => problems.push(`${current}: ${error.message}`))
        page.on('console', message => {
            // A guest asking "who am I" is answered with 401 and a wrong link with 400, which is fine
            if (message.type() === 'error' && !/401|400/.test(message.text())) problems.push(`${current}: ${message.text()}`)
        })

        const check = async (path) => {
            current = path
            await page.goto(path)
            await page.waitForLoadState('networkidle')
            const width = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
            if (width > 0) problems.push(`${path}: ${width}px too wide`)
            if (await page.locator('h1').count() !== 1) problems.push(`${path}: ${await page.locator('h1').count()} main headings`)
            problems.push(...(await brokenPhotos(page)).map(url => `${path}: broken photo ${url}`))
        }

        for (const path of guestPages) await check(path)
        const { products } = await (await page.request.get('/api/products')).json()
        await check(`/product/${products[ 0 ]._id}`)
        await signIn(page, 'seller@e2e.test') // sellers can open the buyer pages too
        for (const path of [ ...accountPages, ...sellerPages, `/seller/product/${products[ 0 ]._id}` ]) await check(path)
        expect(problems).toEqual([])
    })
}

test('pages are closed to people who may not see them', async ({ page }) => {
    for (const path of [ ...accountPages, ...sellerPages ]) {
        await page.goto(path)
        await expect(page).toHaveURL('/login')
    }
    await signUp(page)
    for (const path of sellerPages) {
        await page.goto(path)
        await expect(page).toHaveURL('/')
    }

    // Another seller can look at the address, but gets no controls
    const { products } = await (await page.request.get('/api/products')).json()
    await signUp(page, { seller: true })
    await page.goto(`/seller/product/${products[ 0 ]._id}`)
    await expect(page.getByText(/can't find this product/)).toBeVisible()
    await page.goto('/no-such-page')
    await expect(page).toHaveURL('/')
})

test('an ended session leads to the login page', async ({ page }) => {
    await signUp(page)
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    await page.context().clearCookies()
    await page.getByRole('link', { name: 'My Orders' }).first().click()
    await expect(page).toHaveURL('/login')
})

test('the menus work on a phone and with the keyboard', async ({ page }) => {
    await page.setViewportSize(sizes.phone)
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Women' }).click()
    await expect(page).toHaveURL('/women')
    await page.getByRole('button', { name: 'Open search' }).click()
    await page.getByRole('searchbox', { name: 'Search products' }).fill('piece 12')
    await page.keyboard.press('Enter')
    await expect(page.locator('main article')).toHaveCount(2) // one per colour

    await page.setViewportSize(sizes.desktop)
    const button = page.getByRole('button', { name: 'Account menu' })
    await button.press('Enter')
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('link', { name: 'Login' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
})

test('every link in the footer and header leads somewhere', async ({ page }) => {
    await page.goto('/shop')
    const links = await page.locator('header a, footer a').evaluateAll(list => [ ...new Set(list.map(link => link.getAttribute('href'))) ].filter(href => href.startsWith('/')))
    for (const link of links) {
        await page.goto(link)
        await expect(page.locator('h1')).toBeVisible()
        await expect(page.locator('h1')).not.toHaveText('Page not found')
    }
})

test('a page that can not be downloaded offers to load it again', async ({ page }) => {
    await page.goto('/')
    await page.route('**/assets/Login*.js', route => route.abort())
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('link', { name: 'Login' }).click()
    await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeVisible()
    await page.unroute('**/assets/Login*.js')
    await page.getByRole('button', { name: 'Load again' }).click()
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
})
