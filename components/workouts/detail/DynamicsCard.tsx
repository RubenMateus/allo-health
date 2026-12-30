import { Gauge } from "lucide-react-native";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import { CardTitle } from "@/components/workouts/detail/CardTitle";
import type { RunDynamics } from "@/services/health/types";
import { useTheme } from "@/theme/ThemeProvider";
import { formatNumber } from "@/utils/formatters";

export function hasDynamics(dynamics: RunDynamics) {
  return Object.values(dynamics).some((value) => value !== null);
}

export function DynamicsCard({ dynamics }: { dynamics: RunDynamics }) {
  const { colors } = useTheme();
  const rows: { label: string; value: string; unit: string }[] = [];
  if (dynamics.strideLengthMeters !== null)
    rows.push({
      label: "Stride length",
      value: formatNumber(dynamics.strideLengthMeters, 2),
      unit: "m",
    });
  if (dynamics.verticalOscillationCm !== null)
    rows.push({
      label: "Vertical oscillation",
      value: formatNumber(dynamics.verticalOscillationCm, 1),
      unit: "cm",
    });
  if (dynamics.groundContactMs !== null)
    rows.push({
      label: "Ground contact time",
      value: formatNumber(dynamics.groundContactMs),
      unit: "ms",
    });
  // 170–180 spm is the commonly cited efficient range for distance running.
  const cadenceShare =
    dynamics.cadence === null
      ? 0
      : Math.min(1, Math.max(0, (dynamics.cadence - 130) / 60));
  return (
    <Card className="gap-md">
      <CardTitle
        icon={<Gauge color={colors.primary} size={18} />}
        title="Run dynamics"
      />
      {dynamics.cadence !== null ? (
        <View className="rounded-md border border-outline-soft bg-surface p-md gap-sm">
          <Text className="type-caption text-text-subtle">Cadence</Text>
          <Text className="type-metric-lg text-text tabular-nums">
            {dynamics.cadence}
            <Text className="type-mono text-text-subtle"> spm</Text>
          </Text>
          <View className="h-1.5 rounded-full bg-track overflow-hidden">
            <View
              className="h-full rounded-full bg-primary"
              style={{ width: `${cadenceShare * 100}%` }}
            />
          </View>
        </View>
      ) : null}
      {rows.map((row) => (
        <View
          key={row.label}
          className="flex-row items-baseline justify-between py-xs border-b-hairline border-b-outline-soft"
        >
          <Text className="type-body-small text-text-muted">{row.label}</Text>
          <Text className="type-mono text-text tabular-nums">
            {row.value}
            <Text className="text-text-subtle"> {row.unit}</Text>
          </Text>
        </View>
      ))}
    </Card>
  );
}
