import { Redirect } from "expo-router";

import { useAuth } from "../src/context/AuthContext";
import { APP_ROUTES } from "../src/navigation/routes";
export default function NotificationsDeepLinkAlias() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Redirect href={APP_ROUTES.authLogin} />;
  return <Redirect href="/inbox" />;
}
