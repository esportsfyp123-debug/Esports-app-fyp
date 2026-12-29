import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";

import AppHeader from "../../../src/components/AppHeader";
import { AppIcon } from "../../../src/components/AppIcon";
import Screen from "../../../src/components/Screen";
import SegmentedTabs from "../../../src/components/SegmentedTabs";
import DiscoverFilterDrawer from "../../../src/features/discover/components/DiscoverFilterDrawer";
import DiscoverMatchroomList from "../../../src/features/discover/components/DiscoverMatchroomList";
import DiscoverPlayerList from "../../../src/features/discover/components/DiscoverPlayerList";
import {
  DEFAULT_DISCOVER_FILTERS,
  DEFAULT_MATCHROOM_FILTERS,
  DEFAULT_PLAYER_FILTERS,
  getActiveFilterCount,
  SEGMENT_LABELS,
  type DiscoverFiltersState,
} from "../../../src/features/discover/filterConfig";
import { DiscoverSegment } from "../../../src/features/discover/types";
import { useRouteLogger } from "../../../src/hooks/useRouteLogger";
import { useEntrance } from "../../../src/motion/useEntrance";
import { usePressScale } from "../../../src/motion/usePressScale";
import { COLORS } from "../../../src/theme";
import Logger from "../../../src/utils/logger";
import styles from "../../../app-shared/(player)/(tabs)/discover.styles";
const ALLOWED_SEGMENTS: DiscoverSegment[] = [
  "matchrooms",
  "players",
];
const SEGMENT_ITEMS: { key: DiscoverSegment; label: string }[] = [
  { key: "matchrooms", label: "Rooms" },
  { key: "players", label: "Players" },
];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function IconButton({
  icon,
  color,
  onPress,
  hitSlop,
}: {
  icon: React.ComponentProps<typeof AppIcon>["name"];
  color: string;
  onPress: () => void;
  hitSlop?: { top: number; bottom: number; left: number; right: number };
}) {
  const { animatedStyle, onPressIn, onPressOut } = usePressScale({
    activeScale: 0.98,
  });

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      hitSlop={hitSlop}
      style={animatedStyle}
    >
      <AppIcon name={icon} size={20} color={color} />
    </AnimatedPressable>
  );
}

function Fab({
  onPress,
  onPressIn,
}: {
  onPress: () => void;
  onPressIn?: () => void;
}) {
  const { animatedStyle, onPressIn: motionPressIn, onPressOut } = usePressScale({
    activeScale: 0.985,
  });

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        motionPressIn();
        onPressIn?.();
      }}
      onPressOut={onPressOut}
      style={[styles.fab, animatedStyle]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <AppIcon name="create" size={28} color="#FFF" />
    </AnimatedPressable>
  );
}

const getValidSegment = (segment?: string): DiscoverSegment | null => {
  if (!segment) return null;
  return ALLOWED_SEGMENTS.includes(segment as DiscoverSegment)
    ? (segment as DiscoverSegment)
    : null;
};

export default function DiscoverScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    segment?: string;
    mode?: string;
    t?: string;
  }>();
  const touchDebugEnabled =
    __DEV__ && process.env.EXPO_PUBLIC_TOUCH_DEBUG === "1";
  const bottomPadding = 96;
  // Tab layouts now reserve space for the floating navbar via `sceneStyle.paddingBottom`,
  // so we should NOT add tab-bar clearance again here.
  const fabBottom = 20;

  const [searchQuery, setSearchQuery] = useState("");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<DiscoverFiltersState>(
    DEFAULT_DISCOVER_FILTERS,
  );
  const [activeSegment, setActiveSegment] = useState<DiscoverSegment>(
    getValidSegment(params.segment) || "matchrooms",
  );
  const [visitedSegments, setVisitedSegments] = useState<Set<DiscoverSegment>>(
    new Set([activeSegment]),
  );

  const { animatedStyle: contentEntranceStyle } = useEntrance({
    axis: "y",
    distance: 10,
    initialScale: 0.995,
  });

  const activeFilterCount = useMemo(
    () => getActiveFilterCount(activeSegment, filters),
    [activeSegment, filters],
  );
  const activePrimaryLabel = useMemo(() => {
    if (activeSegment === "zones") {
      return filters.zones.venueType;
    }
    return filters[activeSegment].game;
  }, [activeSegment, filters]);

  useRouteLogger("DiscoverScreen", {
    segment: activeSegment,
    primaryContext: activePrimaryLabel,
    activeFilterCount,
    searchQueryLength: searchQuery.trim().length,
  });

  useEffect(() => {
    const validSegment = getValidSegment(params.segment);
    Logger.info("Discover", "Sync Effect", {
      paramSegment: params.segment,
      validSegment,
      currentActive: activeSegment,
      intentTime: params.t,
      mode: params.mode,
    });

    if (validSegment && validSegment !== activeSegment) {
      Logger.info("Discover", "Updating activeSegment from param", {
        newSegment: validSegment,
      });
      setActiveSegment(validSegment);
    }

  }, [activeSegment, params.mode, params.segment, params.t]);

  useEffect(() => {
    Logger.info("Discover", "activeSegment state changed", { activeSegment });
  }, [activeSegment]);

  useEffect(() => {
    setVisitedSegments((previous) => {
      if (previous.has(activeSegment)) return previous;
      const next = new Set(previous);
      next.add(activeSegment);
      return next;
    });
  }, [activeSegment]);

  const handleSegmentChange = useCallback(
    (segment: DiscoverSegment) => {
      if (!ALLOWED_SEGMENTS.includes(segment)) return;
      setActiveSegment(segment);
      router.setParams({ segment, mode: undefined } as any);
    },
    [router],
  );

  const updateMatchrooms = useCallback(
    (patch: Partial<DiscoverFiltersState["matchrooms"]>) => {
      setFilters((previous) => {
        if (
          patch.game &&
          patch.game !== previous.matchrooms.game
        ) {
          return {
            ...previous,
            matchrooms: {
              ...DEFAULT_MATCHROOM_FILTERS,
              game: patch.game,
            },
          };
        }

        return {
          ...previous,
          matchrooms: {
            ...previous.matchrooms,
            ...patch,
          },
        };
      });
    },
    [],
  );

  const updatePlayers = useCallback(
    (patch: Partial<DiscoverFiltersState["players"]>) => {
      setFilters((previous) => {
        if (patch.game && patch.game !== previous.players.game) {
          return {
            ...previous,
            players: {
              ...DEFAULT_PLAYER_FILTERS,
              game: patch.game,
            },
          };
        }

        return {
          ...previous,
          players: {
            ...previous.players,
            ...patch,
          },
        };
      });
    },
    [],
  );

  const handleResetActiveFilters = useCallback(() => {
    setFilters((previous) => {
      if (activeSegment === "matchrooms") {
        return {
          ...previous,
          matchrooms: {
            ...DEFAULT_MATCHROOM_FILTERS,
            game: previous.matchrooms.game,
          },
        };
      }

      if (activeSegment === "players") {
        return {
          ...previous,
          players: {
            ...DEFAULT_PLAYER_FILTERS,
            game: previous.players.game,
          },
        };
      }

      return previous;
    });
  }, [activeSegment]);

  const currentSearchLabel = useMemo(
    () => SEGMENT_LABELS[activeSegment].toLowerCase(),
    [activeSegment],
  );

  return (
    <Screen
      style={styles.screen}
      scroll={false}
      contentStyle={styles.screenContent}
      edges={["top"]}
    >
      <AppHeader
        title="Discover"
        inlineTitle
        rightAction={<View style={styles.headerGhostAction} />}
      />

      <View style={styles.header}>
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <AppIcon name="search" size={20} color={COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder={`Search ${currentSearchLabel}...`}
              placeholderTextColor={COLORS.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 ? (
              <IconButton
                icon="close"
                color={COLORS.muted}
                onPress={() => setSearchQuery("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              />
            ) : null}
          </View>

          <Pressable
            onPress={() => setFilterDrawerOpen(true)}
            style={({ pressed }) => [
              styles.filterButton,
              pressed && styles.filterButtonPressed,
            ]}
          >
            <AppIcon name="filters" size={22} color={COLORS.text} />
            {activeFilterCount > 0 ? (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>
                  {activeFilterCount > 9 ? "9+" : activeFilterCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <SegmentedTabs
          items={SEGMENT_ITEMS}
          value={activeSegment}
          onChange={handleSegmentChange}
          style={styles.segmentTabs}
        />
      </View>

      <Animated.View style={[styles.contentArea, contentEntranceStyle]}>
        {visitedSegments.has("matchrooms") ? (
          <View
            style={[
              styles.segmentPanel,
              activeSegment !== "matchrooms" && styles.segmentPanelHidden,
            ]}
          >
            <DiscoverMatchroomList
              filters={filters.matchrooms}
              searchQuery={searchQuery}
              bottomPadding={bottomPadding}
            />
          </View>
        ) : null}

        {visitedSegments.has("players") ? (
          <View
            style={[
              styles.segmentPanel,
              activeSegment !== "players" && styles.segmentPanelHidden,
            ]}
          >
            <DiscoverPlayerList
              filters={filters.players}
              searchQuery={searchQuery}
              bottomPadding={bottomPadding}
            />
          </View>
        ) : null}

      </Animated.View>

      {activeSegment === "matchrooms" ? (
        <View
          style={[
            styles.fabWrapper,
            { bottom: fabBottom },
          ]}
        >
          <Fab
            onPressIn={() => {
              if (!touchDebugEnabled) return;
              Logger.debug("TouchDebug", "pressIn", {
                tag: `discover_fab_${activeSegment}`,
              });
            }}
            onPress={() => {
              if (touchDebugEnabled) {
                Logger.debug("TouchDebug", "press", {
                  tag: `discover_fab_${activeSegment}`,
                });
              }

                router.push("/matchrooms/create" as any);
            }}
          />
        </View>
      ) : null}

      <DiscoverFilterDrawer
        visible={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        activeSegment={activeSegment}
        filters={filters}
        activeCount={activeFilterCount}
        onReset={handleResetActiveFilters}
        onUpdateMatchrooms={updateMatchrooms}
        onUpdatePlayers={updatePlayers}
      />
    </Screen>
  );
}
