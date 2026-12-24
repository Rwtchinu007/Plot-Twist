import { afterEach, describe, expect, test } from "vitest";
import { config } from "../src/config/config.js";
import { guest } from "./helpers.js";

test.each([
    [ "get", "/api/account/orders" ], [ "get", "/api/account/addresses" ], [ "get", "/api/account/wishlist" ], [ "patch", "/api/account/profile" ],
    [ "put", "/api/account/password" ], [ "put", "/api/account/avatar" ], [ "post", "/api/account/sessions/end-others" ], [ "get", "/api/cart" ],
    [ "post", "/api/cart/payment/create/order" ], [ "post", "/api/cart/payment/verify/order" ], [ "get", "/api/products/seller" ], [ "post", "/api/products" ],
])("%s %s needs a sign-in", async (method, url) => {
    await guest()[ method ](url).expect(401);
});

test("errors are JSON without internal details", async () => {
    const unknown = await guest().get("/api/nope").expect(404);
    const broken = await guest().post("/api/auth/login").set("content-type", "application/json").send("{bad").expect(400);
    for (const { body } of [ unknown, broken ]) expect(Object.keys(body).sort()).toEqual([ "message", "success" ]);
});

test("sends protective headers", async () => {
    const { headers } = await guest().get("/api/products").expect(200);
    expect(headers[ "x-content-type-options" ]).toBe("nosniff");
    expect(headers[ "x-powered-by" ]).toBeUndefined();
    const other = await guest().get("/api/products").set("Origin", "https://evil.test");
    expect(other.headers[ "access-control-allow-origin" ]).not.toBe("https://evil.test");
});

describe("limits", () => {
    afterEach(() => { config.RATE_LIMITS = false; });

    test("password guessing is stopped after ten tries", async () => {
        config.RATE_LIMITS = true;
        const statuses = [];
        for (let i = 0; i < 12; i++) {
            statuses.push((await guest().post("/api/auth/login").send({ email: "nobody@test.dev", password: `guess-${i}` })).status);
        }
        expect(statuses).toEqual([ ...Array(10).fill(400), 429, 429 ]);
    });
});
