import { describe, expect, test } from "vitest";
import { ADDRESS, PASSWORD, PNG, guest, signUp } from "./helpers.js";

describe("profile", () => {
    test("details can change, the role can't", async () => {
        const buyer = await signUp();
        const { email, contact } = buyer.profile;
        const { body } = await buyer.patch("/api/account/profile").send({ fullname: "New Name", email, contact, role: "seller" }).expect(200);
        expect(body.user).toMatchObject({ fullname: "New Name", role: "buyer" });
    });

    test("a new email needs the password and must be free", async () => {
        const [ buyer, other ] = await Promise.all([ signUp(), signUp() ]);
        const change = (details) => buyer.patch("/api/account/profile").send({ fullname: "Test Person", ...details });
        await change({ email: `x${buyer.email}` }).expect(400);
        await change({ email: `x${buyer.email}`, currentPassword: "wrong" }).expect(400);
        await change({ email: other.email, currentPassword: PASSWORD }).expect(409);
        await change({ email: `x${buyer.email}`, currentPassword: PASSWORD }).expect(200);
    });

    test("only real photos are accepted", async () => {
        const buyer = await signUp();
        const send = (file, contentType) => buyer.put("/api/account/avatar").attach("avatar", file, { filename: "a.png", contentType });
        await send(PNG, "image/png").expect(200);
        await send(Buffer.from("<svg onload=alert(1)>"), "image/svg+xml").expect(400);
        await send(Buffer.from("<script>alert(1)</script>"), "image/png").expect(400);
        await send(Buffer.concat([ PNG, Buffer.alloc(6e6) ]), "image/png").expect(400);
    });

    test("a new password signs out the other devices", async () => {
        const buyer = await signUp();
        const phone = guest();
        await phone.post("/api/auth/login").send({ email: buyer.email, password: PASSWORD }).expect(200);
        await buyer.put("/api/account/password").send({ currentPassword: "wrong", newPassword: "another-one" }).expect(400);
        await buyer.put("/api/account/password").send({ currentPassword: PASSWORD, newPassword: "another-one" }).expect(200);
        await buyer.get("/api/auth/me").expect(200);
        await phone.get("/api/auth/me").expect(401);
    });
});

describe("addresses", () => {
    test("there is always one default address", async () => {
        const buyer = await signUp();
        await buyer.post("/api/account/addresses").send(ADDRESS).expect(200);
        const { body } = await buyer.post("/api/account/addresses").send({ ...ADDRESS, city: "Delhi", isDefault: true }).expect(200);
        expect(body.addresses.map(({ isDefault }) => isDefault)).toEqual([ false, true ]);
        const after = await buyer.delete(`/api/account/addresses/${body.addresses[ 1 ]._id}`).expect(200);
        expect(after.body.addresses.map(({ isDefault }) => isDefault)).toEqual([ true ]);
    });

    test.each([ { pincode: "12" }, { phone: "123" }, { line1: "" }, { city: { $ne: 1 } } ])("refuses %o", async (wrong) => {
        const buyer = await signUp();
        await buyer.post("/api/account/addresses").send({ ...ADDRESS, ...wrong }).expect(400);
    });

    test("nobody can reach the address of someone else", async () => {
        const [ buyer, other ] = await Promise.all([ signUp(), signUp() ]);
        const { body } = await buyer.post("/api/account/addresses").send(ADDRESS);
        const url = `/api/account/addresses/${body.addresses[ 0 ]._id}`;
        await other.delete(url).expect(404);
        await other.put(url).send(ADDRESS).expect(404);
        await other.patch(`${url}/default`).expect(404);
        expect((await buyer.get("/api/account/addresses")).body.addresses).toHaveLength(1);
    });
});

test("the wishlist keeps each piece once and belongs to one account", async () => {
    const [ buyer, other ] = await Promise.all([ signUp(), signUp() ]);
    const id = `${"a".repeat(24)}:White & Blue`;
    await buyer.post("/api/account/wishlist").send({ ids: [ id ] }).expect(200);
    await buyer.post("/api/account/wishlist").send({ ids: [ id ] }).expect(200);
    expect((await buyer.get("/api/account/wishlist")).body.ids).toEqual([ id ]);
    expect((await other.get("/api/account/wishlist")).body.ids).toEqual([]);
    expect((await buyer.delete(`/api/account/wishlist/${encodeURIComponent(id)}`)).body.ids).toEqual([]);
    await buyer.post("/api/account/wishlist").send({ ids: [ "<script>" ] }).expect(400);
});
