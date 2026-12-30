import { Text, View } from "react-native";

import { DetailSection } from "@/components/detail/DetailLayout";
import { Card } from "@/components/ui/primitives";
import type { Workout } from "@/services/health/types";
import { cn } from "@/utils/cn";
import { formatDayLabel } from "@/utils/formatters";

/** The sessions behind a fitness metric, newest first. */
export function WorkoutList({
  title,
  workouts,
  empty,
  detail,
}: {
  title: string;
  workouts: Workout[];
  empty: string;
  detail: (workout: Workout) => string;
}) {
  if (!workouts.length && !empty) return null;
  return (
    <DetailSection title={title}>
      <Card className="py-xs">
        {workouts.length ? (
          workouts.map((workout, index) => (
            <View
              key={workout.id}
              className={cn(
                "flex-row items-center justify-between gap-md py-md",
                index > 0 && "border-t-hairline border-t-outline-soft",
              )}
            >
              <View className="flex-1 gap-2xs">
                <Text className="type-subheading text-text text-[15px]">
                  {workout.activity}
                </Text>
                <Text className="type-caption text-text-muted">
                  {detail(workout)}
                </Text>
              </View>
              <Text className="type-mono-small text-text-subtle">
                {formatDayLabel(new Date(workout.startedAt))}
              </Text>
            </View>
          ))
        ) : (
          <Text className="type-caption text-text-muted py-md">{empty}</Text>
        )}
      </Card>
    </DetailSection>
  );
}
