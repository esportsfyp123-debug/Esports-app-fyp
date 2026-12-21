import { it, expect } from "vitest";
const { settings } = require("../deployment.cjs");
const name = "test-only-123";
const env = {
  CONVEX_DEPLOYMENT: "dev:" + name,
  EXPO_PUBLIC_CONVEX_URL: "https://" + name + ".convex.cloud",
  EXPO_PUBLIC_CONVEX_SITE_URL: "https://" + name + ".convex.site",
};
it("accepts only a pinned development endpoint pair", () => {
  expect(settings(env, name).cloud).toBe(env.EXPO_PUBLIC_CONVEX_URL);
  for (const change of [
    { CONVEX_DEPLOYMENT: "prod:" + name },
    { CONVEX_DEPLOY_KEY: "unsafe" },
    { EXPO_PUBLIC_CONVEX_URL: "https://another.convex.cloud" },
    { EXPO_PUBLIC_CONVEX_SITE_URL: "https://another.convex.site" },
  ])
    expect(() => settings({ ...env, ...change }, name)).toThrow();
  expect(() => settings(env, "")).toThrow();
});
