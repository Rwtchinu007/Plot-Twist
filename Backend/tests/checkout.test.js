import { beforeEach, describe, expect, test } from "vitest";
import { createOrder, findCapturedPayment } from "../src/services/payment.service.js";
import paymentModel from "../src/models/payment.model.js";
import cartModel from "../src/models/cart.model.js";
import { ADDRESS, addToCart, confirm, createProduct, getCart, getOrders, getStock, guest, sendWebhook, signUp, startOrder } from "./helpers.js";

let seller, buyer, product;
beforeEach(async () => {
    [ seller, buyer ] = await Promise.all([ signUp({ seller: true }), signUp() ]);
    product = await createProduct(seller);
    await buyer.post("/api/account/addresses").send(ADDRESS).expect(200);
});

const url = (index = 0) => `${product._id}/${product.variants[ index ]._id}`;
const getQuantities = async () => (await getCart(buyer)).items.map(({ quantity }) => quantity);

describe("cart", () => {
    test("quantities stay between one and the stock, also with fast clicks", async () => {
        await addToCart(buyer, product, 0, 3).expect(200);
        const more = await Promise.all([ 1, 2, 3, 4 ].map(() => buyer.patch(`/api/cart/quantity/increment/${url()}`)));
        expect(more.filter(({ status }) => status === 200)).toHaveLength(2);
        expect(await getQuantities()).toEqual([ 5 ]);
        await addToCart(buyer, product).expect(400);
        for (let i = 0; i < 6; i++) await buyer.patch(`/api/cart/quantity/decrement/${url()}`).expect(200);
        expect(await getQuantities()).toEqual([ 1 ]);
        await buyer.delete(`/api/cart/items/${url()}`).expect(200);
        expect(await getQuantities()).toEqual([]);
    });

    test("adding the same size twice at once gives one line", async () => {
        await Promise.all([ addToCart(buyer, product), addToCart(buyer, product) ]);
        expect(await getQuantities()).toEqual([ 2 ]);
    });

    test("extra carts from older versions don't split the items", async () => {
        await cartModel.create([ { user: buyer.profile.id }, { user: buyer.profile.id }, { user: buyer.profile.id } ]);
        await addToCart(buyer, product).expect(200);
        await addToCart(buyer, product).expect(200);
        await addToCart(buyer, product, 1).expect(200);
        expect(await getQuantities()).toEqual([ 2, 1 ]);
        const { id } = await startOrder(buyer);
        await confirm(buyer, id).expect(200);
        expect(await getQuantities()).toEqual([]);
    });

    test.each([ 0, -1, 1.5, "abc" ])("refuses the quantity %s", async (quantity) => {
        await addToCart(buyer, product, 0, quantity).expect(400);
    });
});

describe("starting a payment", () => {
    test("the price comes from the shop, whatever the browser sends", async () => {
        await addToCart(buyer, product, 0, 2);
        const { body } = await buyer.post("/api/cart/payment/create/order").send({ amount: 1, totalPrice: 1, price: 1, shipping: 0 }).expect(200);
        expect(body.order.amount).toBe((2000 + 99) * 100);
    });

    test("shipping is free from 5000", async () => {
        await addToCart(buyer, product, 0, 5);
        expect((await getCart(buyer)).shipping).toBe(0);
        expect((await startOrder(buyer)).amount).toBe(500000);
    });

    test("needs a cart, an address of this account and enough stock", async () => {
        const start = (body = {}) => buyer.post("/api/cart/payment/create/order").send(body);
        await start().expect(400);
        await addToCart(buyer, product, 0, 3);
        const { body } = await seller.post("/api/account/addresses").send(ADDRESS);
        await start({ addressId: body.addresses[ 0 ]._id }).expect(400);
        await seller.patch(`/api/products/${product._id}/variants`).send({ updates: [ { variantId: product.variants[ 0 ]._id, stock: 2 } ] });
        await start().expect(409);
        await guest().post("/api/cart/payment/create/order").expect(401);
    });

    test("nothing is saved when Razorpay is down", async () => {
        await addToCart(buyer, product);
        createOrder.mockRejectedValueOnce({ statusCode: 502 });
        await buyer.post("/api/cart/payment/create/order").send({}).expect(500);
        expect(await getOrders(buyer)).toEqual([]);
        expect(await getQuantities()).toEqual([ 1 ]);
    });
});

describe("after paying", () => {
    test("stock goes down once and the cart keeps only what was added later", async () => {
        await addToCart(buyer, product, 0, 2);
        const { id } = await startOrder(buyer);
        expect(await getStock(product)).toBe(5); // nothing is taken before the payment
        await addToCart(buyer, product, 1);

        // The browser and Razorpay report the same payment several times
        const responses = await Promise.all([ confirm(buyer, id), confirm(buyer, id), sendWebhook("payment.captured", id), sendWebhook("payment.captured", id) ]);
        expect(responses.map(({ status }) => status)).toEqual([ 200, 200, 200, 200 ]);

        expect(await getStock(product)).toBe(3);
        expect(await getStock(product, 1)).toBe(5);
        expect((await getCart(buyer)).items.map(({ variant }) => variant)).toEqual([ product.variants[ 1 ]._id ]);
        const [ order ] = await getOrders(buyer);
        expect(order).toMatchObject({ paymentStatus: "paid", deliveryStatus: "processing", shipping: 99, price: { amount: 2099 }, address: { city: "Pune" } });
        expect(await getOrders(seller)).toEqual([]);
    });

    test("a wrong signature or another account changes nothing", async () => {
        await addToCart(buyer, product);
        const { id } = await startOrder(buyer);
        await buyer.post("/api/cart/payment/verify/order").send({ razorpay_order_id: id, razorpay_payment_id: "pay_1", razorpay_signature: "f".repeat(64) }).expect(400);
        await confirm(seller, id).expect(400);
        await buyer.post("/api/cart/payment/verify/order").send({ razorpay_order_id: { $ne: 1 }, razorpay_payment_id: "x", razorpay_signature: "y" }).expect(400);
        expect(await getStock(product)).toBe(5);
        expect((await getOrders(buyer))[ 0 ].paymentStatus).toBe("failed");
        await confirm(buyer, id).expect(200); // a real payment for the same order still counts
        expect(await getStock(product)).toBe(4);
    });

    test("the webhook only believes Razorpay", async () => {
        await addToCart(buyer, product);
        const { id } = await startOrder(buyer);
        await sendWebhook("payment.captured", id, { secret: "guess" }).expect(400);
        await guest().post("/api/payments/webhook").send({ event: "payment.captured" }).expect(400);
        await sendWebhook("payment.failed", id).expect(200);
        await sendWebhook("payment.captured", "order_unknown").expect(200);
        expect(await getStock(product)).toBe(5);
    });

    test("a payment is found again when the browser was closed", async () => {
        await addToCart(buyer, product, 0, 2);
        await startOrder(buyer);
        findCapturedPayment.mockResolvedValueOnce({ id: "pay_later", status: "captured" });
        expect((await getOrders(buyer))[ 0 ].paymentStatus).toBe("paid");
        expect(await getStock(product)).toBe(3);
        expect(await getQuantities()).toEqual([]);
    });

    test("a cancelled payment leaves the cart and stock alone", async () => {
        await addToCart(buyer, product);
        await startOrder(buyer);
        findCapturedPayment.mockRejectedValueOnce(new Error("Razorpay is down"));
        expect((await getOrders(buyer))[ 0 ].paymentStatus).toBe("pending");
        expect(await getQuantities()).toEqual([ 1 ]);
        expect(await getStock(product)).toBe(5);
    });

    test("two people paying for the last one: stock never goes below zero and the second order is marked", async () => {
        const last = await createProduct(seller, [ { size: "S", stock: 1 } ]);
        const other = await signUp();
        await other.post("/api/account/addresses").send(ADDRESS);
        await Promise.all([ addToCart(buyer, last), addToCart(other, last) ]);
        const [ first, second ] = await Promise.all([ startOrder(buyer), startOrder(other) ]);
        await Promise.all([ confirm(buyer, first.id), confirm(other, second.id) ]);
        expect(await getStock(last)).toBe(0);
        const orders = await paymentModel.find({ "razorpay.orderId": { $in: [ first.id, second.id ] } });
        expect(orders.map(({ status }) => status)).toEqual([ "paid", "paid" ]);
        expect(orders.filter(({ isOversold }) => isOversold)).toHaveLength(1);
    });
});
