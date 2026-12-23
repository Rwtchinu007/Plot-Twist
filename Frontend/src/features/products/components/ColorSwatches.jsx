// Colour names from the catalogue, matched to colours the browser understands
const swatchColors = {
    'Black': '#1c1c1c', 'White': '#ffffff', 'Off White': '#f4efe2', 'Cream': '#f3e8cf', 'Beige': '#d9c5a0',
    'Khaki': '#b5a27a', 'Taupe': '#8b7d6b', 'Brown': '#6b4a2f', 'Mushroom Brown': '#9c8472', 'Rust': '#a4502a',
    'Grey': '#8e8e8e', 'Grey Melange': '#b4b4b4', 'Charcoal': '#3f4246', 'Silver': '#c9c9c9',
    'Blue': '#3d64a0', 'Navy Blue': '#1f2a4a', 'Teal': '#1f6f70', 'Green': '#3b6b45', 'Olive': '#5d5b36',
    'Red': '#b3242c', 'Maroon': '#6a1b2b', 'Pink': '#dd92a3', 'Purple': '#60407f', 'Lavender': '#b9a6d3',
    'Orange': '#dc7a34', 'Yellow': '#e3c044',
    'Multi': 'linear-gradient(90deg, #b3242c, #e3c044, #3b6b45, #3d64a0)',
}

const MAX_SHOWN = 5

// Small colour bars under a product. The selected one has a line below it.
const ColorSwatches = ({ colors, hexCodes = {}, selected, onSelect }) => {
    return (
        <div className="-ml-0.5 mt-0.5 flex items-center">
            {colors.slice(0, MAX_SHOWN).map(color => (
                <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={color}
                    aria-pressed={color === selected}
                    onClick={() => onSelect(color)}
                    className="cursor-pointer px-0.5 py-2 sm:pr-1.5"
                >
                    <span className={`block border-b pb-[3px] transition-colors duration-300 ${color === selected ? 'border-obsidian' : 'border-transparent'}`}>
                        <span className="block h-2 w-5 ring-1 ring-inset ring-obsidian/15" style={{ background: hexCodes[ color ] || swatchColors[ color ] || '#8e8e8e' }} />
                    </span>
                </button>
            ))}
            {colors.length > MAX_SHOWN && <span className="text-xs">{colors.length - MAX_SHOWN}+</span>}
        </div>
    )
}

export default ColorSwatches
