import { v, ConvexError } from "convex/values";
import {
  action,
  internalMutation,
  mutation,
  query,
  type QueryCtx,
  type ActionCtx,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { accounts } from "./auth";
import { fields } from "./schema";

async function current(ctx: QueryCtx | ActionCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("Sign in first");
  const user = await accounts.getAuthUser(ctx);
  if (!user.emailVerified || !user.phoneNumberVerified || !user.phoneNumber)
    throw new ConvexError("Complete both verification steps");
  return identity.tokenIdentifier;
}
function find(ctx: QueryCtx, owner: string) {
  return ctx.db
    .query("players")
    .withIndex("by_owner", (q) => q.eq("owner", owner))
    .unique();
}

export const mine = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({ ...fields, photoUrl: v.union(v.null(), v.string()) }),
  ),
  handler: async (ctx) => {
    const row = await find(ctx, await current(ctx));
    if (!row) return null;
    const { name, username, city, games, platform, skill, photo } = row;
    return {
      name,
      username,
      city,
      games,
      platform,
      skill,
      photoUrl: photo ? await ctx.storage.getUrl(photo) : null,
    };
  },
});

export const save = mutation({
  args: fields,
  returns: v.null(),
  handler: async (ctx, input) => {
    const owner = await current(ctx);
    const username = input.username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(username))
      throw new ConvexError("Use 3–24 letters, numbers or underscores");
    const taken = await ctx.db
      .query("players")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();
    if (taken && taken.owner !== owner)
      throw new ConvexError("Username already taken");
    const games = [
      ...new Set(input.games.map((g) => g.trim()).filter(Boolean)),
    ];
    const name = input.name.trim(),
      city = input.city.trim(),
      platform = input.platform.trim();
    if (
      !games.length ||
      games.length > 8 ||
      [name, city, platform, ...games].some((s) => !s || s.length > 60)
    )
      throw new ConvexError(
        "Complete all fields with up to 60 characters each and 1–8 games",
      );
    const row = await find(ctx, owner);
    const data = {
      owner,
      username,
      name,
      city,
      games,
      platform,
      skill: input.skill,
    };
    if (row) await ctx.db.patch(row._id, data);
    else await ctx.db.insert("players", data);
    return null;
  },
});

export const attach = internalMutation({
  args: { photo: v.id("_storage") },
  returns: v.null(),
  handler: async (ctx, { photo }) => {
    const row = await find(ctx, await current(ctx));
    if (!row) throw new ConvexError("Save your profile first");
    await ctx.db.patch(row._id, { photo });
    if (row.photo) await ctx.storage.delete(row.photo);
    return null;
  },
});

export const upload = action({
  args: { bytes: v.bytes() },
  returns: v.null(),
  handler: async (ctx, { bytes }): Promise<null> => {
    await current(ctx);
    const b = new Uint8Array(bytes);
    if (
      bytes.byteLength > 2000000 ||
      b[0] !== 255 ||
      b[1] !== 216 ||
      b[2] !== 255
    )
      throw new ConvexError("Choose a JPEG under 2 MB");
    const photo = await ctx.storage.store(
      new Blob([bytes], { type: "image/jpeg" }),
    );
    try {
      await ctx.runMutation(internal.players.attach, { photo });
    } catch (error) {
      await ctx.storage.delete(photo);
      throw error;
    }
    return null;
  },
});
