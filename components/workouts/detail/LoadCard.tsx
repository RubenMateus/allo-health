import { Zap } from "lucide-react-native";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import { CardTitle } from "@/components/workouts/detail/CardTitle";
import type { FitnessData } from "@/services/health/fitness";
import type { Workout } from "@/services/health/types";
import { calculateTrainingLoad, dayKey } from "@/services/metrics";
import { trainingWeek } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/formatters";

export function LoadCard({
  workout,
  data,
}: {
  workout: Workout;
  data: FitnessData;
}) {
  const { colors } = useTheme();
  const profile = {
    restingHeartRate: data.restingHeartRate,
    maxHeartRate: data.maxHeartRate,
  };
  const load = calculateTrainingLoad(workout, profile);
  const muscular = workout.category === "strength";
  // Share of the load from this workout's calendar week (Monday to Sunday).
  const week = trainingWeek(
    data.workouts,
    profile,
    new Date(workout.startedAt),
  );
  const weekDates = new Set(week.days.map((day) => day.date));
  const weekWorkouts = data.workouts.filter((item) =>
    weekDates.has(dayKey(new Date(item.startedAt))),
  );
  const weekLoad = weekWorkouts.reduce(
    (total, item) => total + calculateTrainingLoad(item, profile),
    0,
  );
  const share = weekLoad > 0 ? Math.round((load / weekLoad) * 100) : null;
  return (
    <Card className="gap-md">
      <CardTitle
        icon={<Zap color={muscular ? colors.fat : colors.primary} size={18} />}
        title="Training load"
        trailing={
          <Text
            className={cn(
              "type-badge uppercase",
              muscular ? "text-fat" : "text-primary",
            )}
          >
            {muscular ? "Muscular" : "Cardio"}
          </Text>
        }
      />
      <View className="flex-row items-baseline gap-sm">
        <Text className="type-metric-xl text-text tabular-nums">
          {formatNumber(load)}
        </Text>
        <Text className="type-mono text-text-subtle">load</Text>
      </View>
      {share !== null ? (
        <View className="gap-xs">
          <View className="h-2 rounded-full bg-track overflow-hidden">
            <View
              className={cn(
                "h-full rounded-full",
                muscular ? "bg-fat" : "bg-primary",
              )}
              style={{ width: `${share}%` }}
            />
          </View>
          <Text className="type-mono-small text-text-subtle">
            {share}% of that week&apos;s training load. Counts toward your{" "}
            {muscular ? "muscular" : "cardio"} load on the Fitness tab.
          </Text>
        </View>
      ) : null}
    </Card>
  );
}
