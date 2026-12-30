import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import {
  formatSessionDate,
  openWorkout,
  StrainPill,
  WorkoutIcon,
  workoutStats,
} from "@/components/workouts/workoutUi";
import type { Workout } from "@/services/health/types";
import { workoutKind, workoutTitle } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";

/** One earlier session in the list. */
export function SessionCard({
  workout,
  strain,
}: {
  workout: Workout;
  strain: number;
}) {
  const { colors } = useTheme();
  const kind = workoutKind(workout);
  const stats = workoutStats(workout, kind).slice(0, 4);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${workoutTitle(workout)}, ${formatSessionDate(workout.startedAt)}, strain ${strain.toFixed(1)}. Open details`}
      onPress={() => openWorkout(workout.id)}
      className="rounded-card border border-outline-soft bg-surface-prose p-lg gap-md active:opacity-80"
    >
      <View className="flex-row items-center gap-md">
        <WorkoutIcon kind={kind} />
        <View className="flex-1 gap-2xs">
          <Text className="type-subheading text-text" numberOfLines={1}>
            {workoutTitle(workout)}
          </Text>
          <Text className="type-mono text-text-muted">
            {formatSessionDate(workout.startedAt)}
          </Text>
        </View>
        <StrainPill strain={strain} />
      </View>
      <View className="flex-row flex-wrap items-center gap-x-sm gap-y-2xs pt-md border-t-hairline border-t-outline-soft">
        {stats.map((stat, index) => (
          <View key={stat.label} className="flex-row items-center gap-sm">
            {index > 0 ? (
              <View className="w-[3px] h-[3px] rounded-full bg-text-subtle" />
            ) : null}
            <Text className="type-mono text-text tabular-nums">
              {stat.value}
              {stat.unit ? (
                <Text className="text-text-subtle"> {stat.unit}</Text>
              ) : null}
            </Text>
          </View>
        ))}
        <View className="flex-1" />
        <ChevronRight color={colors.textSubtle} size={16} />
      </View>
    </Pressable>
  );
}
