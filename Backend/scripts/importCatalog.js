/**
 * Imports a starter clothing catalogue from the free DummyJSON API (https://dummyjson.com)
 * into MongoDB, so the storefront, product pages and cart have real products to work with.
 *
 *   npm run import:catalog   → add/refresh the products (safe to re-run)
 *   npm run remove:catalog   → delete every imported product
 *
 * Products are owned by a "Snitch Studio" seller account created on first run. Set
 * CATALOG_SELLER_EMAIL in .env to use a different (or your own) seller account instead.
 */
import crypto from "crypto";
import mongoose from "mongoose";
import { config } from "../src/config/config.js";
import productModel from "../src/models/product.model.js";
import userModel from "../src/models/user.model.js";

const SOURCE = "dummyjson";
const API = "https://dummyjson.com/products/category";
const USD_TO_INR = 85;

// DummyJSON category → storefront category and the sizes a shopper picks from
const CATEGORIES = {
  "mens-shirts": { category: "Shirts & Tees", sizes: ["S", "M", "L", "XL"] },
  tops: { category: "Tops", sizes: ["XS", "S", "M", "L"] },
  "womens-dresses": { category: "Dresses", sizes: ["XS", "S", "M", "L"] },
  "mens-shoes": { category: "Footwear", sizes: ["UK 7", "UK 8", "UK 9", "UK 10"] },
  "womens-shoes": { category: "Footwear", sizes: ["UK 4", "UK 5", "UK 6", "UK 7"] },
};
// DummyJSON files some frocks under "tops"
const categoryOf = (title, fallback) => (/dress|frock|gown/i.test(title) ? "Dresses" : fallback);

// Indian retail-style prices: ₹1,299 / ₹2,499 …
const toInr = (usd) => Math.max(499, Math.round((usd * USD_TO_INR) / 100) * 100 - 1);

// Deterministic per product so re-running the import doesn't reshuffle stock
const stockFor = (id, i) => {
  const n = (id * 7 + i * 13) % 17;
  return n === 0 ? 0 : n < 3 ? n : n + 3; // a few sold-out and low-stock sizes
};

const sellerAccount = async () => {
  const email = process.env.CATALOG_SELLER_EMAIL || "studio@snitch.local";
  // Set CATALOG_SELLER_PASSWORD to sign in as this account and manage the imported products
  const password = process.env.CATALOG_SELLER_PASSWORD;
  const existing = await userModel.findOne({ email });
  if (existing) {
    if (existing.role !== "seller") throw new Error(`${email} exists but is not a seller account`);
    if (password && existing.fullname === "Snitch Studio" && !(await existing.comparePassword(password))) {
      existing.password = password; // hashed by the model's pre-save hook
      await existing.save();
    }
    return existing;
  }
  return userModel.create({
    email,
    fullname: "Snitch Studio",
    role: "seller",
    password: password || crypto.randomBytes(24).toString("hex"),
  });
};

const fetchCategory = async (category) => {
  const res = await fetch(`${API}/${category}?limit=0&select=id,title,description,price,discountPercentage,images,brand`);
  if (!res.ok) throw new Error(`DummyJSON ${category}: HTTP ${res.status}`);
  return (await res.json()).products || [];
};

const toProduct = (item, { category, sizes }, sellerId) => {
  const price = toInr(item.price);
  const mrp = item.discountPercentage > 1 ? Math.round(price / (1 - item.discountPercentage / 100) / 100) * 100 - 1 : undefined;
  return {
    title: item.title,
    description: item.description,
    seller: sellerId,
    price: { amount: price, currency: "INR" },
    mrp: mrp > price ? mrp : undefined,
    images: (item.images || []).slice(0, 4).map((url) => ({ url: encodeURI(url) })),
    variants: sizes.map((size, i) => ({ attributes: { Size: size }, stock: stockFor(item.id, i), images: [] })),
    category: categoryOf(item.title, category),
    source: SOURCE,
  };
};

const run = async () => {
  await mongoose.connect(config.MONGO_URI);

  if (process.argv.includes("--remove")) {
    const { deletedCount } = await productModel.deleteMany({ source: SOURCE });
    console.log(`Removed ${deletedCount} imported products.`);
    return;
  }

  const seller = await sellerAccount();
  let created = 0;
  let updated = 0;

  for (const [category, meta] of Object.entries(CATEGORIES)) {
    const items = await fetchCategory(category);
    for (const item of items) {
      const doc = toProduct(item, meta, seller._id);
      const existing = await productModel.findOne({ source: SOURCE, title: doc.title });
      if (existing) {
        // Refresh details but keep the variants (and their _ids) that carts may point at
        existing.set({ description: doc.description, price: doc.price, mrp: doc.mrp, images: doc.images, category: doc.category });
        await existing.save();
        updated += 1;
      } else {
        await productModel.create(doc);
        created += 1;
      }
    }
    console.log(`✓ ${category}: ${items.length} products`);
  }

  console.log(`Done — ${created} added, ${updated} refreshed. Seller: ${seller.email}`);
};

run()
  .catch((err) => {
    console.error("Import failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
