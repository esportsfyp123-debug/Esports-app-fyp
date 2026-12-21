import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import { convexClient } from "@convex-dev/better-auth/client/plugins";
import { phoneNumberClient } from "better-auth/client/plugins";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { ConvexReactClient } from "convex/react";

function connect({ site, cloud }: { site: string; cloud: string }) {
  const auth = createAuthClient({
    baseURL: site,
    plugins: [
      convexClient(),
      phoneNumberClient(),
      expoClient({
        scheme: "esportsfyp",
        storagePrefix: "esportsfyp",
        storage: SecureStore,
      }),
    ],
  });
  return { auth, convex: new ConvexReactClient(cloud) };
}
export type Auth = ReturnType<typeof connect>["auth"];
const target = Constants.expoConfig?.extra?.backend;
export const connection = target ? connect(target) : null;
import { useCallback } from "react";
export function usePlayerAuth() {
  const auth = connection!.auth;
  const { data, isPending } = auth.useSession();
  const id = data?.session.id;
  const fetchAccessToken = useCallback(async () => {
    if (!id) return null;
    try {
      return (await auth.convex.token()).data?.token ?? null;
    } catch {
      return null;
    }
  }, [auth, id]);
  return { isAuthenticated: !!id, isLoading: isPending, fetchAccessToken };
}
