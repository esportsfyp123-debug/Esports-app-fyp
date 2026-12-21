import { convexTest } from "convex-test";
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { api, components } from "../convex/_generated/api";
import { email, sms } from "../convex/delivery";
import { account, setup, player, address, phone } from "./fixtures";
beforeEach(() => {
  for (const [k, v] of Object.entries({
    CONVEX_SITE_URL: "https://test.convex.site",
    FYP_AUTH_SECRET: "local-unit-tests-only-80c6abc91234de",
    FYP_EMAILS: address,
    FYP_PHONES: phone,
    FYP_DELIVERY: "test",
    FYP_FROM: "test@example.test",
    FYP_RESEND_KEY: "mock",
    FYP_SENDER: "test",
    FYP_VEEVOTECH_HASH: "mock",
  }))
    vi.stubEnv(k, v);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("rejects unapproved recipients before any network call", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  await expect(email("unknown@example.test", "link", "test")).rejects.toThrow();
  await expect(
    sms({ phoneNumber: "+923001234567", code: "111111" }),
  ).rejects.toThrow();
  vi.stubEnv("FYP_DELIVERY", "off");
  await expect(email(address, "link", "test")).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});
it("requires verified ownership and isolates player reads and edits", async () => {
  const t = setup();
  await expect(t.query(api.players.mine)).rejects.toThrow();
  const pending = await account(t, "pending", false);
  await expect(pending.mutation(api.players.save, player)).rejects.toThrow(
    /verification/,
  );
  const a = await account(t, "first"),
    b = await account(t, "second");
  await a.mutation(api.players.save, player);
  expect(await b.query(api.players.mine)).toBeNull();
  await expect(
    b.mutation(api.players.save, { ...player, username: "PLAYER_1" }),
  ).rejects.toThrow(/taken/);
  await b.mutation(api.players.save, { ...player, username: "other" });
  await a.mutation(api.players.save, { ...player, city: "Lahore" });
  expect((await b.query(api.players.mine))?.city).toBe("Karachi");
  expect((await a.query(api.players.mine))?.city).toBe("Lahore");
  await expect(
    a.action(api.players.upload, { bytes: new ArrayBuffer(10) }),
  ).rejects.toThrow(/JPEG/);
  const oversized = new Uint8Array(2000001);
  oversized.set([255, 216, 255]);
  await expect(
    a.action(api.players.upload, { bytes: oversized.buffer }),
  ).rejects.toThrow(/JPEG/);
  await a.action(api.players.upload, {
    bytes: Uint8Array.from([255, 216, 255, 224, 255, 217]).buffer,
  });
  expect((await a.query(api.players.mine))?.photoUrl).toBeTruthy();
  expect((await b.query(api.players.mine))?.photoUrl).toBeNull();
});
it("verifies email and SMS, rejects expired codes, restores sessions and resets passwords", async () => {
  const t = setup();
  const messages: string[] = [];
  let otp = "";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url === "https://api.veevotech.com/v3/sendsms") {
        otp = JSON.parse(String(init.body)).textmessage.match(/\d{6}/)[0];
        return Response.json({ STATUS: "SUCCESSFUL" });
      }
      if (url !== "https://api.resend.com/emails")
        throw Error("Unexpected request");
      messages.push(JSON.parse(String(init.body)).text);
      return Response.json({ id: "mock" });
    }),
  );
  const credentials = { email: address, password: "Only-a-test-1294" };
  let cookie = "";
  const post = (route: string, data: object) =>
    t.fetch("/api/auth/" + route, {
      method: "POST",
      headers: {
        cookie,
        "Content-Type": "application/json",
        "x-forwarded-for": "127.0.0.1",
      },
      body: JSON.stringify(data),
    });
  const invalid = await post("sign-up/email", {
    ...credentials,
    name: "Tester",
    email: "invalid",
  });
  expect(invalid.status).toBe(400);
  const registration = await post("sign-up/email", {
    ...credentials,
    name: "Tester",
    callbackURL: "esportsfyp://",
  });
  expect(registration.status, await registration.text()).toBe(200);
  const duplicate = await post("sign-up/email", {
    ...credentials,
    name: "Other",
  });
  expect([200, 400, 422]).toContain(duplicate.status);
  const users = await t.run((ctx) =>
    ctx.runQuery(components.betterAuth.adapter.findMany, {
      model: "user",
      paginationOpts: { cursor: null, numItems: 10 },
    }),
  );
  expect(users.page).toHaveLength(1);
  expect(messages[0]).toContain("verify-email");
  expect((await post("sign-in/email", credentials)).ok).toBe(false);
  const link = new URL(messages[0].split("\n")[2]);
  const verified = await t.fetch(link.pathname + link.search);
  expect([200, 302]).toContain(verified.status);
  expect(
    (await post("sign-in/email", { ...credentials, password: "incorrect" })).ok,
  ).toBe(false);
  const login = await post("sign-in/email", credentials);
  expect(login.status, await login.text()).toBe(200);
  cookie = login.headers
    .getSetCookie()
    .map((h) => h.split(";")[0])
    .join("; ");
  expect(cookie).toContain("session_token");
  const sent = await post("phone-number/send-otp", { phoneNumber: phone });
  expect(sent.status, await sent.text()).toBe(200);
  expect(otp).toHaveLength(6);
  const verify = (code: string) =>
    post("phone-number/verify", {
      phoneNumber: phone,
      code,
      updatePhoneNumber: true,
    });
  expect((await verify(otp === "000000" ? "111111" : "000000")).ok).toBe(false);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.now() + 301000);
  expect((await verify(otp)).ok).toBe(false);
  const resend = await post("phone-number/send-otp", { phoneNumber: phone });
  expect(resend.status, await resend.text()).toBe(200);
  const confirmed = await verify(otp);
  expect(confirmed.status, await confirmed.text()).toBe(200);
  expect((await verify(otp)).ok).toBe(false);
  const session = await t.fetch("/api/auth/get-session", {
    headers: { cookie },
  });
  expect((await session.json()).user.phoneNumberVerified).toBe(true);
  const changed = await post("change-password", {
    currentPassword: credentials.password,
    newPassword: "Another-test-234",
  });
  expect(changed.status, await changed.text()).toBe(200);
  expect((await post("sign-out", {})).ok).toBe(true);
  cookie = "";
  const reset = await post("request-password-reset", {
    email: address,
    redirectTo: "esportsfyp://reset-password",
  });
  expect(reset.status, await reset.text()).toBe(200);
  const resetLink = new URL(messages.at(-1)!.split("\n")[2]);
  const redirect = await t.fetch(resetLink.pathname + resetLink.search);
  const token = new URL(redirect.headers.get("location")!).searchParams.get(
    "token",
  );
  expect(token).toBeTruthy();
  const newPassword = "Reset-test-9254";
  expect((await post("reset-password", { token, newPassword })).ok).toBe(true);
  vi.setSystemTime(Date.now() + 61000);
  const relogin = await post("sign-in/email", {
    email: address,
    password: newPassword,
  });
  expect(relogin.status, await relogin.text()).toBe(200);
});
