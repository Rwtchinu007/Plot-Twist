// Adds the products in a seed file. Run from the Backend folder: node seed/insertProducts.js streetwear.json
// Safe to run again: products whose SKUs already exist are skipped.
import fs from "fs";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import productModel from "../src/models/product.model.js";
import userModel from "../src/models/user.model.js";
import { uploadFile } from "../src/services/storage.service.js";

const file = name => new URL(name, import.meta.url);
const products = JSON.parse(fs.readFileSync(file(process.argv[ 2 ])));

// Remembers finished uploads, so a rerun after a failure doesn't upload them twice
const uploadsFile = file("uploads.json");
const uploads = fs.existsSync(uploadsFile) ? JSON.parse(fs.readFileSync(uploadsFile)) : {};

async function copyPhoto(url) {
    const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}width=1200`, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Photo download failed (${response.status}): ${url}`);

    const result = await uploadFile({
        buffer: Buffer.from(await response.arrayBuffer()),
        fileName: new URL(url).pathname.split("/").pop(),
        folder: "snitch/catalog"
    });
    uploads[ url ] = result.url;
}

async function copyWithRetry(url, attempt = 1) {
    try {
        await copyPhoto(url);
    } catch (error) {
        if (attempt === 3) throw error;
        await new Promise(resolve => setTimeout(resolve, attempt * 1500));
        await copyWithRetry(url, attempt + 1);
    }
}

try {
    await connectDB();

    const newProducts = [];
    for (const { sellerName, sources, ...product } of products) {
        const skus = product.variants.map(variant => variant.sku);
        if (await productModel.exists({ "variants.sku": { $in: skus } })) {
            console.log(`Skipped, already added: ${product.title}`);
            continue;
        }
        if (!await userModel.exists({ _id: product.seller, role: "seller" })) {
            throw new Error(`${sellerName} is not a seller account`);
        }
        newProducts.push(product);
    }

    const urls = newProducts.flatMap(product => product.variants.flatMap(variant => variant.images.map(image => image.url)));
    const queue = [ ...new Set(urls) ].filter(url => !uploads[ url ]);

    // Ten photos at a time; a failed photo is tried up to three times
    try {
        await Promise.all(Array.from({ length: 10 }, async () => {
            while (queue.length) await copyWithRetry(queue.shift());
        }));
    } finally {
        // Only saved when something was uploaded, because nodemon restarts the backend on every change
        if (urls.some(url => uploads[ url ])) fs.writeFileSync(uploadsFile, JSON.stringify(uploads, null, 2));
    }

    const useCopies = images => images.map(image => ({ url: uploads[ image.url ] }));
    for (const product of newProducts) {
        product.images = useCopies(product.images);
        for (const variant of product.variants) variant.images = useCopies(variant.images);
        const saved = await productModel.create(product);
        console.log(`Added: ${saved.title} (${saved._id})`);
    }
} finally {
    await mongoose.disconnect();
}
