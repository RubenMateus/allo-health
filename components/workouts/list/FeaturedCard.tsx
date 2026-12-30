import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

import { Sparkline } from "@/components/charts/Sparkline";
import { zoneNames } from "@/components/fitness/fitnessMetrics";
import {
  formatSessionDate,
  openWorkout,
  WorkoutIcon,
  workoutStats,
  type WorkoutStat,
} from "@/components/workouts/workoutUi";
import type { Workout } from "@/services/health/types";
import { workoutZoneMinutes } from "@/services/metrics";
import { workoutKind, workoutTitle } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { formatEnergy } from "@/utils/formatters";

/** The latest session, large, with its key stats. */
export function FeaturedCard({
  workout,
  strain,
  maxHeartRate,
}: {
  workout: Workout;
  strain: number;
  maxHeartRate: number;
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const kind = workoutKind(workout);
  const sparkWidth = Math.min(120, width * 0.3);
  const stats = workoutStats(workout, kind).slice(0, 3);
  const zones = workoutZoneMinutes(workout, maxHeartRate);
  const zoneTotal = zones.reduce((a, b) => a + b, 0);
  const topZone = zoneTotal ? zones.indexOf(Math.max(...zones)) : -1;
  const trace = (workout.heartRateByMinute ?? []).filter((bpm) => bpm > 0);
  const energy =
    workout.activeEnergyKcal === null
      ? null
      : formatEnergy(workout.activeEnergyKcal);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${workoutTitle(workout)}, ${formatSessionDate(workout.startedAt)}. Open details`}
      onPress={() => openWorkout(workout.id)}
      className="rounded-card border border-primary-border bg-surface-elevated-prose p-lg gap-lg active:opacity-80"
    >
      <View className="flex-row items-center gap-md">
        <WorkoutIcon kind={kind} size={44} highlighted />
        <View className="flex-1 gap-2xs">
          <Text className="type-subheading text-text" numberOfLines={1}>
            {workoutTitle(workout)}
          </Text>
          <Text className="type-mono text-text-muted">
            {formatSessionDate(workout.startedAt)}
          </Text>
        </View>
        <ChevronRight color={colors.textSubtle} size={18} />
      </View>
      <View className="flex-row justify-between">
        {stats.map((stat) => (
          <StatColumn key={stat.label} stat={stat} />
        ))}
        <View className="gap-2xs">
          <Text className="type-caption text-text-subtle">Strain</Text>
          <Text className="type-metric-lg text-stress tabular-nums text-[20px]">
            {strain.toFixed(1)}
          </Text>
        </View>
      </View>
      {trace.length > 1 ? (
        <View className="rounded-md bg-surface p-md flex-row items-center gap-md">
          <View className="flex-1 gap-2xs">
            <View className="flex-row items-center gap-xs">
              <View className="w-[6px] h-[6px] rounded-full bg-salmon" />
              <Text className="type-caption text-text" numberOfLines={1}>
                {workout.heartRate.average !== null
                  ? `Avg HR ${Math.round(workout.heartRate.average)} bpm`
                  : "Heart rate"}
                {energy ? ` · ${energy.value} ${energy.unit}` : ""}
              </Text>
            </View>
            {topZone >= 0 ? (
              <Text className="type-mono-small text-text-subtle">
                Mostly {zoneNames[topZone]!.replace("Zone ", "Z")} (
                {Math.round((zones[topZone]! / zoneTotal) * 100)}%)
              </Text>
            ) : null}
          </View>
          <View style={{ width: sparkWidth }}>
            <Sparkline
              values={trace}
              color={colors.primary}
              width={sparkWidth}
              height={36}
              fill={false}
              accessibilityLabel="Heart rate through the session"
            />
          </View>
        </View>
      ) : null}
    </Pressable>
  );
}

function StatColumn({ stat }: { stat: WorkoutStat }) {
  return (
    <View className="gap-2xs">
      <Text className="type-caption text-text-subtle">{stat.label}</Text>
      <Text className="type-metric-lg text-text tabular-nums text-[20px]">
        {stat.value}
        {stat.unit ? (
          <Text className="type-mono text-text-subtle">{stat.unit}</Text>
        ) : null}
      </Text>
    </View>
  );
}
