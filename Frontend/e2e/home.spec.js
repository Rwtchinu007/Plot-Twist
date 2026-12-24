import { expect, test } from '@playwright/test'
import { brokenPhotos } from './helpers'

const firstRow = (page) => page.locator('section', { has: page.getByRole('heading', { name: /New arrivals|The winter drop/ }) }).first()
const cards = (page) => firstRow(page).locator('article')

const photosReady = (page) => expect.poll(() => cards(page).evaluateAll(list => list.slice(0, 4)
    .filter(card => { const image = card.querySelector('img'); return image?.complete && image.naturalWidth > 0 }).length), { timeout: 20000 }).toBe(4)

const measureShifts = (page) => page.addInitScript(() => {
    window.shift = 0
    new PerformanceObserver(list => list.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.shift += entry.value }))
        .observe({ type: 'layout-shift', buffered: true })
})

test('the first photos load after every refresh, stay the same and nothing jumps', async ({ page }) => {
    await measureShifts(page)
    let titles
    for (let visit = 0; visit < 5; visit++) {
        if (visit) await page.reload()
        else await page.goto('/')
        await photosReady(page)
        const now = await cards(page).locator('h3').allTextContents()
        if (titles) expect(now).toEqual(titles)
        titles = now
        expect(await page.evaluate(() => window.shift)).toBeLessThan(0.02)
    }
    expect(await brokenPhotos(page)).toEqual([])
})

test('placeholders hold the space while the products are slow', async ({ page }) => {
    await measureShifts(page)
    let answer
    const wait = new Promise(resolve => { answer = resolve })
    await page.route('**/api/products/', async route => { await wait; await route.continue() })
    await page.goto('/')

    const banner = page.getByRole('region', { name: 'Collections' })
    await expect(firstRow(page).locator('[aria-busy=true]')).toBeVisible()
    const before = (await banner.boundingBox()).y
    answer()
    await photosReady(page)
    expect(Math.abs((await banner.boundingBox()).y - before)).toBeLessThan(3)
    expect(await page.evaluate(() => window.shift)).toBeLessThan(0.02)
})

test('works on a slow connection without a cache', async ({ page }) => {
    const client = await page.context().newCDPSession(page)
    await client.send('Network.enable')
    await client.send('Network.setCacheDisabled', { cacheDisabled: true })
    await client.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 200000, uploadThroughput: 90000 })
    await page.goto('/')
    await photosReady(page)
})

test('a failing list is tried again, and the page offers a retry when it stays down', async ({ page }) => {
    let calls = 0
    await page.route('**/api/products/', route => ++calls <= 2 ? route.fulfill({ status: 503, body: '{}' }) : route.continue())
    await page.goto('/shop')
    await expect(page.locator('main article')).toHaveCount(24)

    await page.unroute('**/api/products/')
    await page.route('**/api/products/', route => route.fulfill({ status: 503, body: '{}' }))
    await page.goto('/')
    await expect(page.getByText('The products could not be loaded')).toBeVisible({ timeout: 15000 })
    await page.unroute('**/api/products/')
    await page.getByRole('button', { name: 'Try again' }).click()
    await photosReady(page)
})

test('a photo that fails is loaded again, or replaced', async ({ page }) => {
    // Every product photo fails, except when it is asked for again
    await page.route(/\?p=\d+-\d+$/, route => route.abort())
    await page.goto('/')
    await photosReady(page)
    expect(await brokenPhotos(page)).toEqual([])
})

test('one download of the list is enough for several pages', async ({ page }) => {
    let calls = 0
    page.on('request', request => { if (request.url().endsWith('/api/products/')) calls++ })
    await page.goto('/')
    await photosReady(page)
    for (const name of [ 'Women', 'Men', 'New Arrivals' ]) {
        await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click()
        await expect(page.locator('main article').first()).toBeVisible()
    }
    await page.goBack()
    await page.goto('/?again') // keeps this from passing only because of the browser history
    expect(calls).toBeLessThanOrEqual(2)
})
