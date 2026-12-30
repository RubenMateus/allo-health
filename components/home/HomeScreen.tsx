import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight, HeartPulse, RotateCw } from "lucide-react-native";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

import { TabHeader } from "@/components/navigation/TabHeader";
import { useHealthConnectSheet } from "@/components/permissions/useHealthConnectSheet";
import { Card, EmptyState, Screen } from "@/components/ui/primitives";
import { DayStrip } from "@/components/day/DayStrip";
import { CoachingSection } from "@/components/home/CoachingSection";
import { DailyReadinessSection } from "@/components/home/DailyReadinessSection";
import { DashboardSkeleton } from "@/components/home/DashboardSkeleton";
import { NutritionGlucoseSection } from "@/components/home/NutritionGlucoseSection";
import { StressEnergySection } from "@/components/home/StressEnergySection";
import { useDayDashboard } from "@/hooks/useHealthDashboard";
import type { DashboardData } from "@/services/health/dashboard";
import { forgetRecentSignals } from "@/services/health/signalHistory";
import { fromDayKey } from "@/services/journal";
import { useIsToday, useSelectedDayKey } from "@/stores/dayStore";
import { useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/theme/tokens";

export function HomeScreen() {
  const { colors } = useTheme();
  const dimensions = useWindowDimensions();
  const queryClient = useQueryClient();
  const { data, isLoading, isFetching, isError, refetch } = useDayDashboard();
  const isToday = useIsToday();
  const selectedDayKey = useSelectedDayKey();
  const healthSheet = useHealthConnectSheet();
  const { permissionState, permissionMessage } = healthSheet;

  const chartWidth = Math.max(220, dimensions.width - 80);
  const ringSize = Math.min(
    102,
    Math.floor(
      (dimensions.width -
        spacing.margin * 2 -
        spacing.lg * 2 -
        spacing.md * 2) /
        3,
    ),
  );

  return (
    <>
      <Screen
        refreshing={isFetching}
        onRefresh={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          forgetRecentSignals();
          void refetch();
          // The last finished days, for watches that sync late.
          void queryClient.invalidateQueries({ queryKey: ["score-history"] });
        }}
      >
        <TabHeader
          section="Daily systems"
          onConnectPress={healthSheet.open}
          date={fromDayKey(selectedDayKey)}
        />
        <DayStrip />

        {permissionState === "unrequested" ||
        permissionState === "denied" ||
        permissionState === "partial" ? (
          <Pressable
            accessibilityRole="button"
            onPress={healthSheet.open}
            className="min-h-[42px] px-md mb-lg rounded-md border border-stress-border bg-stress-wash flex-row items-center gap-sm"
          >
            <View className="w-1.5 h-1.5 rounded-full bg-stress" />
            <Text className="type-caption text-text flex-1">
              {permissionMessage ??
                (permissionState === "partial"
                  ? "Limited health data access"
                  : "Showing sample data / connect health data")}
            </Text>
            <ChevronRight color={colors.stress} size={16} />
          </Pressable>
        ) : null}

        {isLoading && !data ? (
          <DashboardSkeleton />
        ) : isError || !data ? (
          <Card>
            <EmptyState
              title="Telemetry unavailable"
              detail={`We couldn't load ${isToday ? "today's" : "that day's"} health data.`}
            />
            <PrimaryAction label="Try again" onPress={() => void refetch()} />
          </Card>
        ) : (
          <DashboardSections
            data={data}
            isToday={isToday}
            ringSize={ringSize}
            chartWidth={chartWidth}
          />
        )}
      </Screen>
      {healthSheet.sheet}
    </>
  );
}

function DashboardSections({
  data,
  isToday,
  ringSize,
  chartWidth,
}: {
  data: DashboardData;
  isToday: boolean;
  ringSize: number;
  chartWidth: number;
}) {
  const { colors } = useTheme();
  return (
    <View className="gap-2xl">
      <DailyReadinessSection
        data={data}
        isToday={isToday}
        ringSize={ringSize}
      />
      {isToday ? <CoachingSection data={data} /> : null}
      <StressEnergySection
        data={data}
        isToday={isToday}
        chartWidth={chartWidth}
      />
      <NutritionGlucoseSection
        data={data}
        isToday={isToday}
        chartWidth={chartWidth}
      />

      <View className="flex-row items-center justify-center gap-sm py-sm">
        <HeartPulse color={colors.textSubtle} size={14} />
        <Text className="type-caption text-text-subtle">
          Personal estimates from on-device signals. Not medical output.
        </Text>
      </View>
    </View>
  );
}

function PrimaryAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[48px] rounded-full bg-primary-bright flex-row items-center justify-center gap-sm"
    >
      <RotateCw color={colors.canvas} size={16} />
      <Text className="type-subheading text-canvas">{label}</Text>
    </Pressable>
  );
}
