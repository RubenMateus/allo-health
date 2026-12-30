import { Flame } from "lucide-react-native";
import { Text, View } from "react-native";

import { moodColor } from "@/components/journal/moodColor";
import { Card, Hairline, MetricLabel } from "@/components/ui/primitives";
import {
  energyLabels,
  fromDayKey,
  moodLabels,
  type JournalWeekSummary,
} from "@/services/journal";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatDayLabel } from "@/utils/formatters";

/** The last seven days of check-ins with averages and the streak. */
export function WeekCard({
  week,
  today,
}: {
  week: JournalWeekSummary;
  today: string;
}) {
  const { colors, glow } = useTheme();
  return (
    <Card className="gap-lg">
      <View className="flex-row items-start justify-between gap-md">
        <View className="flex-1 gap-2xs">
          <Text className="type-badge text-text-subtle uppercase">
            LAST 7 DAYS
          </Text>
          <Text className="type-heading text-text">
            {week.loggedDays} of 7 days logged
          </Text>
        </View>
        <View className="flex-row items-center gap-xs px-md py-xs rounded-full border border-outline-soft bg-surface-elevated-prose">
          <Flame color={colors.primary} size={14} strokeWidth={2.4} />
          <Text className="type-mono text-primary">
            {week.streak}-day streak
          </Text>
        </View>
      </View>

      <View className="flex-row justify-between">
        {week.days.map((day) => {
          const date = fromDayKey(day.date);
          const isToday = day.date === today;
          return (
            <View
              key={day.date}
              className="items-center gap-sm flex-1"
              accessible
              accessibilityLabel={`${formatDayLabel(date)}: ${
                day.entry
                  ? `mood ${moodLabels[day.entry.mood]}, energy ${energyLabels[day.entry.energy]}`
                  : "no entry"
              }`}
            >
              <Text
                className={cn(
                  "type-caption text-text-subtle",
                  isToday && "text-text",
                )}
              >
                {new Intl.DateTimeFormat(undefined, {
                  weekday: "narrow",
                }).format(date)}
              </Text>
              <View
                className={cn(
                  "w-[34px] h-[34px] rounded-md bg-surface-elevated-prose border border-outline-soft items-center justify-center",
                  isToday && "border-primary-border",
                )}
                style={[
                  day.entry && {
                    backgroundColor: moodColor(colors, day.entry.mood),
                    borderColor: moodColor(colors, day.entry.mood),
                  },
                  day.entry && isToday && glow.recovery,
                ]}
              >
                {day.entry ? (
                  <View className="w-1.5 h-1.5 rounded-full bg-canvas" />
                ) : null}
              </View>
              <Text className="type-mono text-text-muted">
                {day.entry ? day.entry.mood : "-"}
              </Text>
            </View>
          );
        })}
      </View>

      <Hairline />

      <View className="flex-row items-center">
        <WeekStat label="Avg mood" value={week.averageMood} />
        <View className="w-hairline self-stretch bg-outline-soft mx-md" />
        <WeekStat label="Avg energy" value={week.averageEnergy} />
        <View className="w-hairline self-stretch bg-outline-soft mx-md" />
        <View className="flex-1 gap-2xs">
          <Text className="type-metric-lg text-text tabular-nums">
            {week.loggedDays}
          </Text>
          <MetricLabel>Check-ins</MetricLabel>
        </View>
      </View>
    </Card>
  );
}

function WeekStat({ label, value }: { label: string; value: number | null }) {
  return (
    <View className="flex-1 gap-2xs">
      <Text className="type-metric-lg text-text tabular-nums">
        {value === null ? "-" : value.toFixed(1)}
        <Text className="type-mono text-text-subtle">/5</Text>
      </Text>
      <MetricLabel>{label}</MetricLabel>
    </View>
  );
}
