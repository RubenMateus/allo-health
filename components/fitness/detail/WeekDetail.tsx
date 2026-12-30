import { Text, View } from "react-native";

import { BarChart } from "@/components/charts/BarChart";
import { WeekCompareChart } from "@/components/charts/WeekCompareChart";
import {
  DetailLayout,
  DetailSection,
  useDetailChartWidth,
} from "@/components/detail/DetailLayout";
import { fitnessMetricTitles } from "@/components/fitness/fitnessMetrics";
import { Card, EmptyState } from "@/components/ui/primitives";
import type { FitnessData } from "@/services/health/fitness";
import { type WeekComparison } from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatDuration, formatEnergy } from "@/utils/formatters";

/** Active duration or active energy, this week against last week. */
export function WeekDetail({
  metric,
  data,
}: {
  metric: "active-duration" | "active-energy";
  data: FitnessData;
}) {
  const { colors } = useTheme();
  const width = useDetailChartWidth();
  const energy = metric === "active-energy";
  const week: WeekComparison = energy ? data.activeEnergy : data.activeMinutes;
  const format = (value: number) => {
    if (!energy) return { value: formatDuration(value), unit: undefined };
    const formatted = formatEnergy(value);
    return { value: formatted.value, unit: formatted.unit };
  };
  const change = week.total - week.previousTotal;
  const accent = energy ? colors.stress : colors.blue;
  const weeks = [3, 2, 1, 0].map((weeksAgo) => {
    const slice = data.days.slice(
      data.days.length - 7 * (weeksAgo + 1),
      data.days.length - 7 * weeksAgo,
    );
    return {
      value: slice.reduce(
        (total, day) => total + (energy ? day.energyKcal : day.minutes),
        0,
      ),
      label:
        weeksAgo === 0
          ? "This wk"
          : weeksAgo === 1
            ? "Last wk"
            : `${weeksAgo}w ago`,
    };
  });
  const total = format(week.total);

  return (
    <DetailLayout
      title={fitnessMetricTitles[metric]}
      value={total.value}
      unit={total.unit}
      status={
        week.previousTotal
          ? `${change >= 0 ? "+" : "−"}${format(Math.abs(change)).value} vs last week`
          : null
      }
      statusColor={change >= 0 ? colors.primary : colors.textMuted}
      caption="Workouts in the last 7 days"
    >
      <DetailSection title="This week vs last week">
        <Card>
          <WeekCompareChart
            current={week.current}
            previous={week.previous}
            width={width}
            height={150}
            color={accent}
            accessibilityLabel={`${fitnessMetricTitles[metric]} this week against last week`}
          />
          <View className="flex-row items-center gap-sm mt-md">
            <View
              className="w-3 h-[3px] rounded-full"
              style={{ backgroundColor: accent }}
            />
            <Text className="type-caption text-text-muted mr-md">
              This week
            </Text>
            <View className="w-3 h-[3px] rounded-full bg-text-subtle" />
            <Text className="type-caption text-text-muted mr-md">
              Last week
            </Text>
          </View>
        </Card>
      </DetailSection>

      <DetailSection title="Last 4 weeks">
        <Card>
          <BarChart
            bars={weeks.map((entry, index) => ({
              value: entry.value,
              label: entry.label,
              color: index === 3 ? accent : colors.textSubtle,
            }))}
            width={width}
            height={110}
            color={accent}
            accessibilityLabel={`${fitnessMetricTitles[metric]} per week for 4 weeks`}
          />
        </Card>
      </DetailSection>

      <DetailSection title="By activity">
        {data.weekActivities.length ? (
          <Card className="py-xs">
            {data.weekActivities.map((entry, index) => {
              const value = energy
                ? `${formatEnergy(entry.energyKcal).value} ${formatEnergy(entry.energyKcal).unit}`
                : formatDuration(entry.minutes);
              return (
                <View
                  key={entry.activity}
                  className={cn(
                    "flex-row items-center justify-between gap-md py-md",
                    index > 0 && "border-t-hairline border-t-outline-soft",
                  )}
                >
                  <View className="flex-1 gap-2xs">
                    <Text className="type-subheading text-text text-[15px]">
                      {entry.activity}
                    </Text>
                    <Text className="type-caption text-text-muted">
                      {entry.sessions}{" "}
                      {entry.sessions === 1 ? "session" : "sessions"}
                    </Text>
                  </View>
                  <Text className="type-mono text-text tabular-nums">
                    {value}
                  </Text>
                </View>
              );
            })}
          </Card>
        ) : (
          <Card>
            <EmptyState
              title="No workouts this week"
              detail="Workouts from the last 7 days will be broken down here."
            />
          </Card>
        )}
      </DetailSection>

      <Text className="type-caption text-text-subtle text-center">
        {energy
          ? "Energy burned during recorded workouts, not your whole day."
          : "Time spent in recorded workouts."}
      </Text>
    </DetailLayout>
  );
}
