import { HeartPulse } from "lucide-react-native";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import type { Workout } from "@/services/health/types";
import { heartRateRecoveryRating } from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";

/** Heart rate drop one minute after the session's peak. */
export function RecoveryCard({ workout }: { workout: Workout }) {
  const { colors } = useTheme();
  const drop = Math.max(
    0,
    Math.round(workout.heartRate.peak! - workout.heartRate.recovery!),
  );
  const rating = heartRateRecoveryRating(drop);
  return (
    <Card className="flex-row items-center gap-md">
      <HeartPulse color={colors.salmon} size={20} />
      <View className="flex-1 gap-2xs">
        <Text className="type-caption text-text-subtle">
          Heart rate recovery (1 min)
        </Text>
        <Text className="type-subheading text-text tabular-nums">
          −{drop} bpm
          <Text className="type-mono text-text-subtle">
            {"  "}
            {Math.round(workout.heartRate.peak!)} →{" "}
            {Math.round(workout.heartRate.recovery!)}
          </Text>
        </Text>
      </View>
      <View className="px-md py-xs rounded-full border border-primary-border bg-primary-wash">
        <Text className="type-badge text-primary uppercase">{rating}</Text>
      </View>
    </Card>
  );
}
