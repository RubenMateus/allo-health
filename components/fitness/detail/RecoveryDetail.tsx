import { Text } from "react-native";

import { TrendChart } from "@/components/charts/TrendChart";
import {
  DetailLayout,
  DetailSection,
  StatGrid,
  useDetailChartWidth,
} from "@/components/detail/DetailLayout";
import { WorkoutList } from "@/components/fitness/detail/WorkoutList";
import { Card, EmptyState } from "@/components/ui/primitives";
import type { FitnessData } from "@/services/health/fitness";
import type { Workout } from "@/services/health/types";
import { heartRateRecoveryRating } from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDayLabel, formatNumber } from "@/utils/formatters";

/** Heart rate recovery after workouts, with its trend. */
export function RecoveryDetail({ data }: { data: FitnessData }) {
  const { colors } = useTheme();
  const width = useDetailChartWidth();
  const withRecovery = data.workouts.filter(
    (workout) =>
      workout.heartRate.peak !== null && workout.heartRate.recovery !== null,
  );
  const drop = (workout: Workout) =>
    Math.max(
      0,
      Math.round(workout.heartRate.peak! - workout.heartRate.recovery!),
    );
  const latest = withRecovery[0];
  const values = withRecovery.map(drop);
  const average = values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : null;

  return (
    <DetailLayout
      title="Heart rate recovery"
      value={latest ? `${drop(latest)}` : null}
      unit="bpm"
      status={latest ? heartRateRecoveryRating(drop(latest)) : null}
      statusColor={colors.salmon}
      caption={
        latest
          ? `After ${latest.activity.toLowerCase()} on ${formatDayLabel(new Date(latest.endedAt))}`
          : null
      }
    >
      {withRecovery.length ? (
        <>
          <DetailSection title="Last 30 days">
            <Card>
              <TrendChart
                points={[...withRecovery].reverse().map((workout) => ({
                  time: new Date(workout.endedAt).getTime(),
                  value: drop(workout),
                }))}
                color={colors.salmon}
                width={width}
                band={[25, 40]}
                formatValue={(value) => formatNumber(value)}
                accessibilityLabel="Heart rate recovery after each workout"
              />
              <Text className="type-caption text-text-subtle mt-md">
                Shaded: 25–40 bpm, a good one-minute drop.
              </Text>
            </Card>
          </DetailSection>
          <Card>
            <StatGrid
              stats={[
                {
                  label: "Average",
                  value: formatNumber(average ?? 0),
                  unit: "bpm",
                },
                {
                  label: "Best",
                  value: formatNumber(Math.max(...values)),
                  unit: "bpm",
                },
                { label: "Workouts", value: `${values.length}` },
                {
                  label: "Rating",
                  value: heartRateRecoveryRating(Math.round(average ?? 0)),
                },
              ]}
            />
          </Card>
        </>
      ) : (
        <Card>
          <EmptyState
            title="No recovery readings yet"
            detail="Recovery needs heart rate for a minute or two after a workout ends. Keep your watch on as you cool down."
          />
        </Card>
      )}

      <DetailSection title="What this means">
        <Card>
          <Text className="type-body-small text-text-muted">
            How far your heart rate falls in the first minute after a workout. A
            faster drop reflects a stronger parasympathetic response and better
            cardiovascular fitness.
          </Text>
          <Text className="type-body-small mt-md text-text-subtle">
            40 bpm or more is excellent, 25–39 good, 12–24 fair. Under 12 bpm is
            a recognised clinical warning sign worth mentioning to a doctor if
            it persists.
          </Text>
        </Card>
      </DetailSection>

      <WorkoutList
        title="Recent workouts"
        workouts={withRecovery.slice(0, 10)}
        empty=""
        detail={(workout) =>
          `${workout.heartRate.peak} → ${workout.heartRate.recovery} bpm · −${drop(workout)}`
        }
      />
    </DetailLayout>
  );
}
