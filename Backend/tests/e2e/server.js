// The backend for the browser tests: the real app on a separate database with made-up products.
// Razorpay and ImageKit are replaced, so nothing leaves this computer.
import { registerHooks } from "node:module";
import mongoose from "mongoose";
import { getTestDatabase } from "../testDatabase.js";

const uri = getTestDatabase("plot_twist_e2e_test");
Object.assign(process.env, {
    MONGO_URI: uri, NODE_ENV: "test", RATE_LIMITS: "off", SMTP_HOST: "", BREVO_API_KEY: "", FRONTEND_URL: "http://localhost:4180",
    JWT_SECRET: "test-secret", GOOGLE_CLIENT_ID: "test", GOOGLE_CLIENT_SECRET: "test", IMAGEKIT_PRIVATE_KEY: "test",
    RAZORPAY_KEY_ID: "rzp_test_x", RAZORPAY_KEY_SECRET: "test-key-secret", RAZORPAY_WEBHOOK_SECRET: "test-webhook-secret"
});

registerHooks({
    resolve(specifier, context, next) {
        const service = specifier.match(/services?\/(payment|storage)\.service\.js$|^\.\/(payment|storage)\.service\.js$/);
        const isOwn = context.parentURL?.includes("/src/");
        return next(service && isOwn ? new URL(`./${service[ 1 ] || service[ 2 ]}.fake.js`, import.meta.url).href : specifier, context);
    }
});

await mongoose.connect(uri);
if (!mongoose.connection.db.databaseName.endsWith("_test")) throw new Error("Not a test database");
await mongoose.connection.dropDatabase();

const { seed } = await import("./seed.js");
await seed();
const { default: app } = await import("../../src/app.js");
app.listen(3200, () => console.log("Test backend ready"));
