import { Zap } from "lucide-react-native";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import type { Workout } from "@/services/health/types";
import { trainingWeek } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatDuration } from "@/utils/formatters";

const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/** This week's sessions and strain, one column per day. */
export function WeekCard({
  workouts,
  profile,
}: {
  workouts: Workout[];
  profile: { restingHeartRate: number; maxHeartRate: number };
}) {
  const { colors } = useTheme();
  const week = trainingWeek(workouts, profile, new Date());
  return (
    <Card>
      <View className="flex-row items-start gap-md">
        <View className="flex-1 gap-2xs">
          <Text className="type-badge text-text-subtle uppercase">
            This week&apos;s training load
          </Text>
          <Text className="type-heading text-text">
            {week.sessions} {week.sessions === 1 ? "session" : "sessions"}
            {week.minutes > 0 ? ` · ${formatDuration(week.minutes)}` : ""}
          </Text>
        </View>
        <View className="flex-row items-center gap-2xs px-md py-xs rounded-md border border-primary-border bg-primary-wash">
          <Zap color={colors.primary} size={13} />
          <Text className="type-mono text-primary tabular-nums">
            {week.strain.toFixed(1)} strain
          </Text>
        </View>
      </View>
      <View
        className="flex-row justify-between mt-lg"
        accessible
        accessibilityLabel={`Strain by day this week: ${week.days
          .map(
            (day, index) =>
              `${WEEKDAY_LETTERS[index]} ${day.sessions ? day.strain.toFixed(1) : "rest"}`,
          )
          .join(", ")}`}
      >
        {week.days.map((day, index) => (
          <View key={day.date} className="items-center gap-xs">
            <Text
              className={cn(
                "type-caption",
                day.isToday ? "text-primary" : "text-text-subtle",
              )}
            >
              {WEEKDAY_LETTERS[index]}
            </Text>
            <View
              className={cn(
                "w-9 h-9 rounded-md items-center justify-center gap-[3px] border",
                day.isToday
                  ? "bg-primary-wash border-primary"
                  : "bg-surface border-outline-soft",
                day.isFuture && "opacity-50",
              )}
            >
              {day.sessions === 0 ? (
                <View className="w-[4px] h-[4px] rounded-full bg-track" />
              ) : (
                Array.from({ length: Math.min(day.sessions, 3) }, (_, dot) => (
                  <View
                    key={dot}
                    className="w-[6px] h-[6px] rounded-full bg-primary"
                  />
                ))
              )}
            </View>
            <Text
              className={cn(
                "type-mono-small tabular-nums",
                day.isToday ? "text-primary" : "text-text-muted",
              )}
            >
              {day.sessions ? day.strain.toFixed(1) : "–"}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
