function settings(env, approved) {
  if (
    !approved ||
    !/^[a-z]+-[a-z]+-\d+$/.test(approved) ||
    env.CONVEX_DEPLOYMENT !== "dev:" + approved ||
    env.CONVEX_DEPLOY_KEY ||
    env.CONVEX_SELF_HOSTED_URL ||
    env.CONVEX_SELF_HOSTED_ADMIN_KEY ||
    env.EXPO_PUBLIC_CONVEX_URL !== "https://" + approved + ".convex.cloud" ||
    env.EXPO_PUBLIC_CONVEX_SITE_URL !== "https://" + approved + ".convex.site"
  ) {
    throw Error(
      "Verify the reserved Convex development deployment. See README.",
    );
  }
  return {
    cloud: env.EXPO_PUBLIC_CONVEX_URL,
    site: env.EXPO_PUBLIC_CONVEX_SITE_URL,
  };
}
module.exports = { settings };
