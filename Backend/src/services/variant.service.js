// Rules shared by every endpoint that creates or changes product variants
import productModel from "../models/product.model.js";

export const MAX_STOCK = 100000
export const MAX_PRICE = 10000000
export const MAX_IMAGES = 7

// An error the error middleware sends to the browser as it is
export const problem = (status, message) => Object.assign(new Error(message), { status })

const clean = (text) => String(text).trim().toLowerCase()

// "Color: Black, Size: M" and "size: m, colour: black" are the same variant
export function getVariantKey(attributes) {
    const entries = attributes instanceof Map ? [ ...attributes ] : Object.entries(attributes || {})
    return JSON.stringify(entries
        .map(([ name, value ]) => [ clean(name).replace(/^colour$/, "color"), clean(value) ])
        .sort())
}

export function readAttributes(attributes) {
    if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) throw problem(400, "Variant options are not valid")

    const entries = Object.entries(attributes)
        .map(([ name, value ]) => [ String(name).trim(), String(value ?? "").trim() ])
        .filter(([ name, value ]) => name && value)

    if (entries.length === 0) throw problem(400, "A variant needs at least one option, such as a color or size")
    // MongoDB doesn't accept these in the names of a map
    if (entries.some(([ name ]) => name.includes(".") || name.startsWith("$"))) throw problem(400, "Option names can't contain . or start with $")
    if (entries.some(([ name, value ]) => name.length > 30 || value.length > 60)) throw problem(400, "Option names and values must be shorter")

    return Object.fromEntries(entries)
}

const isEmpty = (value) => value === undefined || value === null || value === ""

export function readStock(value) {
    const stock = isEmpty(value) ? NaN : Number(value)
    if (!Number.isInteger(stock) || stock < 0 || stock > MAX_STOCK) {
        throw problem(400, `Stock must be a whole number from 0 to ${MAX_STOCK}`)
    }
    return stock
}

export function readPrice(value) {
    const price = isEmpty(value) ? NaN : Number(value)
    if (!(price > 0 && price <= MAX_PRICE)) throw problem(400, `Price must be more than 0 and at most ${MAX_PRICE}`)
    return Math.round(price * 100) / 100
}

export function readSku(value) {
    const sku = String(value ?? "").trim()
    if (sku.length > 60) throw problem(400, "SKU must be at most 60 characters long")
    return sku || undefined
}

export function readHex(value) {
    if (isEmpty(value)) return undefined
    if (!/^#[0-9a-f]{6}$/i.test(value)) throw problem(400, "Color code must look like #1c1c1c")
    return value
}

// Text fields in a photo upload arrive as JSON
export function readJson(text, name) {
    try {
        return JSON.parse(text)
    } catch {
        throw problem(400, `${name} is not valid`)
    }
}

// Call after the changes are made on the product and before saving it.
// Only SKUs that were added or changed are checked, so old data can't block a save.
export async function checkSkus(product, changedSkus) {
    const skus = changedSkus.filter(Boolean)

    for (const sku of skus) {
        const sameSku = product.variants.filter(variant => variant.sku && clean(variant.sku) === clean(sku))
        if (sameSku.length > 1) throw problem(409, `SKU ${sku} is used by more than one variant`)
    }

    if (skus.length && await productModel.exists({ _id: { $ne: product._id }, "variants.sku": { $in: skus } })) {
        throw problem(409, skus.length === 1 ? `SKU ${skus[ 0 ]} is already used by another product` : "One of the SKUs is already used by another product")
    }
}

// Adds the variants, or none of them if one already exists
export function addVariants(product, variants) {
    const keys = new Set(product.variants.map(variant => getVariantKey(variant.attributes)))

    for (const variant of variants) {
        const key = getVariantKey(variant.attributes)
        if (keys.has(key)) throw problem(409, `${Object.values(variant.attributes).join(" / ")} already exists`)
        keys.add(key)
        product.variants.push(variant)
    }

    // Makes the save fail if another request changed the variants meanwhile,
    // so two requests at once can't both add the same variant
    product.increment()
}
