import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "edge-runtime",
    server: { deps: { inline: ["@convex-dev/better-auth"] } },
    testTimeout: 30000,
  },
});
