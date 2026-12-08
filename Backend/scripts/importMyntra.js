/**
 * Imports a curated slice of the Kaggle "Fashion Product Images Dataset" (real Myntra
 * catalogue data, https://www.kaggle.com/datasets/paramaggarwal/fashion-product-images-dataset)
 * into MongoDB as Snitch products.
 *
 * Uses only the small files — no 25 GB image archive; photos load from Myntra's CDN:
 *   data/myntra/styles.csv, data/myntra/images.csv   (download from the dataset's "fashion-dataset" folder)
 *   data/myntra/styles/<id>.json                      (fetched per style on demand and cached here)
 *
 * Each product gets every photo angle Myntra has (front, back, sides…), its real brand, MRP,
 * sale price, size run and description. Styles Myntra links as colours of the same design become
 * one product with Color × Size variants, each colour with its own photos. Only stock is generated.
 *
 *   npm run import:myntra   → replace the imported Myntra products with a fresh import
 *   npm run remove:myntra   → delete every product this script imported
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { config } from "../src/config/config.js";
import productModel from "../src/models/product.model.js";
import userModel from "../src/models/user.model.js";

const SOURCE = "myntra-kaggle";
const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/myntra");
const JSON_DIR = path.join(DATA_DIR, "styles");
const KAGGLE_FILE = "https://www.kaggle.com/api/v1/datasets/download/paramaggarwal/fashion-product-images-dataset/fashion-dataset%2Fstyles%2F";
const IMAGE_WIDTH = 720; // Myntra's CDN resizes on the fly; originals are ~450 KB
const IMAGE_ORDER = ["front", "default", "back", "left", "right", "top", "search"];
const MAX_IMAGES = 6;
const MAX_COLOURS = 4;

// gender + articleType → products to import and storefront category
const PLAN = [
  ["Men", "Tshirts", 18, "T-Shirts"],
  ["Men", "Shirts", 14, "Shirts"],
  ["Men", "Jeans", 8, "Jeans & Trousers"],
  ["Men", "Trousers", 6, "Jeans & Trousers"],
  ["Men", "Shorts", 4, "Jeans & Trousers"],
  ["Men", "Track Pants", 4, "Jeans & Trousers"],
  ["Men", "Sweatshirts", 6, "Jackets & Sweatshirts"],
  ["Men", "Jackets", 6, "Jackets & Sweatshirts"],
  ["Men", "Casual Shoes", 8, "Footwear"],
  ["Men", "Sports Shoes", 6, "Footwear"],
  ["Women", "Tops", 10, "Tops"],
  ["Women", "Dresses", 10, "Dresses"],
  ["Women", "Tshirts", 6, "T-Shirts"],
  ["Women", "Shirts", 4, "Shirts"],
  ["Women", "Kurtas", 8, "Ethnic Wear"],
  ["Women", "Jeans", 5, "Jeans & Trousers"],
  ["Women", "Skirts", 4, "Jeans & Trousers"],
  ["Women", "Heels", 6, "Footwear"],
  ["Women", "Casual Shoes", 4, "Footwear"],
];
const CANDIDATES_PER_SLOT = 3; // style JSONs inspected per product wanted

/* ─── Helpers ──────────────────────────────────────────────────────── */
const seeded = (id, salt) => crypto.createHash("md5").update(`${id}:${salt}`).digest().readUInt32BE(0) / 0xffffffff;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Runs fn over items with limited concurrency, preserving order
const mapLimit = async (items, limit, fn) => {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }));
  return out;
};

// styles.csv has no quoting and a few names contain commas, so everything after the 9th comma is the name
const readStyles = () =>
  fs.readFileSync(path.join(DATA_DIR, "styles.csv"), "utf8").split(/\r?\n/).slice(1).filter(Boolean).map((line) => {
    const p = line.split(",");
    const [id, gender, , , articleType, baseColour, season, year, usage] = p;
    return { id, gender, articleType, baseColour, season, year: Number(year) || 0, usage, name: p.slice(9).join(",").trim() };
  });

// Style JSON from the dataset, cached on disk so re-runs don't hit Kaggle again
const styleJson = async (id) => {
  const file = path.join(JSON_DIR, `${id}.json`);
  if (fs.existsSync(file)) {
    try { return JSON.parse(fs.readFileSync(file, "utf8")).data; } catch { /* refetch */ }
  }
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const res = await fetch(`${KAGGLE_FILE}${id}.json`);
      if (res.status === 429) { await sleep(2000 * (attempt + 1)); continue; }
      if (!res.ok) return null;
      const text = await res.text();
      const data = JSON.parse(text).data;
      fs.writeFileSync(file, text);
      return data;
    } catch {
      await sleep(1000);
    }
  }
  return null;
};

// http://assets.myntassets.com/v1/images/… → https://assets.myntassets.com/w_720,q_80/v1/images/…
const cdnUrl = (link) =>
  typeof link === "string" && /assets\.myntassets\.com\/v1\//.test(link)
    ? link.replace(/^http:/, "https:").replace("assets.myntassets.com/v1/", `assets.myntassets.com/w_${IMAGE_WIDTH},q_80/v1/`)
    : null;

const imageWorks = async (url) => {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok && (res.headers.get("content-type") || "").startsWith("image/");
  } catch {
    return false;
  }
};

// Every distinct, loadable photo angle for a style, front first
const imagesOf = async (data) => {
  const all = data?.styleImages || {};
  const urls = [...new Set(IMAGE_ORDER.map((k) => cdnUrl(all[k]?.imageURL)).filter(Boolean))].slice(0, MAX_IMAGES);
  const ok = await Promise.all(urls.map(imageWorks));
  return urls.filter((_, i) => ok[i]).map((url) => ({ url }));
};

const sizesOf = (data) => {
  const sizes = (data?.styleOptions || [])
    .filter((o) => o.name === "Size" && o.value)
    .map((o) => String(o.value).trim().replace(/^UK\s*(\d)/i, "UK $1"));
  return [...new Set(sizes)].filter((s) => s.toLowerCase() !== "onesize").slice(0, 6);
};

const plainText = (html = "") =>
  html
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"')
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

const describe = (data, style) => {
  const lines = plainText(data?.productDescriptors?.description?.value);
  // Myntra writes "Composition / … / Fitting / Slim / Wash care / …"; keep the prose, drop headings
  const prose = lines.filter((l) => l.length > 25).join(" ");
  const text = prose || `${style.baseColour} ${style.articleType.toLowerCase()} from ${data?.brandName || "Snitch"}.`;
  return text.length > 480 ? `${text.slice(0, 477).replace(/\s+\S*$/, "")}…` : text;
};

const prices = (data) => {
  const mrp = Number(data?.price) || 0;
  const sale = Number(data?.discountedPrice) || mrp;
  return { amount: sale || mrp, mrp: mrp > sale ? mrp : undefined };
};

// Other colours of the same design, as Myntra links them
const siblingIds = (data) => Object.keys(data?.colours?.colors || {}).filter((id) => id !== String(data?.id));

const stockFor = (id, size) => {
  const r = seeded(id, size);
  return r < 0.1 ? 0 : r < 0.25 ? 1 + Math.floor(r * 10) : 6 + Math.floor(r * 20);
};

const sellerAccount = async () => {
  const email = process.env.CATALOG_SELLER_EMAIL || "studio@snitch.local";
  const existing = await userModel.findOne({ email });
  if (existing) {
    if (existing.role !== "seller") throw new Error(`${email} exists but is not a seller account`);
    return existing;
  }
  return userModel.create({
    email,
    fullname: "Snitch Studio",
    role: "seller",
    password: process.env.CATALOG_SELLER_PASSWORD || crypto.randomBytes(24).toString("hex"),
  });
};

/* ─── Build one product (with colour variants) from a style ────────── */
const buildProduct = async (style, data, byId, used, category, sellerId) => {
  const ownImages = await imagesOf(data);
  const ownSizes = sizesOf(data);
  if (ownImages.length < 2 || !ownSizes.length) return null;

  // Colour siblings that are the same article type and have photos
  const colours = [{ style, data, images: ownImages, sizes: ownSizes }];
  for (const sid of siblingIds(data)) {
    if (colours.length >= MAX_COLOURS || used.has(sid)) continue;
    const sStyle = byId.get(sid);
    if (!sStyle || sStyle.articleType !== style.articleType || sStyle.baseColour === style.baseColour) continue;
    const sData = await styleJson(sid);
    const sImages = sData ? await imagesOf(sData) : [];
    const sSizes = sizesOf(sData);
    if (sImages.length && sSizes.length) colours.push({ style: sStyle, data: sData, images: sImages, sizes: sSizes });
  }

  const base = prices(data);
  const variants = colours.flatMap((c) => {
    const p = prices(c.data);
    return c.sizes.map((size) => ({
      attributes: { Color: c.style.baseColour, Size: size },
      stock: stockFor(c.style.id, size),
      images: c.images,
      // Only store a variant price when it differs from the product's
      ...(p.amount !== base.amount ? { price: { amount: p.amount, currency: "INR" } } : {}),
    }));
  });

  colours.forEach((c) => used.add(c.style.id));
  // Drop the colour from the title when the product carries several colours
  const title = colours.length > 1
    ? style.name.replace(new RegExp(`\\b${style.baseColour}\\b\\s*`, "i"), "").replace(/\s{2,}/g, " ").trim()
    : style.name;

  return {
    title,
    description: describe(data, style),
    seller: sellerId,
    brand: data?.brandName || undefined,
    price: { amount: base.amount, currency: "INR" },
    mrp: base.mrp,
    images: ownImages,
    category,
    gender: style.gender,
    variants,
    source: SOURCE,
    sourceId: style.id,
  };
};

/* ─── Run ──────────────────────────────────────────────────────────── */
const run = async () => {
  await mongoose.connect(config.MONGO_URI);

  const { deletedCount } = await productModel.deleteMany({ source: SOURCE });
  if (process.argv.includes("--remove")) {
    console.log(`Removed ${deletedCount} Myntra products.`);
    return;
  }
  if (deletedCount) console.log(`Replacing ${deletedCount} previously imported Myntra products…`);
  if (!fs.existsSync(path.join(DATA_DIR, "styles.csv"))) {
    throw new Error(`Missing ${path.join(DATA_DIR, "styles.csv")} — see the comment at the top of this script`);
  }
  fs.mkdirSync(JSON_DIR, { recursive: true });

  const styles = readStyles();
  const byId = new Map(styles.map((s) => [s.id, s]));
  const seller = await sellerAccount();
  const used = new Set();
  let created = 0;
  let colourful = 0;

  for (const [gender, articleType, quota, category] of PLAN) {
    // Newest photography first; skip names that are just codes
    const candidates = styles
      .filter((s) => s.gender === gender && s.articleType === articleType && s.name.length > 12 && s.year >= 2012 && !used.has(s.id))
      .sort((a, b) => b.year - a.year || Number(b.id) - Number(a.id))
      .slice(0, quota * CANDIDATES_PER_SLOT);

    const datas = await mapLimit(candidates, 6, (s) => styleJson(s.id));
    // Prefer designs that come in several colours, then those with more photo angles
    const ranked = candidates
      .map((s, i) => ({ s, data: datas[i] }))
      .filter((c) => c.data)
      .sort((a, b) =>
        Math.min(siblingIds(b.data).length, 1) - Math.min(siblingIds(a.data).length, 1) ||
        Object.keys(b.data.styleImages || {}).length - Object.keys(a.data.styleImages || {}).length);

    let taken = 0;
    for (const { s, data } of ranked) {
      if (taken >= quota) break;
      if (used.has(s.id)) continue; // already added as another product's colour
      const doc = await buildProduct(s, data, byId, used, category, seller._id);
      if (!doc) continue;
      await productModel.create(doc);
      taken += 1;
      created += 1;
      if (new Set(doc.variants.map((v) => v.attributes.Color)).size > 1) colourful += 1;
    }
    console.log(`✓ ${gender} ${articleType}: ${taken}`);
  }

  console.log(`Done — ${created} products (${colourful} with several colours). Seller: ${seller.email}`);
};

run()
  .catch((err) => {
    console.error("Import failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
