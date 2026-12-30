import * as Haptics from "expo-haptics";
import { ChevronDown, ChevronUp, ListOrdered } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/ui/primitives";
import { CardTitle } from "@/components/workouts/detail/CardTitle";
import { splitPace, type WorkoutSplit } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { distanceUnit, formatNumber, formatPace } from "@/utils/formatters";

const VISIBLE_SPLITS = 5;

export function SplitsCard({ splits }: { splits: WorkoutSplit[] }) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const paces = splits.map((split) => splitPace(split, distanceUnit.meters));
  const fastest = Math.min(...paces);
  const slowest = Math.max(...paces);
  const visible = expanded ? splits : splits.slice(0, VISIBLE_SPLITS);
  const unit = distanceUnit.label === "km" ? "Kilometer" : "Mile";
  return (
    <Card className="gap-md">
      <CardTitle
        icon={<ListOrdered color={colors.primary} size={18} />}
        title={`${unit} splits`}
        trailing={
          <Text className="type-mono text-text-subtle">
            {splits.length} splits
          </Text>
        }
      />
      <View className="gap-2xs">
        {visible.map((split, index) => {
          const pace = paces[index]!;
          const previous = index > 0 ? paces[index - 1]! : null;
          const delta = previous === null ? null : Math.round(pace - previous);
          // Faster splits draw longer bars.
          const share =
            slowest === fastest
              ? 1
              : 0.35 + 0.65 * ((slowest - pace) / (slowest - fastest));
          return (
            <View
              key={split.index}
              className="flex-row items-center gap-md py-xs"
              accessible
              accessibilityLabel={`${distanceUnit.label} ${split.index}${split.complete ? "" : ", partial"}: ${formatPace(pace)} per ${distanceUnit.label}${split.heartRate ? `, ${split.heartRate} bpm` : ""}`}
            >
              <Text className="type-mono text-text-subtle w-10">
                {split.complete
                  ? `${split.index}`
                  : formatNumber(split.meters / distanceUnit.meters, 2)}
              </Text>
              <Text className="type-mono text-text tabular-nums w-12">
                {formatPace(pace)}
              </Text>
              <View className="flex-1 h-2 rounded-full bg-track overflow-hidden">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${share * 100}%`,
                    backgroundColor:
                      pace === fastest ? colors.primary : colors.primaryBorder,
                  }}
                />
              </View>
              <Text
                className={cn(
                  "type-mono-small tabular-nums w-10 text-right",
                  delta === null || delta === 0
                    ? "text-text-subtle"
                    : delta < 0
                      ? "text-primary"
                      : "text-stress",
                )}
              >
                {delta === null
                  ? ""
                  : delta === 0
                    ? "0s"
                    : `${delta > 0 ? "+" : "−"}${Math.abs(delta)}s`}
              </Text>
              <Text className="type-mono-small text-text-muted tabular-nums w-12 text-right">
                {split.heartRate ? `${split.heartRate} bpm` : "--"}
              </Text>
            </View>
          );
        })}
      </View>
      {splits.length > VISIBLE_SPLITS ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void Haptics.selectionAsync();
            setExpanded((value) => !value);
          }}
          className="flex-row items-center justify-center gap-xs min-h-[40px] active:opacity-70"
        >
          <Text className="type-caption text-text-muted">
            {expanded
              ? "Show fewer splits"
              : `Show ${splits.length - VISIBLE_SPLITS} more ${splits.length - VISIBLE_SPLITS === 1 ? "split" : "splits"}`}
          </Text>
          {expanded ? (
            <ChevronUp color={colors.textMuted} size={14} />
          ) : (
            <ChevronDown color={colors.textMuted} size={14} />
          )}
        </Pressable>
      ) : null}
      <Text className="type-mono-small text-text-subtle">
        Pace per {distanceUnit.label}, change against the previous split, and
        average heart rate.
      </Text>
    </Card>
  );
}
