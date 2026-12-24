import cartModel from "../models/cart.model.js";

// The one cart of a user. Older versions of the shop could leave extra empty carts behind,
// so every request picks the same one: the cart with items, or else the oldest.
export async function findCartId(userId) {
    const cart = await cartModel.findOne({ user: userId, "items.0": { $exists: true } }, { _id: 1 }).sort({ _id: 1 })
        || await cartModel.findOne({ user: userId }, { _id: 1 }).sort({ _id: 1 })
    return cart?._id
}

// A new cart gets the id of its user, so two requests at the same moment can't create two
export async function findOrCreateCartId(userId) {
    const cartId = await findCartId(userId)
    if (cartId) return cartId

    try {
        await cartModel.create({ _id: userId, user: userId })
    } catch (error) {
        if (error.code !== 11000) throw error // the other request was first
    }
    return userId
}

export async function getCartDetails(userId) {
    const cartId = await findCartId(userId)
    if (!cartId) return undefined

    let cart = (await cartModel.aggregate([
        {
            $match: {
                _id: cartId
            }
        },
        { $unwind: { path: '$items' } },
        {
            $lookup: {
                from: 'products',
                localField: 'items.product',
                foreignField: '_id',
                as: 'items.product'
            }
        },
        { $unwind: { path: '$items.product' } },
        {
            $unwind: { path: '$items.product.variants' }
        },
        {
            $match: {
                $expr: {
                    $eq: [
                        '$items.variant',
                        '$items.product.variants._id'
                    ]
                }
            }
        },
        {
            $addFields: {
                itemPrice: {
                    price: {
                        $multiply: [
                            '$items.quantity',
                            '$items.product.variants.price.amount'
                        ]
                    },
                    currency:
                        '$items.product.variants.price.currency'
                }
            }
        },
        {
            $group: {
                _id: '$_id',
                totalPrice: { $sum: '$itemPrice.price' },
                currency: {
                    $first: '$itemPrice.currency'
                },
                items: { $push: '$items' }
            }
        }
    ]))[ 0 ]

    return cart
}