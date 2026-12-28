import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth";
import { expo } from "@better-auth/expo";
import { phoneNumber } from "better-auth/plugins";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import authConfig from "./auth.config";
import { email, sms } from "./delivery";

export const accounts = createClient<DataModel>(components.betterAuth);
export const createAuth = (ctx: GenericCtx<DataModel>) => {
  if ("runQuery" in ctx && (process.env.FYP_AUTH_SECRET?.length ?? 0) < 32)
    throw Error("Set a dedicated FYP_AUTH_SECRET");
  return betterAuth({
    baseURL: process.env.CONVEX_SITE_URL,
    secret: process.env.FYP_AUTH_SECRET,
    trustedOrigins: ["esportsfyp://"],
    database: accounts.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, url }) =>
        email(user.email, url, "Reset your Esports FYP password"),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: ({ user, url }) =>
        email(user.email, url, "Verify your Esports FYP email"),
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/phone-number/send-otp": { window: 60, max: 1 },
        "/send-verification-email": { window: 60, max: 2 },
        "/request-password-reset": { window: 60, max: 2 },
      },
    },
    plugins: [
      expo(),
      phoneNumber({
        sendOTP: sms,
        expiresIn: 300,
        allowedAttempts: 5,
        otpLength: 6,
        phoneNumberValidator: (number) => /^\+[1-9]\d{7,14}$/.test(number),
      }),
      convex({ authConfig }),
    ],
  });
};
