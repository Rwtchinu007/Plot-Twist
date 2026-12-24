import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import ProductPhoto from './ProductPhoto'
import ProductCarousel from './ProductCarousel'

afterEach(cleanup)

test('a photo is tried again once and then replaced', () => {
    render(<ProductPhoto url="https://ik.imagekit.io/shop/a.jpg" alt="Tee" />)
    const photo = () => screen.getByAltText('Tee')
    expect(photo().getAttribute('src')).toContain('tr=w-800')
    fireEvent.error(photo())
    expect(photo().getAttribute('src')).toBe('https://ik.imagekit.io/shop/a.jpg?retry=1')
    fireEvent.error(photo())
    expect(photo().getAttribute('src')).toBe('/editorial_warm.webp')
    fireEvent.error(photo()) // must not go on forever
    expect(photo().getAttribute('src')).toBe('/editorial_warm.webp')
})

test('a carousel keeps its place while loading and disappears when there is nothing to show', () => {
    const { container, rerender } = render(<MemoryRouter><ProductCarousel title="New arrivals" products={[]} isLoading /></MemoryRouter>)
    expect(screen.getByText('New arrivals')).toBeTruthy()
    expect(container.querySelectorAll('li')).toHaveLength(4)
    rerender(<MemoryRouter><ProductCarousel title="New arrivals" products={[]} /></MemoryRouter>)
    expect(container.innerHTML).toBe('')
})
