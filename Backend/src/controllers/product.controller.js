import productModel from "../models/product.model.js";
import cartModel from "../models/cart.model.js";
import { forgetProductList, getProductCards, getProductList } from "../dao/product.dao.js";
import { mustVerify } from "../services/verification.service.js";
import { uploadFile } from "../services/storage.service.js";
import {
    MAX_IMAGES, addVariants, checkSkus, problem, readAttributes, readHex, readJson, readPrice, readSku, readStock
} from "../services/variant.service.js";


const uploadPhotos = (files = []) => Promise.all(files.map(async file => {
    const image = await uploadFile({ buffer: file.buffer, fileName: file.originalname })
    return { url: image.url }
}))

// Sellers can only open their own products here
async function findOwnProduct(req) {
    const product = await productModel.findOne({
        _id: req.params.productId,
        seller: req.user._id
    });

    if (!product) throw problem(404, "Product not found")
    return product
}


export async function createProduct(req, res) {

    const { title, description, priceAmount, priceCurrency } = req.body;
    const seller = req.user;
    if (mustVerify(seller)) throw problem(403, "Confirm your email before you list a product. The link is in your inbox.")

    const images = await uploadPhotos(req.files)


    const product = await productModel.create({
        title,
        description,
        price: {
            amount: readPrice(priceAmount),
            currency: priceCurrency
        },
        images,
        seller: seller._id
    })
    forgetProductList()


    res.status(201).json({
        message: "Product created successfully",
        success: true,
        product
    })
}

export async function getSellerProducts(req, res) {
    const seller = req.user;

    const products = await getProductCards({ seller: seller._id });


    res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getAllProducts(req, res) {
    const products = await getProductList()

    return res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getProductDetails(req, res) {
    const { id } = req.params;

    const product = await productModel.findById(id)

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false
        })
    }

    return res.status(200).json({
        message: "Product details fetched successfully",
        success: true,
        product
    })
}


export async function addProductVariant(req, res) {
    const product = await findOwnProduct(req)

    const { priceAmount, priceCurrency, stock, sku, colorHex } = req.body
    const variant = {
        price: {
            // The price is optional and falls back to the product's price
            amount: Number(priceAmount) ? readPrice(priceAmount) : product.price.amount,
            currency: priceCurrency || product.price.currency
        },
        stock: readStock(stock || 0),
        attributes: readAttributes(readJson(req.body.attributes || "{}", "attributes")),
        sku: readSku(sku),
        colorHex: readHex(colorHex)
    }

    addVariants(product, [ variant ])
    await checkSkus(product, [ variant.sku ])

    // Photos are uploaded last, so a refused variant doesn't leave files behind
    product.variants.at(-1).images = await uploadPhotos(req.files)
    await product.save()
    forgetProductList()

    return res.status(200).json({
        message: "Product variant added successfully",
        success: true,
        product
    })
}

// Adds many variants at once. "variants" is a JSON list of { attributes, stock, price, sku, colorHex, photoGroup }.
// Variants with photoGroup 0 share the files sent as "images-0", group 1 those in "images-1", and so on.
// "copyImagesFrom" takes the photos of an existing variant instead.
export async function addManyVariants(req, res) {
    const product = await findOwnProduct(req)

    const list = readJson(req.body.variants, "variants")
    if (!Array.isArray(list) || list.length === 0) throw problem(400, "Choose at least one variant to create")
    if (list.length > 200) throw problem(400, "Create at most 200 variants at a time")

    const filesByGroup = {}
    for (const file of req.files || []) {
        filesByGroup[ file.fieldname ] = filesByGroup[ file.fieldname ] || []
        filesByGroup[ file.fieldname ].push(file)
    }
    if (Object.values(filesByGroup).some(files => files.length > MAX_IMAGES)) throw problem(400, `Add at most ${MAX_IMAGES} photos per color`)

    const variants = list.map(item => ({
        attributes: readAttributes(item?.attributes),
        stock: readStock(item.stock ?? 0),
        price: {
            amount: item.price === undefined ? product.price.amount : readPrice(item.price),
            currency: product.price.currency
        },
        mrp: product.mrp,
        sku: readSku(item.sku),
        colorHex: readHex(item.colorHex)
    }))

    const existing = product.variants.length
    addVariants(product, variants)
    await checkSkus(product, variants.map(variant => variant.sku))

    const photos = {}
    await Promise.all(Object.entries(filesByGroup).map(async ([ group, files ]) => {
        photos[ group ] = await uploadPhotos(files)
    }))
    list.forEach((item, index) => {
        const source = item.copyImagesFrom && product.variants.id(item.copyImagesFrom)
        const images = photos[ `images-${item.photoGroup}` ] || (source?.images || []).map(({ url }) => ({ url }))
        product.variants[ existing + index ].images = images
    })
    await product.save()
    forgetProductList()

    return res.status(201).json({
        message: `${variants.length} ${variants.length === 1 ? "variant" : "variants"} created`,
        success: true,
        product
    })
}

// Changes the stock, price or SKU of many variants. Body: { updates: [ { variantId, stock, price, sku } ] }
// Fields that are left out stay as they are, and one mistake stops the whole update.
export async function updateManyVariants(req, res) {
    const product = await findOwnProduct(req)

    const seen = new Set()
    const skus = []
    for (const { variantId, ...changes } of req.body.updates) {
        const variant = product.variants.id(variantId)
        if (!variant) throw problem(404, "One of the variants no longer exists. Refresh and try again.")
        if (seen.has(variantId)) throw problem(400, "A variant is listed twice")
        seen.add(variantId)
        applyChanges(product, variant, changes, skus)
    }

    await checkSkus(product, skus)
    await product.save()
    forgetProductList()

    return res.status(200).json({
        message: `${seen.size} ${seen.size === 1 ? "variant" : "variants"} saved`,
        success: true,
        product
    })
}

function applyChanges(product, variant, { stock, price, sku }, changedSkus) {
    if (stock !== undefined) variant.stock = readStock(stock)
    if (price !== undefined) {
        variant.price = { amount: readPrice(price), currency: variant.price?.currency || product.price.currency }
    }
    if (sku !== undefined) {
        const newSku = readSku(sku)
        if (newSku !== variant.sku) changedSkus.push(newSku)
        variant.sku = newSku
    }
}

// "keepImages" is a JSON list of the photo urls to keep, in order. New files are added after them
async function changePhotos(images, keepImages, files) {
    const current = images.map(image => image.url)
    const keep = keepImages === undefined ? current : readJson(keepImages, "keepImages")
    // Only photos that are already there, so nobody can point a product at another website
    if (!Array.isArray(keep) || keep.some(url => !current.includes(url))) throw problem(400, "The photos have changed. Refresh and try again.")
    if (keep.length + files.length > MAX_IMAGES && files.length) throw problem(400, `Add at most ${MAX_IMAGES} photos`)

    return [ ...keep.map(url => ({ url })), ...await uploadPhotos(files) ]
}

// Changes the title, description, prices and photos of a product. Fields that are left out stay as they are
export async function updateProduct(req, res) {
    const product = await findOwnProduct(req)
    const { title, description, priceAmount, mrp, keepImages } = req.body
    const files = req.files || []

    if (title !== undefined) product.title = title
    if (description !== undefined) product.description = description

    const oldPrice = product.price.amount
    const oldMrp = product.mrp
    if (priceAmount !== undefined) product.price = { amount: readPrice(priceAmount), currency: product.price.currency }
    if (mrp !== undefined) product.mrp = mrp === "" ? undefined : readPrice(mrp)
    if (product.mrp && product.mrp < product.price.amount) throw problem(400, "The original price can't be lower than the price")

    // Sizes that cost the same as the product follow it. Sizes with their own price keep it
    for (const variant of product.variants) {
        if (!variant.price || variant.price.amount === oldPrice) variant.price = product.price
        if (variant.mrp === oldMrp) variant.mrp = product.mrp
    }

    if (keepImages !== undefined || files.length) product.images = await changePhotos(product.images, keepImages, files)
    await product.save()
    forgetProductList()

    return res.status(200).json({
        message: "Product saved",
        success: true,
        product
    })
}

// Past orders keep their own copy of the title, photo and price, so they are not affected
export async function deleteProduct(req, res) {
    const product = await findOwnProduct(req)

    await product.deleteOne()
    forgetProductList()
    await cartModel.updateMany({ "items.product": product._id }, { $pull: { items: { product: product._id } } })

    return res.status(200).json({
        message: "Product deleted",
        success: true
    })
}

// Changes one variant, including its photos.
// "keepImages" is a JSON list of the current photo urls to keep, in order. New files are added after them.
export async function updateVariant(req, res) {
    const product = await findOwnProduct(req)
    const variant = product.variants.id(req.params.variantId)
    if (!variant) throw problem(404, "Variant not found")

    const skus = []
    applyChanges(product, variant, req.body, skus)
    await checkSkus(product, skus)

    const files = req.files || []
    if (req.body.keepImages !== undefined || files.length) {
        const images = await changePhotos(variant.images, req.body.keepImages, files)
        const color = variant.attributes.get("Color")
        const targets = req.body.applyImagesToColor === "true" && color
            ? product.variants.filter(other => other.attributes.get("Color") === color)
            : [ variant ]
        for (const target of targets) target.images = images
    }

    await product.save()
    forgetProductList()

    return res.status(200).json({
        message: "Variant saved",
        success: true,
        product
    })
}
