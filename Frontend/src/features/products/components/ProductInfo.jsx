// What each fit in the catalogue means in practice
const fitNotes = {
    Oversized: 'Cut roomy through the shoulders and body. Take your usual size for the full oversized look, or go one down for a closer fit.',
    Regular: 'Follows the body without clinging. Take your usual size.',
    Box: 'Straight and wide through the body with a squared-off shape. Take your usual size.',
    'Cropped Box': 'Wide through the body and shorter in length. Take your usual size.',
    'Cropped Regular': 'A regular shape that ends higher on the waist. Take your usual size.',
    Relaxed: 'A little extra room all over for an easy, unfussy shape. Take your usual size.',
    Loose: 'Generous through the leg and body, so it moves with you. Take your usual size.',
    Baggy: 'Wide from the hip down with plenty of volume. Take your usual size and let it stack.',
    Slim: 'Sits close to the body. Go one size up if you prefer more room.',
    Straight: 'The same width from the knee to the hem. Take your usual size.',
    Bootcut: 'Close through the thigh with a slight flare below the knee. Take your usual size.',
    Flared: 'Fitted at the top and wide at the hem. Take your usual size.',
    'Wide leg': 'High volume from the hip to the hem. Take your usual size.',
}

const Row = ({ title, children }) => (
    <section className="grid gap-x-8 gap-y-3 border-t border-obsidian/15 py-7 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <h2 className="font-display text-xl tracking-[-0.01em]">{title}</h2>
        <div className="text-sm leading-relaxed text-ash">{children}</div>
    </section>
)

// Everything about the piece, below the photos. A row is left out when the product has no information for it.
const ProductInfo = ({ product, colors }) => {
    const features = (product.style || '').split(',').map(text => text.trim()).filter(Boolean)
    const specs = [
        [ 'Type', product.subcategory || product.category ],
        [ 'Made for', product.gender ],
        [ 'Fit', product.fit ],
        [ 'Material', product.fabric ],
        [ 'Colors', colors?.join(', ') ],
    ].filter(([ , value ]) => value)

    return (
        <div>
            <p className="max-w-3xl font-display text-2xl leading-snug tracking-[-0.01em] sm:text-[1.75rem]">{product.description}</p>

            {features.length > 0 && (
                <ul className="mb-10 mt-7 flex flex-wrap gap-2">
                    {features.map(feature => (
                        <li key={feature} className="border border-obsidian/20 px-3 py-1.5 text-[13px] first-letter:uppercase">{feature}</li>
                    ))}
                </ul>
            )}

            {specs.length > 0 && (
                <Row title="Details">
                    <dl className="space-y-2.5">
                        {specs.map(([ name, value ]) => (
                            <div key={name} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4">
                                <dt>{name}</dt>
                                <dd className="text-obsidian">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </Row>
            )}
            {fitNotes[ product.fit ] && <Row title="Size and fit">{fitNotes[ product.fit ]}</Row>}
            {product.care && <Row title="Care">{product.care}. Check the label inside before the first wash.</Row>}
            <Row title="Delivery and returns">
                <p>Shipping is free on orders of ₹5,000 or more.</p>
                <p className="mt-2">Changed your mind? Returns are free within 14 days of delivery.</p>
            </Row>
        </div>
    )
}

export default ProductInfo
