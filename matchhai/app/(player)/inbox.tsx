import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Dimensions, FlatList, Pressable, StatusBar, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppHeader from "../../src/components/AppHeader";
import { AppIcon } from "../../src/components/AppIcon";
import Screen from "../../src/components/Screen";
import SegmentedTabs from "../../src/components/SegmentedTabs";
import { useAuth } from "../../src/context/AuthContext";
import { useNotifications, Notification } from "../../src/hooks/useNotifications";
import { useRouteLogger } from "../../src/hooks/useRouteLogger";
import { useEntrance } from "../../src/motion/useEntrance";
import { usePressScale } from "../../src/motion/usePressScale";
import { COLORS } from "../../src/theme";
import { InboxEmptyState } from "../../app-shared/(player)/components/InboxEmptyState";
import { InboxNotificationCard } from "../../app-shared/(player)/components/InboxNotificationCard";
import { InboxSwipeableRow } from "../../app-shared/(player)/components/InboxSwipeableRow";
import { useInboxActions } from "../../app-shared/(player)/hooks/useInboxActions";
import {
  useInboxViewModel,
  type InboxTypeFilter,
} from "../../app-shared/(player)/hooks/useInboxViewModel";
import styles from "../../app-shared/(player)/inbox.styles";
const HIT_SLOP_8 = { top: 8, bottom: 8, left: 8, right: 8 } as const;
const DRAWER_WIDTH = Math.min(380, Dimensions.get("window").width * 0.9);

function FilteredInboxEmptyState() {
  return (
    <View style={styles.emptyContent}>
      <View style={styles.emptyIconContainer}>
        <AppIcon name="filters" size={40} tone="muted" />
      </View>
      <Text style={styles.emptyTitle}>No matchroom updates.</Text>
      <Text style={styles.emptySubtitle}>Room requests and decisions appear here.</Text>
    </View>
  );
}

const InboxListItem = React.memo(function InboxListItem({
  item,
  processing,
  touchDebugEnabled,
  openProfile,
  openTeam,
  openMatchroom,
  openChallenge,
  handleFriendResponse,
  handleJoinResponse,
  handleMatchJoinResponse,
  handleInviteResponse,
  handleBookingApproval,
  handleSeatInvitation,
  handleCounterOfferResponse,
  onDeleteNotification,
}: {
  item: Notification;
  processing: string | null;
  touchDebugEnabled: boolean;
  openProfile: (uid?: string) => void;
  openTeam: (teamId?: string) => void;
  openMatchroom: (matchroomId?: string) => void;
  openChallenge: (challengeId?: string) => void;
  handleFriendResponse: (notifId: string, decision: "accept" | "decline") => void;
  handleJoinResponse: (notifId: string, decision: "accept" | "reject") => void;
  handleMatchJoinResponse: (notifId: string, decision: "accept" | "reject") => void;
  handleInviteResponse: (notifId: string, decision: "accept" | "decline") => void;
  handleBookingApproval: (
    notifId: string,
    intentId: string | undefined,
    decision: "approved" | "rejected",
  ) => void;
  handleSeatInvitation: (
    notifId: string,
    intentId: string | undefined,
    decision: "accept" | "decline",
  ) => void;
  handleCounterOfferResponse: (
    item: Notification,
    decision: "accepted" | "rejected",
    selectedOptionIndex?: number,
  ) => void;
  onDeleteNotification: (notifId: string) => void;
}) {
  const handleDelete = useCallback(() => {
    onDeleteNotification(item.id);
  }, [item.id, onDeleteNotification]);

  const cardContent = (
    <InboxNotificationCard
      item={item}
      processing={processing}
      touchDebugEnabled={touchDebugEnabled}
      openProfile={openProfile}
      openTeam={openTeam}
      openMatchroom={openMatchroom}
      openChallenge={openChallenge}
      handleFriendResponse={handleFriendResponse}
      handleJoinResponse={handleJoinResponse}
      handleMatchJoinResponse={handleMatchJoinResponse}
      handleInviteResponse={handleInviteResponse}
      handleBookingApproval={handleBookingApproval}
      handleSeatInvitation={handleSeatInvitation}
      handleCounterOfferResponse={handleCounterOfferResponse}
    />
  );

  if (item.status !== "pending") {
    return (
      <InboxSwipeableRow onDelete={handleDelete} canSwipe={true}>
        {cardContent}
      </InboxSwipeableRow>
    );
  }

  return <View style={styles.pendingCardSpacer}>{cardContent}</View>;
});

export default function Inbox() {
  useRouteLogger("InboxScreen");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { animatedStyle: entranceStyle } = useEntrance({
    axis: "y",
    distance: 10,
    initialScale: 0.995,
  });
  const { animatedStyle: clearHistoryPressStyle, onPressIn: clearHistoryPressIn, onPressOut: clearHistoryPressOut } =
    usePressScale({ activeScale: 0.99 });

  const [activeTab, setActiveTab] = useState<"pending" | "resolved">("pending");
  const [typeFilter, setTypeFilter] = useState<InboxTypeFilter>("all");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const autoMarkedReadForUserRef = useRef<string | null>(null);
  const touchDebugEnabled = __DEV__ && process.env.EXPO_PUBLIC_TOUCH_DEBUG === "1";

  const {
    notifications: allNotifications,
    loading,
    markAllAsRead: markAllReadHook,
    updateStatus,
    deleteNotification: deleteNotificationHook,
    deleteNotifications,
  } = useNotifications(activeTab);

  const notifications = useMemo(() => allNotifications.filter(item => /^(match[._]|matchroom[._])/.test(item.type) || (Boolean(item.matchroomId || item.meta?.matchroomId) && /^(booking[._]|resource[.])/.test(item.type))), [allNotifications]);
  const openProfile = useCallback((uid?: string) => {
    if (!uid) return;
    router.push(`/(player)/profile/${uid}` as any);
  }, [router]);

  const openTeam = useCallback(() => {}, []);

  const openMatchroom = useCallback((matchroomId?: string) => {
    if (!matchroomId) return;
    router.push(`/matchrooms/${matchroomId}` as any);
  }, [router]);

  const openChallenge = useCallback(() => {}, []);

  const {
    hasUnread,
    pendingCount,
    tabNotifications,
    filteredNotifications,
    resolvedCount,
  } =
    useInboxViewModel({
      notifications,
      activeTab,
      typeFilter,
    });

  const activeFilterCount = typeFilter === "all" ? 0 : 1;
  const hasTabNotifications = tabNotifications.length > 0;

  const {
    handleFriendResponse,
    handleJoinResponse,
    handleMatchJoinResponse,
    handleInviteResponse,
    handleBookingApproval,
    handleSeatInvitation,
    handleCounterOfferResponse,
    handleDeleteNotification,
    handleClearAllHistory,
    handleMarkAllRead,
  } = useInboxActions({
    activeTab,
    notifications,
    processing,
    setProcessing,
    deleting,
    setDeleting,
    userId: user?._id,
    markAllAsRead: markAllReadHook,
    updateStatus,
    deleteNotification: deleteNotificationHook,
    deleteNotifications,
    openMatchroom,
  });

  const onDeleteNotification = useCallback((notifId: string) => {
    handleDeleteNotification(notifId);
  }, [handleDeleteNotification]);


  const renderItem = useCallback(({ item }: { item: Notification }) => {
    return (
      <InboxListItem
        item={item}
        processing={processing}
        touchDebugEnabled={touchDebugEnabled}
        openProfile={openProfile}
        openTeam={openTeam}
        openMatchroom={openMatchroom}
        openChallenge={openChallenge}
        handleFriendResponse={handleFriendResponse}
        handleJoinResponse={handleJoinResponse}
        handleMatchJoinResponse={handleMatchJoinResponse}
        handleInviteResponse={handleInviteResponse}
        handleBookingApproval={handleBookingApproval}
        handleSeatInvitation={handleSeatInvitation}
        handleCounterOfferResponse={handleCounterOfferResponse}
        onDeleteNotification={onDeleteNotification}
      />
    );
  }, [
    handleBookingApproval,
    handleCounterOfferResponse,
    handleFriendResponse,
    handleInviteResponse,
    handleJoinResponse,
    handleMatchJoinResponse,
    handleSeatInvitation,
    onDeleteNotification,
    openChallenge,
    openMatchroom,
    openProfile,
    openTeam,
    processing,
    touchDebugEnabled,
  ]);

  const keyExtractor = useCallback((item: Notification) => item.id, []);


  return (
    <Screen style={styles.screen} scroll={false}>
      <StatusBar barStyle="light-content" />
      <AppHeader
        title="Matchroom requests"
        onBack={() => router.back()}
        inlineTitle
      />

      <Animated.View style={[styles.contentWrap, entranceStyle]}>
        <View style={styles.tabsFilterRow}>
          <SegmentedTabs
            items={[
              { key: "pending", label: "Pending", badge: pendingCount > 0 ? pendingCount : undefined },
              { key: "resolved", label: "History" },
            ]}
            value={activeTab}
            onChange={setActiveTab}
            style={styles.tabsInRow}
          />
        </View>

        <View style={styles.filterSummaryRow}>
          <Text style={styles.filterSummary}>
            {filteredNotifications.length} of {tabNotifications.length} notification
            {tabNotifications.length === 1 ? "" : "s"}
          </Text>
        </View>


      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          ListEmptyComponent={
            hasTabNotifications ? (
              <FilteredInboxEmptyState />
            ) : (
              <InboxEmptyState activeTab={activeTab} />
            )
          }
        />
      )}
      </Animated.View>

    </Screen>
  );
}
