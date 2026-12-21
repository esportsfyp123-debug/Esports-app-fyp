import { convexTest } from "convex-test";
import component from "@convex-dev/better-auth/test";
import schema from "../convex/schema";
import { components } from "../convex/_generated/api";
const modules = import.meta.glob("../convex/**/*.ts");
export const address = "player@example.test",
  phone = "+923000000000";
export const player = {
  name: "Test Player",
  username: "player_1",
  city: "Karachi",
  games: ["Rocket League"],
  platform: "PC",
  skill: "Beginner" as const,
};
export function setup() {
  const t = convexTest(schema, modules);
  component.register(t);
  return t;
}
export async function account(
  t: ReturnType<typeof setup>,
  key: string,
  verified = true,
) {
  const now = Date.now();
  const { user, session } = await t.run(async (ctx) => {
    const user = await ctx.runMutation(components.betterAuth.adapter.create, {
      input: {
        model: "user",
        data: {
          email: key + "@example.test",
          emailVerified: true,
          phoneNumber: phone + key.length,
          phoneNumberVerified: verified,
          createdAt: now,
          updatedAt: now,
          name: key,
        },
      },
    });
    const session = await ctx.runMutation(
      components.betterAuth.adapter.create,
      {
        input: {
          model: "session",
          data: {
            userId: user._id,
            token: key,
            createdAt: now,
            updatedAt: now,
            expiresAt: now + 600000,
          },
        },
      },
    );
    return { user, session };
  });
  return t.withIdentity({
    subject: user._id,
    sessionId: session._id,
    issuer: "https://test.convex.site",
  });
}
