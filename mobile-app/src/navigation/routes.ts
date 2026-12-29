export const APP_ROUTES = {
  authLogin: "/auth/login",
  playerHome: "/(player)/(tabs)",
  playerDiscover: "/(player)/(tabs)/discover",
  zoneHome: "/zone",
  superAdminHome: "/super-admin",
} as const;

export type DiscoverSegmentRoute =
  | "matchrooms"
  | "players";

type DiscoverParams = {
  mode?: string;
  t?: string;
};

export function buildDiscoverHref(
  segment: DiscoverSegmentRoute,
  params?: DiscoverParams,
) {
  return {
    pathname: APP_ROUTES.playerDiscover,
    params: {
      segment,
      ...params,
    },
  } as const;
}

export function buildLegacyMatchroomsHref() {
  return buildDiscoverHref("matchrooms");
}
