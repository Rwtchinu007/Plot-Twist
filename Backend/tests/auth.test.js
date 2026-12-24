import { describe, expect, test } from "vitest";
import userModel from "../src/models/user.model.js";
import { findGoogleAccount } from "../src/services/googleAccount.service.js";
import { ADDRESS, PASSWORD, PNG, addToCart, createProduct, findMail, guest, signUp } from "./helpers.js";

const cookieOf = (response) => response.headers[ "set-cookie" ]?.find(cookie => cookie.startsWith("token=")) || "";

describe("sign in and out", () => {
    test("the cookie is protected and private data stays on the server", async () => {
        const buyer = await signUp();
        const response = await guest().post("/api/auth/login").send({ email: buyer.email, password: PASSWORD, remember: true }).expect(200);
        expect(cookieOf(response)).toMatch(/HttpOnly/);
        expect(cookieOf(response)).toMatch(/SameSite=Lax/);
        expect(cookieOf(response)).toMatch(/Max-Age=604800/);
        expect(JSON.stringify(response.body)).not.toMatch(/password"|tokenVersion|endedSessions/);
    });

    test("a copied token stops working after logout", async () => {
        const buyer = await signUp();
        const login = await guest().post("/api/auth/login").send({ email: buyer.email, password: PASSWORD });
        const token = cookieOf(login).split(";")[ 0 ];
        await guest().get("/api/auth/me").set("Cookie", token).expect(200);
        await guest().post("/api/auth/logout").set("Cookie", token).expect(200);
        await guest().get("/api/auth/me").set("Cookie", token).expect(401);
        await buyer.get("/api/auth/me").expect(200); // the other device is still signed in
    });

    test.each([ "token=nonsense", "token=eyJhbGciOiJub25lIn0.eyJpZCI6IjEifQ.", "token=" ])("rejects the invalid token %s", async (cookie) => {
        await guest().get("/api/auth/me").set("Cookie", cookie).expect(401);
    });

    test.each([
        [ "an object as password", { password: { a: 1 } } ],
        [ "a query as email", { email: { $gt: "" } } ],
        [ "a list as email", { email: [ "a@test.dev" ] } ],
    ])("answers %s with 400", async (_name, wrong) => {
        await guest().post("/api/auth/login").send({ email: "a@test.dev", password: PASSWORD, ...wrong }).expect(400);
    });

    test("one email can't be registered twice, also not at the same moment", async () => {
        const account = (contact) => ({ email: `same${Date.now()}@test.dev`, contact, password: PASSWORD, fullname: "Test Person", isSeller: false });
        const accounts = [ "9111111111", "9222222222", "9333333333" ].map(account).map(one => ({ ...one, email: "same@test.dev" }));
        const responses = await Promise.all(accounts.map(one => guest().post("/api/auth/register").send(one)));
        expect(responses.map(({ status }) => status).sort()).toEqual([ 200, 400, 400 ]);
    });

    test("Google sign-in needs the value that was stored in this browser", async () => {
        const start = await guest().get("/api/auth/google").expect(302);
        expect(start.headers.location).toMatch(/[?&]state=[a-f\d]{48}/);
        const forged = await guest().get("/api/auth/google/callback?code=x&state=forged").expect(302);
        expect(forged.headers.location).toBe("http://localhost:5173/login");
        expect(cookieOf(forged)).toBe("");
    });
});

describe("forgotten password", () => {
    const ask = (email) => guest().post("/api/auth/password/forgot").send({ email }).expect(200);
    const reset = (token, newPassword = "a-new-password") => guest().post("/api/auth/password/reset").send({ token, newPassword });

    test("the link works once and signs out every device", async () => {
        const buyer = await signUp();
        await ask(buyer.email);
        const { token } = await findMail(buyer.email, "Reset");

        await reset(token, "short").expect(400);
        const both = await Promise.all([ reset(token), reset(token) ]);
        expect(both.map(({ status }) => status).sort()).toEqual([ 200, 400 ]);

        await buyer.get("/api/auth/me").expect(401);
        await guest().post("/api/auth/login").send({ email: buyer.email, password: PASSWORD }).expect(400);
        await guest().post("/api/auth/login").send({ email: buyer.email, password: "a-new-password" }).expect(200);
    });

    test("an expired link is refused", async () => {
        const buyer = await signUp();
        await ask(buyer.email);
        const { token } = await findMail(buyer.email, "Reset");
        await userModel.updateOne({ email: buyer.email }, { "passwordReset.expiresAt": new Date(Date.now() - 1000) });
        await reset(token).expect(400);
    });

    test("the answer doesn't tell whether an account exists", async () => {
        const buyer = await signUp();
        expect((await ask(buyer.email)).body).toEqual((await ask("nobody@test.dev")).body);
    });
});

describe("confirming an email", () => {
    const verify = (token) => guest().post("/api/auth/email/verify").send({ token });
    const isVerified = async (agent) => (await agent.get("/api/auth/me").expect(200)).body.user.emailVerified;
    const resend = (agent) => agent.post("/api/account/email/verification");

    test("the link from the email works once, on any device", async () => {
        const buyer = await signUp({ verified: false });
        expect(await isVerified(buyer)).toBe(false);
        const { token, html } = await findMail(buyer.email, "Confirm");
        expect(html).toContain(token);

        await verify("f".repeat(64)).expect(400);
        await verify({ $ne: 1 }).expect(400);
        const both = await Promise.all([ verify(token), verify(token) ]);
        expect(both.map(({ status }) => status).sort()).toEqual([ 200, 400 ]);
        expect(await isVerified(buyer)).toBe(true);
        await resend(buyer).expect(400);
    });

    test("a new link can be asked for once a minute and replaces the old one", async () => {
        const buyer = await signUp({ verified: false });
        const old = await findMail(buyer.email, "Confirm");
        await resend(buyer).expect(429);
        await userModel.updateOne({ email: buyer.email }, { "verification.requestedAt": new Date(Date.now() - 61000) });
        const answers = await Promise.all([ resend(buyer), resend(buyer) ]);
        expect(answers.map(({ status }) => status).sort()).toEqual([ 200, 429 ]);
        await verify(old.token).expect(400);
        await verify((await findMail(buyer.email, "Confirm")).token).expect(200);
    });

    test("new accounts can't pay or sell before confirming, older accounts can", async () => {
        const [ seller, buyer, newSeller ] = await Promise.all([ signUp({ seller: true }), signUp({ verified: false }), signUp({ seller: true, verified: false }) ]);
        await addToCart(buyer, await createProduct(seller)).expect(200);
        await buyer.post("/api/account/addresses").send(ADDRESS).expect(200);
        const pay = () => buyer.post("/api/cart/payment/create/order").send({});
        await pay().expect(403);
        await newSeller.post("/api/products").field({ title: "T", description: "d", priceAmount: 5, priceCurrency: "INR" })
            .attach("images", PNG, { filename: "a.png", contentType: "image/png" }).expect(403);

        await userModel.updateOne({ email: buyer.email }, { $unset: { emailVerified: 1 } }); // like accounts from before
        await pay().expect(200);
    });

    test("a changed email has to be confirmed again, and the old address is told", async () => {
        const buyer = await signUp();
        const email = `new-${buyer.email}`;
        await buyer.patch("/api/account/profile").send({ fullname: "Test Person", email, currentPassword: PASSWORD }).expect(200);
        expect(await isVerified(buyer)).toBe(false);
        await findMail(buyer.email, "was changed");
        await verify((await findMail(email, "Confirm")).token).expect(200);
    });

    test("names can't put code into the emails", async () => {
        const email = `code${Date.now()}@test.dev`;
        await guest().post("/api/auth/register").send({ email, contact: String(Date.now()).slice(-10), password: PASSWORD, fullname: "<img src=x>", isSeller: false }).expect(200);
        const { html, attachments } = await findMail(email, "Confirm");
        expect(html).not.toContain("<img src=x>");
        expect(html).toContain("&#60;img src=x&#62;");
        expect(html).toContain(`cid:${attachments[ 0 ].cid}`);
    });
});

describe("signing in with Google", () => {
    const google = (email, id = `g-${email}`, verified = true) => ({ id, displayName: "Real Owner", emails: [ { value: email, verified } ] });

    test("a stranger who registered with the email first loses access", async () => {
        const stranger = await signUp({ verified: false });
        const owner = await findGoogleAccount(google(stranger.email));
        expect(owner.id).toBe(stranger.profile.id);
        expect(owner.emailVerified).toBe(true);
        await stranger.get("/api/auth/me").expect(401);
        await guest().post("/api/auth/login").send({ email: stranger.email, password: PASSWORD }).expect(400);
    });

    test("a confirmed account keeps its password and its sessions", async () => {
        const buyer = await signUp();
        const user = await findGoogleAccount(google(buyer.email));
        expect(user.googleId).toBe(`g-${buyer.email}`);
        await buyer.get("/api/auth/me").expect(200);
        await guest().post("/api/auth/login").send({ email: buyer.email, password: PASSWORD }).expect(200);
    });

    test("an email that Google has not checked is refused", async () => {
        const buyer = await signUp();
        expect(await findGoogleAccount(google(buyer.email, "g-other", false))).toBeNull();
        expect(await findGoogleAccount({ id: "g-none", displayName: "X" })).toBeNull();
    });
});
