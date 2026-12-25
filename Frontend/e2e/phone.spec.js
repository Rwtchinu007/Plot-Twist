import { expect, test } from '@playwright/test'

const userAgent = 'Mozilla/5.0 (Linux; Android 14; Phone) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
const size = { width: 360, height: 740 }
const getWidth = (page) => page.evaluate(() => document.documentElement.clientWidth)
const countLoads = (page) => {
    const loads = []
    page.on('request', request => { if (request.isNavigationRequest()) loads.push(request.url()) })
    return loads
}

test.describe('on a phone', () => {
    test.use({ viewport: size, screen: size, isMobile: true, hasTouch: true, userAgent })

    test('a page that opens too wide goes back to the phone view', async ({ page }) => {
        // The browser ignores the setting at first
        await page.route('/', async route => {
            const response = await route.fetch()
            await route.fulfill({ response, body: (await response.text()).replace('width=device-width, initial-scale=1.0', 'width=980') })
        })
        const loads = countLoads(page)
        await page.goto('/')
        await expect.poll(() => getWidth(page)).toBe(360)
        await page.waitForTimeout(1000)
        expect(await getWidth(page)).toBe(360)
        expect(loads).toHaveLength(1)
    })

    test('a normal page is left alone', async ({ page }) => {
        const loads = countLoads(page)
        await page.goto('/')
        await page.waitForTimeout(1000)
        expect(await getWidth(page)).toBe(360)
        expect(loads).toHaveLength(1)
    })

    test('fields have text that iPhones do not zoom in on', async ({ page }) => {
        await page.setViewportSize({ width: 740, height: 360 })
        await page.goto('/login')
        await expect(page.locator('input[type=password]')).toHaveCSS('font-size', '16px')
    })
})

test('the "Desktop site" option of a phone is respected', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 980, height: 1800 }, screen: size, hasTouch: true, userAgent: userAgent.replace(' Mobile', '') })
    const page = await context.newPage()
    const loads = countLoads(page)
    await page.goto('http://localhost:4180/')
    await page.waitForTimeout(1000)
    expect(await getWidth(page)).toBe(980)
    expect(loads).toHaveLength(1)
    await context.close()
})

test('a page that stays too wide is refreshed once, not forever', async ({ browser }) => {
    // Without isMobile this browser ignores the setting completely
    const context = await browser.newContext({ viewport: { width: 980, height: 1800 }, screen: size, hasTouch: true, userAgent })
    const page = await context.newPage()
    const loads = countLoads(page)
    await page.goto('http://localhost:4180/')
    await page.waitForTimeout(3000)
    expect(loads).toHaveLength(2)
    await context.close()
})
