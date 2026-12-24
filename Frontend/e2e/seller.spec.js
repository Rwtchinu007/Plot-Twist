import { expect, test } from '@playwright/test'
import { signUp } from './helpers'

const photo = { name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }

test('list a product, add variants, change stock, edit and delete it', async ({ page }) => {
    await signUp(page, { seller: true })
    await page.goto('/seller/dashboard')
    await expect(page.getByText('Nothing listed yet.')).toBeVisible()
    await page.getByRole('link', { name: 'New listing' }).click()
    await page.locator('input[type=file]').setInputFiles(photo)
    await page.getByLabel('Title').fill('Night Bus Hoodie')
    await page.getByLabel('Price').fill('1800')
    await page.getByLabel('Description').fill('Heavy fleece for late rides.')
    await page.getByRole('button', { name: /Drop it in the shop/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Night Bus Hoodie' })).toBeVisible()

    // Two colours in two sizes, minus one
    await page.getByRole('button', { name: 'Add variants' }).click()
    const dialog = page.getByRole('dialog')
    for (const color of [ 'Black', 'Sand' ]) {
        await dialog.getByLabel('New color name').fill(color)
        await dialog.getByLabel('New color name').press('Enter')
    }
    for (const size of [ 'M', 'L' ]) await dialog.getByRole('button', { name: size, exact: true }).click()
    await dialog.getByRole('checkbox', { name: 'Sand, L' }).uncheck()
    await dialog.getByLabel('Stock for each').fill('6')
    await dialog.getByRole('button', { name: 'Create 3 variants' }).click()
    await expect(page.getByText('3 variants created.')).toBeVisible()

    // Unsaved numbers are kept until they are saved, and leaving asks first
    const stock = page.getByLabel('Stock for Black, M')
    await stock.fill('-4')
    await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    await stock.fill('2')
    await page.getByRole('link', { name: 'All my products' }).click()
    await dialog.getByRole('button', { name: 'Keep editing' }).click()
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('1 variant saved.')).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Stock for Black, M')).toHaveValue('2')

    await page.getByRole('button', { name: 'Edit product' }).click()
    await dialog.getByLabel('Title').fill('Night Bus Zip Hoodie')
    await dialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Night Bus Zip Hoodie' })).toBeVisible()

    // Buyers see it, and it is gone after deleting
    const url = page.url().replace('/seller', '')
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await dialog.getByRole('button', { name: 'Keep it' }).click()
    await page.goto(url)
    await expect(page.getByRole('heading', { level: 1, name: 'Night Bus Zip Hoodie' })).toBeVisible()
    await page.goBack()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await dialog.getByRole('button', { name: 'Delete product' }).click()
    await expect(page.getByText('Nothing listed yet.')).toBeVisible()
    await page.goto(url)
    await expect(page.getByText(/can't find this piece/)).toBeVisible()
})
