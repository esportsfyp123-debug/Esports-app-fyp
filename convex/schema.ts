import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export const fields = {
  name: v.string(),
  username: v.string(),
  city: v.string(),
  games: v.array(v.string()),
  platform: v.string(),
  skill: v.union(
    v.literal("Beginner"),
    v.literal("Intermediate"),
    v.literal("Advanced"),
  ),
};
export default defineSchema({
  players: defineTable({
    ...fields,
    owner: v.string(),
    photo: v.optional(v.id("_storage")),
  })
    .index("by_owner", ["owner"])
    .index("by_username", ["username"]),
});
