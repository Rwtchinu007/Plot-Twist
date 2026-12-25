import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
});

async function loadWithBrevo(answer) {
    vi.stubEnv("BREVO_API_KEY", "test-key");
    vi.stubEnv("MAIL_FROM", "Plot Twist <shop@test.dev>");
    const fetch = vi.fn(async () => answer);
    vi.stubGlobal("fetch", fetch);
    vi.resetModules();
    return { fetch, mail: await import("../src/services/mail.service.js") };
}

test("sends through Brevo when a key is set", async () => {
    const { fetch, mail } = await loadWithBrevo(Response.json({ messageId: "1" }, { status: 201 }));
    await mail.sendVerificationMail({ email: "buyer@test.dev", fullname: "Buyer" }, "http://localhost:5173/verify-email#abc");

    const [ url, { headers, body } ] = fetch.mock.calls[ 0 ];
    const sent = JSON.parse(body);
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(headers[ "api-key" ]).toBe("test-key");
    expect(sent.sender).toEqual({ name: "Plot Twist", email: "shop@test.dev" });
    expect(sent.to).toEqual([ { email: "buyer@test.dev" } ]);
    expect(sent.textContent).toContain("/verify-email#abc");
    expect(sent.htmlContent).toContain("http://localhost:5173/email-banner.jpg");
    expect(sent.htmlContent).not.toContain("cid:");
});

test("reports what Brevo refused", async () => {
    const { mail } = await loadWithBrevo(Response.json({ message: "Key not found" }, { status: 401 }));
    await expect(mail.sendTestMail("buyer@test.dev")).rejects.toThrow("Brevo 401: Key not found");
});
