import { afterAll, beforeAll, vi } from "vitest";
import mongoose from "mongoose";
import { getTestDatabase } from "./testDatabase.js";

process.env.MONGO_URI = getTestDatabase();
process.env.NODE_ENV = "test";
process.env.RATE_LIMITS = "off"; // security.test.js turns them on
Object.assign(process.env, { BREVO_API_KEY: "", SMTP_HOST: "smtp.test", SMTP_USER: "shop@smtp.test", SMTP_PASS: "test" });
process.env.FRONTEND_URL = "http://localhost:5173";
// Made-up keys: nothing in the tests talks to Google, ImageKit or Razorpay
Object.assign(process.env, {
    JWT_SECRET: "test-secret", GOOGLE_CLIENT_ID: "test", GOOGLE_CLIENT_SECRET: "test", IMAGEKIT_PRIVATE_KEY: "test",
    RAZORPAY_KEY_ID: "rzp_test_x", RAZORPAY_KEY_SECRET: "test-key-secret", RAZORPAY_WEBHOOK_SECRET: "test-webhook-secret"
});

let count = 0;
vi.mock("../src/services/storage.service.js", () => ({
    uploadFile: vi.fn(async ({ fileName }) => ({ url: `https://photos.test/${++count}-${fileName}` }))
}));
// Sent emails are collected instead; see findMail in helpers.js
vi.mock("nodemailer", () => ({
    default: { createTransport: () => ({ sendMail: async (mail) => { globalThis.sentMails.push(mail); }, verify: async () => true }) }
}));
globalThis.sentMails = [];
// Signatures are still checked with the real code
vi.mock("../src/services/payment.service.js", async (original) => ({
    ...await original(),
    createOrder: vi.fn(async ({ amount, currency }) => ({ id: `order_${crypto.randomUUID()}`, amount: Math.round(amount * 100), currency })),
    findCapturedPayment: vi.fn(async () => undefined)
}));

beforeAll(async () => { await mongoose.connect(process.env.MONGO_URI); });
afterAll(async () => { await mongoose.disconnect(); });
