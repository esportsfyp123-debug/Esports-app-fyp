import { expect, it } from "vitest";
import { api } from "../convex/_generated/api";
import { setup, player, account } from "./fixtures";

it("rejects invalid profile input without overwriting a valid profile", async () => {
  const t = setup();
  const a = await account(t, "first");
  await a.mutation(api.players.save, player);
  for (const change of [
    { username: "ab" },
    { username: "bad handle" },
    { city: " " },
    { name: " " },
    { games: [] },
    { games: Array.from({ length: 9 }, (_, i) => String(i)) },
  ]) {
    await expect(
      a.mutation(api.players.save, { ...player, ...change }),
    ).rejects.toThrow();
  }
  expect(await a.query(api.players.mine)).toMatchObject(player);
});
it("normalizes handles, trims fields and removes repeated games", async () => {
  const t = setup();
  const a = await account(t, "first");
  await a.mutation(api.players.save, {
    ...player,
    username: " PLAYER_1 ",
    city: " Karachi ",
    games: [" Rocket League ", "Rocket League", ""],
  });
  expect(await a.query(api.players.mine)).toMatchObject(player);
});
