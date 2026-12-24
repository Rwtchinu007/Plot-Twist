import { describe, expect, test } from "vitest";
import { PNG, addToCart, createProduct, getCart, getStock, guest, signUp } from "./helpers.js";

const png = { filename: "a.png", contentType: "image/png" };
const details = { title: "Tee", description: "A tee", priceAmount: 500, priceCurrency: "INR" };

describe("who may change products", () => {
    test("only the seller who owns it", async () => {
        const [ owner, rival, buyer ] = await Promise.all([ signUp({ seller: true }), signUp({ seller: true }), signUp() ]);
        const product = await createProduct(owner);
        const url = `/api/products/${product._id}`;
        const updates = [ { variantId: product.variants[ 0 ]._id, stock: 99 } ];
        const attempts = (agent) => Promise.all([
            agent.patch(url).field("title", "Stolen"),
            agent.delete(url),
            agent.patch(`${url}/variants`).send({ updates }),
            agent.patch(`${url}/variants/${product.variants[ 0 ]._id}`).field("stock", 99),
            agent.post(`${url}/variants`).field({ stock: 1, attributes: "{\"Size\":\"XL\"}" }),
            agent.post(`${url}/variants/bulk`).field("variants", "[{\"attributes\":{\"Size\":\"XL\"}}]"),
        ]);
        expect((await attempts(rival)).map(({ status }) => status)).toEqual(Array(6).fill(404));
        expect((await attempts(buyer)).map(({ status }) => status)).toEqual(Array(6).fill(403));
        expect((await attempts(guest())).map(({ status }) => status)).toEqual(Array(6).fill(401));
        await buyer.get("/api/products/seller").expect(403);
        expect(await getStock(product)).toBe(5);
    });
});

describe("new products", () => {
    test.each([
        [ "a negative price", { priceAmount: -5 } ], [ "a price of zero", { priceAmount: 0 } ], [ "an unknown currency", { priceCurrency: "XXX" } ],
        [ "an empty title", { title: "  " } ], [ "a very long title", { title: "x".repeat(121) } ],
    ])("refuses %s", async (_name, wrong) => {
        const seller = await signUp({ seller: true });
        await seller.post("/api/products").field({ ...details, ...wrong }).attach("images", PNG, png).expect(400);
    });

    test("refuses a file that only pretends to be a photo", async () => {
        const seller = await signUp({ seller: true });
        await seller.post("/api/products").field(details).attach("images", Buffer.from("<html>"), png).expect(400);
    });

    test("appears in the shop list right away and disappears after deleting", async () => {
        const [ seller, buyer ] = await Promise.all([ signUp({ seller: true }), signUp() ]);
        const find = async (id) => (await guest().get("/api/products")).body.products.find(({ _id }) => _id === id);
        const product = await createProduct(seller);
        expect((await find(product._id)).variants).toHaveLength(2);

        await seller.patch(`/api/products/${product._id}`).field("title", "Renamed").expect(200);
        expect((await find(product._id)).title).toBe("Renamed");

        await addToCart(buyer, product).expect(200);
        await seller.delete(`/api/products/${product._id}`).expect(200);
        expect(await find(product._id)).toBeUndefined();
        expect((await getCart(buyer)).items).toEqual([]);
        await guest().get(`/api/products/detail/${product._id}`).expect(404);
        await guest().get("/api/products/detail/not-an-id").expect(400);
    });
});

describe("variants", () => {
    test("the same combination is never created twice, also not at the same moment", async () => {
        const seller = await signUp({ seller: true });
        const product = await createProduct(seller);
        const add = (attributes) => seller.post(`/api/products/${product._id}/variants/bulk`).field("variants", JSON.stringify([ { attributes } ]));
        await add({ size: " m ", colour: "BLACK" }).expect(409);
        const responses = await Promise.all([ 1, 2, 3 ].map(() => add({ Color: "Red", Size: "M" })));
        expect(responses.filter(({ status }) => status === 201)).toHaveLength(1);
        const { body } = await guest().get(`/api/products/detail/${product._id}`);
        expect(body.product.variants).toHaveLength(3);
        expect(body.product.variants.slice(0, 2)).toEqual(product.variants);
    });

    test("one mistake stops the whole bulk update", async () => {
        const seller = await signUp({ seller: true });
        const product = await createProduct(seller);
        const [ first, second ] = product.variants.map(({ _id }) => _id);
        const update = (updates) => seller.patch(`/api/products/${product._id}/variants`).send({ updates });
        for (const stock of [ -1, 1.5, "", null, "abc", 1e9 ]) {
            await update([ { variantId: first, stock: 9 }, { variantId: second, stock } ]).expect(400);
        }
        expect(await getStock(product)).toBe(5);
        await update([ { variantId: first, stock: 9, price: 1500 } ]).expect(200);
        expect(await getStock(product)).toBe(9);
        expect(await getStock(product, 1)).toBe(5);
    });

    test("a new product price leaves sizes with their own price alone", async () => {
        const seller = await signUp({ seller: true });
        const product = await createProduct(seller, [ { size: "S", stock: 1 }, { size: "M", stock: 1, price: 1500 } ]);
        const { body } = await seller.patch(`/api/products/${product._id}`).field("priceAmount", 1200).expect(200);
        expect(body.product.variants.map(({ price }) => price.amount)).toEqual([ 1200, 1500 ]);
    });

    test("photos can't point to another website", async () => {
        const seller = await signUp({ seller: true });
        const product = await createProduct(seller);
        await seller.patch(`/api/products/${product._id}`).field("keepImages", "[\"https://evil.test/x.png\"]").expect(400);
    });
});
