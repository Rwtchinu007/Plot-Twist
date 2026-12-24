export { isPaymentGenuine, isWebhookGenuine } from "../../src/services/payment.service.js";

export const createOrder = async ({ amount, currency }) => ({ id: `order_${crypto.randomUUID()}`, amount: Math.round(amount * 100), currency });
export const findCapturedPayment = async () => undefined;
