import { describe, it, expect, vi, afterEach } from "vitest";
import { getFunctionName } from "convex/server";
import type { ConvexReactClient } from "convex/react";
import {
  qa,
  saveQa,
  uploadQa,
  recoveryToken,
  gamesFor,
  flags,
  type QaUser,
} from "../src/qa";

const identity = { id: "auth-a", email: "a@example.invalid" };
const form = {
  name: "Test Player",
  username: "Demo_1",
  city: "Karachi",
  platform: "PC",
  skill: "Beginner" as const,
  games: ["cs2", "Valorant"],
};
const row: QaUser = {
  _id: "player-a",
  accountType: "player",
  authId: identity.id,
  phoneOtpVerified: true,
  username: form.username,
  fullName: form.name,
  onboardingCompleted: true,
};
function mock() {
  const mutation = vi.fn(async (_ref: unknown, _args: unknown) => "player-a");
  const query = vi.fn(async () => "https://example.invalid/avatar");
  return {
    mutation,
    query,
    client: { mutation, query } as unknown as ConvexReactClient,
  };
}
afterEach(() => vi.unstubAllGlobals());
describe("shared QA client", () => {
  it("uses deployed profile, storage and verification names", () => {
    expect(Object.values(qa).map((r) => getFunctionName(r))).toEqual([
      "users:getByAuthId",
      "users:isPhoneAvailable",
      "phoneOtp:sendPhoneOtp",
      "phoneOtp:verifyPhoneOtp",
      "users:create",
      "users:updateProfile",
      "users:updateFullProfile",
      "users:completeOnboarding",
      "storage:generateUploadUrl",
      "storage:getFileUrl",
    ]);
  });
  it("requires phone input, creates only a player and leaves verification to the server", async () => {
    const { client, mutation } = mock();
    await expect(saveQa(client, identity, null, "", form)).rejects.toThrow();
    expect(mutation).not.toHaveBeenCalled();
    await saveQa(client, identity, null, "+923000000000", form);
    expect(mutation.mock.calls[0][1]).toEqual({
      accountType: "player",
      authId: identity.id,
      email: identity.email,
      fullName: form.name,
      username: form.username,
      usernameLower: "demo_1",
      city: form.city,
      phone: "+923000000000",
    });
    expect(mutation.mock.calls[2]).toEqual([qa.complete, { userId: row._id }]);
  });
  it("keeps changes scoped to the current verified player and known preference fields", async () => {
    const { client, mutation } = mock();
    for (const change of [
      { authId: "someone-else" },
      { accountType: "zone" },
      { phoneOtpVerified: false },
      { accountStatus: "suspended" },
      { mustChangePassword: true },
    ]) {
      await expect(
        saveQa(client, identity, { ...row, ...change }, "", form),
      ).rejects.toThrow();
    }
    expect(mutation).not.toHaveBeenCalled();
    await saveQa(client, identity, row, "", { ...form, name: "Updated" });
    expect(mutation.mock.calls).toEqual([
      [
        qa.update,
        { userId: row._id, username: form.username, fullName: "Updated" },
      ],
      [
        qa.preferences,
        {
          userId: row._id,
          updates: {
            city: "Karachi",
            playsCs2: true,
            playsValorant: true,
            playsCs16: false,
            playsFc: false,
            playsTekken: false,
          },
        },
      ],
    ]);
    expect(gamesFor({ ...row, ...flags(form.games) })).toEqual([
      "CS2",
      "Valorant",
    ]);
    expect(() => flags(["unsupported"])).toThrow();
  });
  it("checks photo bytes before upload and saves the resolved URL", async () => {
    const { client, mutation, query } = mock();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ storageId: "photo" })),
    );
    await expect(
      uploadQa(client, row._id, new ArrayBuffer(0)),
    ).rejects.toThrow();
    expect(mutation).not.toHaveBeenCalled();
    await uploadQa(
      client,
      row._id,
      Uint8Array.from([255, 216, 255, 224]).buffer,
    );
    expect(query).toHaveBeenCalledWith(qa.fileUrl, { storageId: "photo" });
    expect(mutation).toHaveBeenLastCalledWith(qa.update, {
      userId: row._id,
      photoURL: "https://example.invalid/avatar",
    });
  });
  it("only extracts a recovery token from the configured site's reset link", () => {
    const site = "https://test.convex.site",
      path = "/api/auth/reset-password/test_123?callbackURL=";
    expect(recoveryToken(site + path, site)).toBe("test_123");
    expect(() => recoveryToken("https://other.invalid" + path, site)).toThrow();
    expect(() => recoveryToken(site + "/api/auth/other", site)).toThrow();
  });
});
