import mongoose from 'mongoose';
import priceSchema from "./price.schema.js";

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    gender: String, // "Women" or "Men"
    category: String,
    subcategory: String,
    fabric: String,
    fit: String,
    style: String,
    care: String,
    price: {
        type: priceSchema,
        required: true
    },
    mrp: Number, // original price before discount, same currency as price
    images: [
        {
            url: {
                type: String,
                required: true
            }
        }
    ],
    variants: [
        {
            images: [
                {
                    url: {
                        type: String,
                        required: true
                    }
                }
            ],
            stock: {
                type: Number,
                default: 0
            },
            attributes: {
                type: Map,
                of: String
            },
            price: {
                type: priceSchema,
            },
            mrp: Number,
            sku: String,
            colorHex: String
        },

    ]
}, { timestamps: true })

productSchema.index({ seller: 1 })


const productModel = mongoose.model('product', productSchema);

export default productModel;