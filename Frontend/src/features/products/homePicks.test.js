import { beforeEach, expect, test, vi } from 'vitest'

const products = Array.from({ length: 40 }, (_, index) => ({ _id: String(index).padStart(24, '0'), category: 'Knitwear', gender: 'Men' }))

// Loading the file again is what a page refresh does
const open = async () => {
    vi.resetModules()
    const { getFeaturedRow } = await import('./homePicks')
    const row = getFeaturedRow(products, [])
    return [ row.title, ...row.products.map(({ _id }) => _id) ].join()
}

beforeEach(() => sessionStorage.clear())

test('a refresh shows the same pieces, a new visit can show others', async () => {
    const first = await open()
    expect(await open()).toBe(first)

    const visits = new Set()
    for (let visit = 0; visit < 6; visit++) {
        sessionStorage.clear()
        visits.add(await open())
    }
    expect(visits.size).toBeGreaterThan(1)
})

test('pieces of the other rows are left out', async () => {
    const { getFeaturedRow } = await import('./homePicks')
    expect(getFeaturedRow(products, products.slice(0, 35)).products).toHaveLength(5)
})
