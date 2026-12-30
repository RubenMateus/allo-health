import { Text, View } from "react-native";

import { DetailLayout, DetailSection } from "@/components/detail/DetailLayout";
import { Card, EmptyState } from "@/components/ui/primitives";
import type { FitnessData } from "@/services/health/fitness";
import { useTheme } from "@/theme/ThemeProvider";

/** How cardio time splits between low and high intensity. */
export function FocusDetail({ data }: { data: FitnessData }) {
  const { colors } = useTheme();
  const focus = data.cardioFocus;
  const rows = focus
    ? [
        {
          label: "Low aerobic",
          value: focus.aerobic,
          color: colors.primary,
          detail:
            "Below 70% of heart rate reserve. Builds your aerobic base and recovers well.",
        },
        {
          label: "High aerobic",
          value: focus.threshold,
          color: colors.sleep,
          detail:
            "70–85% of reserve. Tempo and threshold work that lifts sustainable pace.",
        },
        {
          label: "Anaerobic",
          value: focus.anaerobic,
          color: colors.salmon,
          detail:
            "Above 85% of reserve. Short, hard efforts that build top-end speed.",
        },
      ]
    : [];
  const top = [...rows].sort((a, b) => b.value - a.value)[0];

  return (
    <DetailLayout
      title="Cardio focus"
      value={top ? `${top.value}%` : null}
      status={top?.label}
      statusColor={top?.color}
      caption="Cardio minutes, last 30 days"
    >
      {rows.length ? (
        <Card>
          <View className="gap-lg">
            {rows.map((row) => (
              <View key={row.label} className="gap-xs">
                <View className="flex-row justify-between items-baseline">
                  <Text className="type-subheading text-text text-[15px]">
                    {row.label}
                  </Text>
                  <Text
                    className="type-mono text-text tabular-nums"
                    style={{ color: row.color }}
                  >
                    {row.value}%
                  </Text>
                </View>
                <View className="h-2 rounded-full overflow-hidden bg-track">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(row.value, 2)}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </View>
                <Text className="type-caption text-text-muted">
                  {row.detail}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <Card>
          <EmptyState
            title="No cardio with heart rate"
            detail="Cardio workouts with heart rate from the last 30 days will be split by intensity here."
          />
        </Card>
      )}
      <DetailSection title="What this means">
        <Card>
          <Text className="type-body-small text-text-muted">
            Each cardio session counts towards one band by its average heart
            rate, as a share of your heart rate reserve (between resting and
            maximum). Most endurance plans put about 80% of time in low aerobic
            work.
          </Text>
        </Card>
      </DetailSection>
    </DetailLayout>
  );
}
