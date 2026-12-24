import productModel from "../models/product.model.js";

const isSameColor = { $eq: [ "$$other.attributes.Color", "$$variant.attributes.Color" ] }
const hasImages = { $gt: [ { $size: { $ifNull: [ "$$other.images", [] ] } }, 0 ] }

const withoutIds = (images) => ({ $map: { input: { $ifNull: [ images, [] ] }, as: "image", in: { url: "$$image.url" } } })

// Products for lists and cards. All sizes of a colour have the same photos, so only the first one
// carries them. That makes the list many times smaller. The product page loads the full product.
export const getProductCards = (filter = {}) => productModel.aggregate([
    { $match: filter },
    {
        $project: {
            title: 1, gender: 1, category: 1, subcategory: 1, price: 1, mrp: 1,
            images: withoutIds("$images"),
            variants: {
                $map: {
                    input: "$variants",
                    as: "variant",
                    in: {
                        $let: {
                            vars: { photoVariant: { $first: { $filter: { input: "$variants", as: "other", cond: { $and: [ isSameColor, hasImages ] } } } } },
                            in: {
                                _id: "$$variant._id",
                                attributes: "$$variant.attributes",
                                stock: "$$variant.stock",
                                price: "$$variant.price",
                                colorHex: "$$variant.colorHex",
                                images: {
                                    $cond: [ { $eq: [ "$$photoVariant._id", "$$variant._id" ] }, withoutIds("$$variant.images"), [] ]
                                }
                            }
                        }
                    }
                }
            }
        }
    }
])

/*
 * The public list is the most used and slowest query, so it is kept in memory.
 * After a change in this process it is read again right away. Changes made elsewhere, for example by
 * a seed script, show up within a minute: the old list is sent while a new one is fetched.
 */
const FRESH_FOR = 60 * 1000
let list = null // { cards, readAt }
let pending = null // the running query, shared by everyone who asks meanwhile

function readList() {
    if (!pending) {
        const query = getProductCards()
            .then(cards => {
                if (pending === query) list = { cards, readAt: Date.now() }
                return cards
            })
            .finally(() => { if (pending === query) pending = null })
        pending = query
    }
    return pending
}

export async function getProductList() {
    if (!list) return readList()
    if (Date.now() - list.readAt > FRESH_FOR) readList().catch(error => console.error("Product list refresh failed:", error.message))
    return list.cards
}

// Call after changing products. A query that already started may miss the change, so it is dropped too
export function forgetProductList() {
    list = null
    pending = null
}
