import { makeFunctionReference as ref } from "convex/server";
import type { ConvexReactClient } from "convex/react";

export const gameFields = {
  CS2: "playsCs2",
  "CS 1.6": "playsCs16",
  Valorant: "playsValorant",
  FC: "playsFc",
  Tekken: "playsTekken",
} as const;
type Flags = Partial<
  Record<(typeof gameFields)[keyof typeof gameFields], boolean>
>;
export type QaUser = Flags & {
  _id: string;
  authId: string;
  accountType: string;
  accountStatus?: string;
  accountDeletionStatus?: string;
  mustChangePassword?: boolean;
  phoneOtpVerified?: boolean;
  phone?: string;
  username: string;
  fullName: string;
  city?: string;
  photoURL?: string;
  onboardingCompleted?: boolean;
};
type Otp = { ok: true; phoneE164: string } | { ok: false; message: string };
type Create = {
  authId: string;
  email: string;
  fullName: string;
  username: string;
  usernameLower: string;
  phone: string;
  city: string;
  accountType: "player";
};
export const qa = {
  mine: ref<"query", { authId: string }, QaUser | null>("users:getByAuthId"),
  available: ref<"query", { phone: string }, boolean>("users:isPhoneAvailable"),
  send: ref<"action", { phone: string }, Otp>("phoneOtp:sendPhoneOtp"),
  verify: ref<"action", { phone: string; otp: string }, Otp>(
    "phoneOtp:verifyPhoneOtp",
  ),
  create: ref<"mutation", Create, string>("users:create"),
  update: ref<
    "mutation",
    { userId: string; fullName?: string; username?: string; photoURL?: string },
    unknown
  >("users:updateProfile"),
  preferences: ref<
    "mutation",
    { userId: string; updates: Flags & { city: string } },
    boolean
  >("users:updateFullProfile"),
  complete: ref<"mutation", { userId: string }, boolean>(
    "users:completeOnboarding",
  ),
  uploadUrl: ref<"mutation", Record<string, never>, string>(
    "storage:generateUploadUrl",
  ),
  fileUrl: ref<"query", { storageId: string }, string | null>(
    "storage:getFileUrl",
  ),
};
export function flags(games: string[]) {
  const names = games.map((g) => g.trim().toLowerCase()).filter(Boolean);
  const known = Object.keys(gameFields).map((n) => n.toLowerCase());
  if (!names.length || names.some((n) => !known.includes(n)))
    throw Error("Choose from CS2, CS 1.6, Valorant, FC or Tekken.");
  return Object.fromEntries(
    Object.entries(gameFields).map(([name, key]) => [
      key,
      names.includes(name.toLowerCase()),
    ]),
  ) as Flags;
}
export function gamesFor(user: QaUser) {
  return Object.entries(gameFields)
    .filter(([, key]) => user[key])
    .map(([name]) => name);
}
export function isOwner(user: QaUser, id: string) {
  return (
    user.authId === id &&
    user.accountType === "player" &&
    (!user.accountStatus || user.accountStatus === "active") &&
    !user.accountDeletionStatus &&
    !user.mustChangePassword
  );
}
export type Preferences = {
  platform: string;
  skill: "Beginner" | "Intermediate" | "Advanced";
};
export type Form = Preferences & {
  name: string;
  username: string;
  city: string;
  games: string[];
};
export async function saveQa(
  client: ConvexReactClient,
  identity: { id: string; email: string },
  user: QaUser | null,
  phone: string,
  form: Form,
) {
  const fullName = form.name.trim(),
    username = form.username.trim(),
    city = form.city.trim();
  if (
    !/^[a-z0-9_]{3,24}$/i.test(username) ||
    !fullName ||
    !city ||
    !form.platform.trim() ||
    [fullName, city, form.platform].some((v) => v.length > 60)
  )
    throw Error(
      "Complete all fields (60 characters max). Use 3–24 letters, numbers or underscores for your username.",
    );
  const updates = { city, ...flags(form.games) };
  if (user && (!isOwner(user, identity.id) || !user.phoneOtpVerified))
    throw Error("Verified player account required.");
  if (!user && !/^\+923\d{9}$/.test(phone))
    throw Error("Verify your mobile number first.");
  const userId = user
    ? user._id
    : await client.mutation(qa.create, {
        authId: identity.id,
        email: identity.email,
        fullName,
        username,
        usernameLower: username.toLowerCase(),
        phone,
        city,
        accountType: "player",
      });
  if (user && (username !== user.username || fullName !== user.fullName))
    await client.mutation(qa.update, { userId, username, fullName });
  await client.mutation(qa.preferences, { userId, updates });
  if (!user || user.onboardingCompleted === false)
    await client.mutation(qa.complete, { userId });
}

export async function uploadQa(
  client: ConvexReactClient,
  userId: string,
  bytes: ArrayBuffer,
) {
  const b = new Uint8Array(bytes);
  if (b.length > 2000000 || b[0] !== 255 || b[1] !== 216 || b[2] !== 255)
    throw Error("Choose a JPEG under 2 MB.");
  const url = await client.mutation(qa.uploadUrl, {});
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: bytes,
  });
  if (!response.ok) throw Error("Photo upload failed.");
  const { storageId } = await response.json();
  const photoURL = await client.query(qa.fileUrl, { storageId });
  if (!photoURL) throw Error("Could not retrieve the photo.");
  await client.mutation(qa.update, { userId, photoURL });
}
export function recoveryToken(link: string, site: string) {
  const url = new URL(link.trim());
  const token = url.pathname.match(
    /^\/api\/auth\/reset-password\/([\w-]+)$/,
  )?.[1];
  if (url.origin !== site || !token)
    throw Error("Paste the original password reset link from your QA email.");
  return token;
}
