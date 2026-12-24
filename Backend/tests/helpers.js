import crypto from "crypto";
import request from "supertest";
import { vi } from "vitest";
import userModel from "../src/models/user.model.js";
import app from "../src/app.js";

export const PNG = Buffer.from([ 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a ]);
export const PASSWORD = "password1";
export const ADDRESS = { label: "Home", fullname: "Test Buyer", phone: "9876543210", line1: "1 Test Street", city: "Pune", state: "Maharashtra", pincode: "411001" };

export const guest = () => request.agent(app);

const digits = () => String(crypto.randomInt(1e9, 9.9e9));

// A signed-in browser. "email" and "profile" are added for the tests
export async function signUp({ seller = false, verified = true } = {}) {
    const agent = guest();
    const email = `user${digits()}@test.dev`;
    const { body } = await agent.post("/api/auth/register")
        .send({ email, contact: digits(), password: PASSWORD, fullname: "Test Person", isSeller: seller }).expect(200);
    if (verified) await userModel.updateOne({ email }, { emailVerified: true });
    return Object.assign(agent, { email, profile: body.user });
}

// Waits for an email, because they are sent after the answer. Returns the newest one with this subject
export const findMail = (to, subject) => vi.waitFor(() => {
    const mail = globalThis.sentMails.findLast(mail => mail.to === to && mail.subject.includes(subject));
    if (!mail) throw new Error(`No email "${subject}" for ${to}`);
    return { ...mail, token: mail.text.match(/#([a-f\d]{64})/)?.[ 1 ] };
}, 5000);

// A product with one variant per entry: { size, stock, price }
export async function createProduct(seller, sizes = [ { size: "S", stock: 5 }, { size: "M", stock: 5 } ], price = 1000) {
    const { body } = await seller.post("/api/products")
        .field({ title: "Test Tee", description: "A tee", priceAmount: price, priceCurrency: "INR" })
        .attach("images", PNG, { filename: "a.png", contentType: "image/png" }).expect(201);
    const variants = sizes.map(({ size, stock, price }) => ({ attributes: { Color: "Black", Size: size }, stock, price }));
    const added = await seller.post(`/api/products/${body.product._id}/variants/bulk`).field("variants", JSON.stringify(variants)).expect(201);
    return added.body.product;
}

export const addToCart = (buyer, product, index = 0, quantity = 1) =>
    buyer.post(`/api/cart/add/${product._id}/${product.variants[ index ]._id}`).send({ quantity });

export const getStock = async (product, index = 0) =>
    (await guest().get(`/api/products/detail/${product._id}`)).body.product.variants[ index ].stock;

export const getCart = async (buyer) => (await buyer.get("/api/cart")).body.cart;
export const getOrders = async (buyer) => (await buyer.get("/api/account/orders")).body.orders;

export async function startOrder(buyer) {
    const { body } = await buyer.post("/api/cart/payment/create/order").send({}).expect(200);
    return body.order;
}

// What the Razorpay window sends back after a successful payment
export const confirm = (buyer, orderId, paymentId = "pay_1") => buyer.post("/api/cart/payment/verify/order").send({
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: crypto.createHmac("sha256", "test-key-secret").update(`${orderId}|${paymentId}`).digest("hex")
});

export function sendWebhook(event, orderId, { secret = "test-webhook-secret" } = {}) {
    const body = JSON.stringify({ event, payload: { payment: { entity: { id: "pay_hook", order_id: orderId } } } });
    return guest().post("/api/payments/webhook").set("content-type", "application/json")
        .set("x-razorpay-signature", crypto.createHmac("sha256", secret).update(body).digest("hex")).send(body);
}
