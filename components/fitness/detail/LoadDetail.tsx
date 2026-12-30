import { Text } from "react-native";

import { BarChart } from "@/components/charts/BarChart";
import {
  DetailLayout,
  DetailSection,
  StatGrid,
  useDetailChartWidth,
} from "@/components/detail/DetailLayout";
import { WorkoutList } from "@/components/fitness/detail/WorkoutList";
import {
  fitnessMetricTitles,
  gaugeStatus,
} from "@/components/fitness/fitnessMetrics";
import { Card } from "@/components/ui/primitives";
import type { FitnessData } from "@/services/health/fitness";
import { dayKey, workoutMinutes } from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDay, formatDuration, formatNumber } from "@/utils/formatters";

/** Cardio or muscular load: this week against the usual range, and the sessions behind it. */
export function LoadDetail({
  metric,
  data,
}: {
  metric: "cardio-load" | "muscular-load";
  data: FitnessData;
}) {
  const { colors } = useTheme();
  const width = useDetailChartWidth();
  const cardio = metric === "cardio-load";
  const gauge = cardio ? data.cardioGauge : data.muscularGauge;
  const loads = cardio ? data.cardioLoads : data.muscularLoads;
  const status = gaugeStatus(gauge, colors);
  const previousWeek = loads.slice(-14, -7).reduce((a, b) => a + b, 0);
  // Anchor on the data's last day rather than the clock, so the page is stable.
  const end = new Date(`${data.rangeEnd}T00:00:00`);
  const start = new Date(end);
  start.setDate(end.getDate() - 6);
  const workouts = data.workouts.filter(
    (workout) =>
      (workout.category === "strength") !== cardio &&
      new Date(workout.startedAt) >= start,
  );
  const dayLabels = loads.map((_, index) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (loads.length - 1 - index));
    return index === 0 || index === loads.length - 1 || index === 13
      ? formatDay(dayKey(date))
      : undefined;
  });

  return (
    <DetailLayout
      title={fitnessMetricTitles[metric]}
      value={formatNumber(gauge.value)}
      unit="load"
      status={status.label}
      statusColor={status.color}
      caption="Last 7 days"
    >
      <DetailSection title="Daily load, last 4 weeks">
        <Card>
          <BarChart
            bars={loads.map((load, index) => ({
              value: load,
              label: dayLabels[index],
              color: index >= loads.length - 7 ? undefined : colors.textSubtle,
            }))}
            width={width}
            height={140}
            color={cardio ? colors.primary : colors.fat}
            accessibilityLabel={`Daily ${cardio ? "cardio" : "strength"} load over 28 days`}
          />
          <Text className="type-caption text-text-subtle mt-md">
            The last 7 days are highlighted.
          </Text>
        </Card>
      </DetailSection>

      <Card>
        <StatGrid
          stats={[
            { label: "Last 7 days", value: formatNumber(gauge.value) },
            {
              label: "Optimal",
              value: gauge.optimal
                ? `${formatNumber(gauge.optimal[0])}–${formatNumber(gauge.optimal[1])}`
                : "—",
            },
            {
              label: "4-week average",
              value: formatNumber(gauge.chronicWeekly),
              unit: "/ wk",
            },
            { label: "Week before", value: formatNumber(previousWeek) },
          ]}
        />
      </Card>

      <DetailSection title="What this means">
        <Card>
          <Text className="type-body-small text-text-muted">
            {cardio
              ? "Cardio load adds up every cardio and mixed session, weighting each minute by how hard your heart was working (heart rate reserve, Banister TRIMP)."
              : "Muscular load estimates strain from strength sessions, from their duration and heart rate. Health apps don't record sets, reps or weight lifted, so this tracks how much and how hard you train rather than volume."}
          </Text>
          <Text className="type-body-small mt-md text-text-subtle">
            The optimal range is 0.8 to 1.3 times your average week over the
            last 4 weeks. Staying inside it builds fitness steadily; a jump
            above it raises injury and overtraining risk.
          </Text>
        </Card>
      </DetailSection>

      <WorkoutList
        title="Sessions this week"
        workouts={workouts}
        empty={`No ${cardio ? "cardio" : "strength"} sessions in the last 7 days.`}
        detail={(workout) =>
          workout.heartRate.average === null
            ? formatDuration(workoutMinutes(workout))
            : `${formatDuration(workoutMinutes(workout))} · ${workout.heartRate.average} bpm avg`
        }
      />
    </DetailLayout>
  );
}
