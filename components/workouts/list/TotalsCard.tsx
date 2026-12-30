import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import { type WorkoutStat } from "@/components/workouts/workoutUi";
import type { Workout } from "@/services/health/types";
import { totalWorkouts } from "@/services/metrics/workouts";
import {
  formatDistance,
  formatDuration,
  formatEnergy,
} from "@/utils/formatters";

/** Totals for the sessions shown. */
export function TotalsCard({ workouts }: { workouts: Workout[] }) {
  const totals = totalWorkouts(workouts);
  const distance = formatDistance(totals.distanceMeters, 1);
  const energy = formatEnergy(totals.energyKcal);
  const stats: WorkoutStat[] = [
    { label: "Sessions", value: `${totals.sessions}` },
    { label: "Time", value: formatDuration(totals.minutes) },
    ...(totals.distanceMeters > 0
      ? [{ label: "Distance", value: distance.value, unit: distance.unit }]
      : []),
    { label: "Active energy", value: energy.value, unit: energy.unit },
  ];
  return (
    <Card>
      <Text className="type-badge text-text-subtle uppercase">
        30-day total
      </Text>
      <View className="flex-row justify-between mt-md">
        {stats.map((stat) => (
          <View key={stat.label} className="gap-2xs">
            <Text className="type-caption text-text-subtle">{stat.label}</Text>
            <Text className="type-subheading text-text tabular-nums">
              {stat.value}
              {stat.unit ? (
                <Text className="type-mono text-text-subtle"> {stat.unit}</Text>
              ) : null}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
