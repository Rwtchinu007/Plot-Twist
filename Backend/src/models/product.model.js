import mongoose from "mongoose";
import priceSchema from "./price.schema.js";

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
 price:{
  type: priceSchema,
  required: true
 },
  // Optional compare-at (MRP) price; the storefront shows a strike-through and % off when it's higher
  mrp: {
    type: Number,
  },
  // Where an imported product came from (e.g. "dummyjson"), so imports can be re-run or removed
  source: {
    type: String,
  },
  // Storefront category, e.g. "Footwear"; when missing the storefront infers one from the title
  category: {
    type: String,
    trim: true,
  },
  brand: {
    type: String,
    trim: true,
  },
  // "Men" | "Women" | "Unisex" — powers the storefront's Men / Women navigation
  gender: {
    type: String,
    trim: true,
  },
  // The product's id in the source it was imported from (with `source`)
  sourceId: {
    type: String,
  },
  images: [
    {
      url: {
        type: String,
        required: true,
      },
    },
  ],
  variants: [
    {
      images: [
        {
          url: {
            type: String,
            required: true,
          },
        },
      ],
      stock: {
        type: Number,
        default: 0,
      },
      attributes: {
        type: Map,
        of: String,
      },
      price: {
        type: priceSchema,
      },
    },
  ],
}, {
  // Serialize variant attribute Maps as plain objects in API responses
  toJSON: { flattenMaps: true },
  toObject: { flattenMaps: true },
});

const productModel = mongoose.model("product", productSchema);

export default productModel;
