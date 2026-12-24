import { describe, expect, test } from 'vitest'
import { bulkActions, compareSizes, getPriceError, getStatus, getStockError, getVariantKey, groupByColor, makeSkus } from './inventory'

test('the same options give the same key, however they are written', () => {
    expect(getVariantKey({ Color: 'Black', Size: 'M' })).toBe(getVariantKey({ size: ' m ', colour: 'BLACK' }))
    expect(getVariantKey({ Color: 'Black', Size: 'M' })).not.toBe(getVariantKey({ Color: 'Black', Size: 'L' }))
})

test('sizes are put in the order people expect', () => {
    expect([ 'XL', 'S', '3XL', 'XS', 'M' ].sort(compareSizes)).toEqual([ 'XS', 'S', 'M', 'XL', '3XL' ])
    expect([ '10', '9', '32' ].sort(compareSizes)).toEqual([ '9', '10', '32' ])
})

test('variants are grouped by colour, with one photo and swatch per group', () => {
    const variant = (Color, Size, extra) => ({ _id: Color + Size, attributes: { Color, Size }, ...extra })
    const groups = groupByColor([ variant('Red', 'M'), variant('Blue', 'S'), variant('red', 'S', { colorHex: '#f00', images: [ { url: 'a.jpg' } ] }) ])
    expect(groups.map(({ name, hex, image, variants }) => [ name, hex, image, variants.length ])).toEqual([ [ 'Red', '#f00', 'a.jpg', 2 ], [ 'Blue', undefined, undefined, 1 ] ])
})

test('SKUs never repeat', () => {
    const skus = makeSkus('PT', [ { color: 'Forest Green', size: 'M' }, { color: 'Forest Grey', size: 'M' } ], [ 'pt-forestgr-m' ])
    expect(skus).toEqual([ 'PT-FORESTGR-M-2', 'PT-FORESTGR-M-3' ])
})

describe('numbers', () => {
    test.each([ [ '0', true ], [ '12', true ], [ '-1', false ], [ '1.5', false ], [ '', false ], [ 'abc', false ], [ '100001', false ] ])('stock %s', (text, isValid) => {
        expect(getStockError(text) === null).toBe(isValid)
    })
    test.each([ [ '999', true ], [ '0', false ], [ '', false ], [ '-5', false ], [ 'x', false ] ])('price %s', (text, isValid) => {
        expect(getPriceError(text) === null).toBe(isValid)
    })
    test('stock status', () => expect([ 0, 1, 5, 6 ].map(getStatus)).toEqual([ 'out', 'low', 'low', 'available' ]))
    test('taking away more than there is stops at zero', () => {
        expect(bulkActions.find(({ value }) => value === 'stock-remove').apply(3, 10)).toBe(0)
    })
})
