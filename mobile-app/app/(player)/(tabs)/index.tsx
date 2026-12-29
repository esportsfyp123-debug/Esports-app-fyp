import { router, useFocusEffect } from "expo-router";
import { useAction, useConvexAuth, useQuery } from "convex/react";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { api } from "../../../convex/_generated/api";
import AppHeader from "../../../src/components/AppHeader";
import { AppIcon } from "../../../src/components/AppIcon";
import { AppImage } from "../../../src/components/AppImage";
import { AppButton, AppCard } from "../../../src/components/AppPrimitives";
import { BlockingLoader } from "../../../src/components/BlockingLoader";
import Screen from "../../../src/components/Screen";
import SidebarMenu from "../../../src/components/SidebarMenu";
import { useAuth } from "../../../src/context/AuthContext";
import { useSessionRefreshPolling } from "../../../src/hooks/useSessionRefreshPolling";
import { useTabBarClearance } from "../../../src/hooks/useTabBarClearance";
import { useRouteLogger } from "../../../src/hooks/useRouteLogger";
import { useEntrance } from "../../../src/motion/useEntrance";
import { signOutUser } from "../../../src/services/convex/authService";
import { useStartDiditKyc } from "../../../src/hooks/useDiditKyc";
import { useToast } from "../../../src/hooks/useToast";
import { COLORS, SPACING } from "../../../src/theme";
import {
  KYC_VERIFICATION_DASHBOARD_DETAIL_MESSAGE,
  KYC_VERIFICATION_PENDING_MESSAGE,
  isKycAccessAllowed,
  isKycReviewActive,
} from "../../../src/utils/verificationGate";
import Logger from "../../../src/utils/logger";
import { isAuthenticatedProfileReady } from "../../../src/utils/authReadiness";
import DashboardQuickActionTile from "../../../app-shared/(player)/components/dashboard/DashboardQuickActionTile";
import { PlayerSectionHeader } from "../../../app-shared/(player)/components/PlayerSurface";
import styles from "../../../app-shared/(player)/(tabs)/_dashboard.styles";
const formatKycBannerMessage = (status?: string | null, reason?: string | null) => {
  if (isKycReviewActive(status)) return KYC_VERIFICATION_PENDING_MESSAGE;
  if (status === "not_started") {
    return "Your previous verification did not begin. Tap Try Again to reopen CNIC & face verification.";
  }
  if (status === "expired") {
    return "Your previous verification session expired. Tap Try Again to start a new session.";
  }
  if (status !== "rejected") return KYC_VERIFICATION_DASHBOARD_DETAIL_MESSAGE;
  if (reason === "LOW_FACE_MATCH_SIMILARITY") {
    return "Verification was declined because face match did not pass. Retry with the same person as the CNIC photo, good lighting, and no glare.";
  }
  if (reason === "QR_VALIDATION_FAILED") {
    return "Verification was declined because document validation needs another attempt. Retake clear front/back CNIC photos.";
  }
  return "Verification was declined. Retry CNIC & face verification to unlock Esports app features.";
};

export default function PlayerDashboard() {
  useRouteLogger("PlayerDashboard");

  const { user, authUser, loading, refreshSession, refreshUser } = useAuth();
  const { isLoading: convexAuthLoading, isAuthenticated } = useConvexAuth();
  const bottomContentPadding = useTabBarClearance(SPACING.lg);
  const { animatedStyle: entranceStyle } = useEntrance({
    axis: "y",
    distance: 10,
    initialScale: 0.995,
  });
  const startDiditKyc = useStartDiditKyc();
  const { showToast } = useToast();
  const refreshDiditStatus = useAction(api.kyc.refreshDiditVerificationStatus);
  const protectedQueriesReady = isAuthenticatedProfileReady({
    authLoading: loading,
    convexAuthLoading,
    isAuthenticated,
    authUserId: authUser?.id,
    profileAuthId: user?.authId,
    profileUserId: user?._id,
  });
  const currentKyc = useQuery(
    api.kyc.getCurrentUserKyc,
    protectedQueriesReady ? {} : "skip",
  );
  const kycStatus = currentKyc?.status || user?.kycVerificationStatus;

  const verificationDocLoading = Boolean(user?.identityVerificationId) && currentKyc === undefined;
  const kycAccessAllowed =
    isKycAccessAllowed(kycStatus) &&
    !verificationDocLoading &&
    (!currentKyc || isKycAccessAllowed(currentKyc.status));
  const kycReviewActive = isKycReviewActive(kycStatus);
  const hasKycAttempt = Boolean(currentKyc?._id);
  const kycStartActionLabel =
    currentKyc?.status === "rejected"
      ? "Retry Verification"
      : hasKycAttempt && (currentKyc?.status === "not_started" || currentKyc?.status === "expired")
        ? "Try Again"
        : "Start Verification";
  const showKycBanner = !kycAccessAllowed || kycReviewActive;
  const kycBannerMessage = formatKycBannerMessage(kycStatus, currentKyc?.rejectionReason);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshingKyc, setRefreshingKyc] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void refreshSession();
    }, [refreshSession]),
  );

  useSessionRefreshPolling({
    enabled: Boolean(authUser?.id) && (!kycAccessAllowed || kycReviewActive),
    refreshSession,
  });

  const handleLogout = useCallback(async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const result = await signOutUser();
      if (!result.ok) {
        Logger.error("Dashboard", "Logout failed", result.message);
        return;
      }
      router.replace("/auth/login");
    } finally {
      setLoggingOut(false);
    }
  }, [loggingOut]);

  const handleStartVerification = useCallback(async () => {
    const result = await startDiditKyc("player");
    if (!result.ok) {
      Logger.error("Dashboard", "Could not start KYC", result.message);
      showToast({
        type: "error",
        title: "Could not start verification",
        message: result.message,
      });
    }
  }, [showToast, startDiditKyc]);

  const handleRefreshVerification = useCallback(async () => {
    setRefreshingKyc(true);
    try {
      if (currentKyc?._id) {
        await refreshDiditStatus({ verificationId: currentKyc._id });
      }
      await refreshSession();
      await refreshUser();
    } catch (error: any) {
      Logger.debug("Dashboard", "Could not refresh KYC", error?.message || error);
      // Best-effort: re-fetch profile from Convex even if Better Auth session call failed.
      try { await refreshUser(); } catch {}
    } finally {
      setRefreshingKyc(false);
    }
  }, [currentKyc?._id, refreshDiditStatus, refreshSession, refreshUser]);

  useFocusEffect(
    useCallback(() => {
      const shouldRefreshProvider =
        currentKyc?._id &&
        currentKyc.providerSessionId &&
        currentKyc.status !== "verified" &&
        currentKyc.status !== "rejected" &&
        currentKyc.status !== "expired";
      if (!shouldRefreshProvider) return;

      void (async () => {
        try {
          await refreshDiditStatus({ verificationId: currentKyc._id });
          await refreshUser();
        } catch (error: any) {
          Logger.debug("Dashboard", "Could not automatically refresh KYC", error?.message || error);
        }
      })();
    }, [
      currentKyc?._id,
      currentKyc?.providerSessionId,
      currentKyc?.status,
      refreshDiditStatus,
      refreshUser,
    ]),
  );

  return (
    <Screen
      style={styles.screen}
      scroll={false}
      contentStyle={styles.screenContent}
      edges={["top"]}
    >
      <BlockingLoader visible={loggingOut} label="Logging out..." />
      <AppHeader
        title="Home"
        inlineTitle
        style={styles.headerBar}
        leftAction={
          <Pressable style={styles.menuButton} onPress={() => setSidebarOpen(true)}>
            <AppIcon name="menu" size={24} color={COLORS.text} />
          </Pressable>
        }
        rightAction={
          <View style={styles.headerActionsRow}>
            <Pressable
              style={[
                styles.notificationBell,
                !kycAccessAllowed && styles.headerActionDisabled,
              ]}
              onPress={kycAccessAllowed ? () => router.push("/(player)/inbox") : undefined}
              disabled={!kycAccessAllowed}
            >
              <AppIcon name="notifications" size={24} color={COLORS.text} />
            </Pressable>
          </View>
        }
      />

      <SidebarMenu
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        items={
          kycAccessAllowed
            ? [
                {
                  label: "Discover",
                  icon: "discover" as const,
                  onPress: () => router.push("/(player)/(tabs)/discover"),
                },
                {
                  label: "Matchrooms",
                  icon: "matchroom" as const,
                  onPress: () =>
                    router.push({
                      pathname: "/(player)/(tabs)/discover",
                      params: { segment: "matchrooms", t: Date.now().toString() },
                    } as any),
                },
                {
                  label: "Players",
                  icon: "players" as const,
                  onPress: () =>
                    router.push({
                      pathname: "/(player)/(tabs)/discover",
                      params: { segment: "players", t: Date.now().toString() },
                    } as any),
                },
                {
                  label: "Logout",
                  icon: "logout" as const,
                  onPress: handleLogout,
                },
              ]
            : [
                {
                  label: "Profile Settings",
                  icon: "settings" as const,
                  onPress: () => router.push("/profile/edit" as any),
                },
                {
                  label: "Logout",
                  icon: "logout" as const,
                  onPress: handleLogout,
                },
              ]
        }
      />

      <Animated.View style={[styles.contentWrap, entranceStyle]}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.container,
            { paddingBottom: bottomContentPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {showKycBanner ? (
            <AppCard style={styles.verificationBanner}>
              <View style={styles.verificationBannerHeader}>
                <AppIcon name="mailVerified" size={20} color={COLORS.warning} />
                <Text style={styles.verificationBannerTitle}>
                  {kycReviewActive
                    ? "Verification pending"
                    : currentKyc?.status === "not_started"
                      ? "Verification not started"
                      : "Verify your identity"}
                </Text>
              </View>
              <Text style={styles.verificationBannerText}>
                {kycBannerMessage}
              </Text>
              <View style={styles.verificationBannerActions}>
                {kycReviewActive ? (
                  <AppButton
                    style={styles.verificationPrimaryButton}
                    onPress={handleRefreshVerification}
                    loading={refreshingKyc}
                    disabled={refreshingKyc}
                  >
                    Refresh Status
                  </AppButton>
                ) : (
                  <AppButton
                    style={styles.verificationPrimaryButton}
                    onPress={handleStartVerification}
                  >
                    {kycStartActionLabel}
                  </AppButton>
                )}
                <AppButton
                  variant="secondary"
                  style={styles.verificationSecondaryButton}
                  onPress={() => router.push("/profile/edit" as any)}
                >
                  Profile Settings
                </AppButton>
              </View>
            </AppCard>
          ) : null}

          <View
            style={!kycAccessAllowed ? styles.dashboardLocked : undefined}
            pointerEvents={!kycAccessAllowed ? "none" : "auto"}
          >
            {!kycAccessAllowed ? (
              <View style={styles.dashboardLockState}>
                <AppIcon name="password" size={16} color={COLORS.textSecondary} />
                <Text style={styles.dashboardLockStateText}>
                  Dashboard locked until identity verification is complete
                </Text>
              </View>
            ) : null}

            <View style={styles.header}>
              <AppCard style={styles.profileCard}>
                <View style={styles.profileAccentBar} />
                <View style={styles.profileTopRow}>
                  <View style={styles.avatarContainer}>
                    <AppImage
                      source={{
                        uri:
                          user?.photoURL ||
                          `https://ui-avatars.com/api/?name=${
                            user?.fullName || "Player"
                          }&background=42a5f5&color=fff&size=112`,
                      }}
                      containerStyle={styles.avatar}
                    />
                    <View style={styles.onlineIndicator} />
                  </View>
                  <View style={styles.profileTextWrap}>
                    <Text style={styles.welcomeText}>Player dashboard</Text>
                    <Text style={styles.username}>{user?.fullName || "Guest"}</Text>
                  </View>
                </View>
              </AppCard>
            </View>

            <View style={styles.section}>
              <PlayerSectionHeader title="Quick Actions" />
              <View style={styles.quickActionsGrid}>
                <DashboardQuickActionTile
                  icon="add-circle"
                  label="Create"
                  color={COLORS.accent}
                  onPress={() => router.push("/matchrooms/create" as any)}
                />
                <DashboardQuickActionTile
                  icon="search"
                  label="Find Match"
                  color={COLORS.warning}
                  onPress={() =>
                    router.push({
                      pathname: "/(player)/(tabs)/discover",
                      params: { segment: "matchrooms", t: Date.now().toString() },
                    } as any)
                  }
                />
                <DashboardQuickActionTile
                  icon="players"
                  label="Find Players"
                  color={COLORS.successBright}
                  onPress={() =>
                    router.push({
                      pathname: "/(player)/(tabs)/discover",
                      params: { segment: "players", t: Date.now().toString() },
                    } as any)
                  }
                />
                <DashboardQuickActionTile
                  icon="matchroom"
                  label="My Rooms"
                  color="#26A69A"
                  onPress={() => router.push("/matchrooms/my" as any)}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </Screen>
  );
}
