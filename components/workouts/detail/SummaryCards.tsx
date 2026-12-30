import { Timer, Zap } from "lucide-react-native";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import { paceOrSpeed, type WorkoutStat } from "@/components/workouts/workoutUi";
import type { Workout, WorkoutDetails } from "@/services/health/types";
import { workoutMinutes } from "@/services/metrics";
import { workoutKind } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import {
  formatDistance,
  formatDuration,
  formatElapsed,
  formatElevation,
  formatEnergy,
} from "@/utils/formatters";

/** Distance (or duration) and strain, side by side. */
export function HeroCards({
  workout,
  strain,
}: {
  workout: Workout;
  strain: number;
}) {
  const { colors } = useTheme();
  const distance =
    workout.distanceMeters && workout.distanceMeters >= 100
      ? formatDistance(workout.distanceMeters)
      : null;
  return (
    <View className="flex-row gap-gutter">
      <Card className="flex-1 gap-sm">
        <View className="flex-row items-center gap-xs">
          <Timer color={colors.primary} size={14} />
          <Text className="type-badge text-primary uppercase">
            {distance ? "Distance" : "Duration"}
          </Text>
        </View>
        <Text className="type-display text-text tabular-nums">
          {distance ? distance.value : formatDuration(workoutMinutes(workout))}
          {distance ? (
            <Text className="type-mono text-text-subtle"> {distance.unit}</Text>
          ) : null}
        </Text>
      </Card>
      <Card className="flex-1 gap-sm">
        <View className="flex-row items-center gap-xs">
          <Zap color={colors.stress} size={14} />
          <Text className="type-badge text-stress uppercase">Strain</Text>
        </View>
        <Text
          className="type-display tabular-nums"
          style={{ color: colors.strainEnd }}
        >
          {strain.toFixed(1)}
        </Text>
        <Text className="type-mono-small text-text-subtle">of 21</Text>
      </Card>
    </View>
  );
}

/** Time, pace or speed, energy and elevation (or heart rate) in one row. */
export function StatStrip({
  workout,
  kind,
  details,
}: {
  workout: Workout;
  kind: ReturnType<typeof workoutKind>;
  details: WorkoutDetails | null;
}) {
  const stats: WorkoutStat[] = [
    {
      label: "Time",
      value: formatElapsed(workoutMinutes(workout) * 60),
    },
  ];
  const pace = paceOrSpeed(workout, kind);
  if (pace)
    stats.push({
      ...pace,
      label: pace.label === "Avg pace" ? "Pace" : "Speed",
    });
  if (workout.activeEnergyKcal !== null) {
    const energy = formatEnergy(workout.activeEnergyKcal);
    stats.push({ label: "Active", value: energy.value, unit: energy.unit });
  }
  if (details?.elevationGainMeters) {
    const elevation = formatElevation(details.elevationGainMeters);
    stats.push({
      label: "Elev gain",
      value: `+${elevation.value}`,
      unit: elevation.unit,
    });
  } else if (workout.heartRate.average !== null) {
    stats.push({
      label: "Avg HR",
      value: `${Math.round(workout.heartRate.average)}`,
      unit: "bpm",
    });
  }
  return (
    <View className="flex-row gap-sm">
      {stats.map((stat) => (
        <View
          key={stat.label}
          className="flex-1 rounded-md border border-outline-soft bg-surface-prose p-sm gap-2xs"
        >
          <Text className="type-caption text-text-subtle" numberOfLines={1}>
            {stat.label}
          </Text>
          <Text
            className="type-mono text-text tabular-nums"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {stat.value}
            {stat.unit ? (
              <Text className="text-text-subtle"> {stat.unit}</Text>
            ) : null}
          </Text>
        </View>
      ))}
    </View>
  );
}
