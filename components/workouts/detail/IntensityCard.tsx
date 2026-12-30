import { HeartPulse } from "lucide-react-native";
import { useId, useMemo } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";

import { zoneColors } from "@/components/fitness/fitnessMetrics";
import { Card } from "@/components/ui/primitives";
import { CardTitle } from "@/components/workouts/detail/CardTitle";
import type { Workout } from "@/services/health/types";
import {
  workoutMinutes,
  workoutZoneMinutes,
  ZONE_FLOORS,
} from "@/services/metrics";
import { workoutMaxHeartRate } from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";

const ZONE_SHORT = ["Z1", "Z2", "Z3", "Z4", "Z5"];
const ZONE_LABELS = ["Recovery", "Endurance", "Tempo", "Threshold", "Max"];

/** The heart rate trace with time in each zone. */
export function IntensityCard({
  workout,
  maxHeartRate,
}: {
  workout: Workout;
  maxHeartRate: number;
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = width - 64;
  const trace = workout.heartRateByMinute ?? [];
  const peak = workoutMaxHeartRate(workout);
  const zones = workoutZoneMinutes(workout, maxHeartRate);
  const total = zones.reduce((a, b) => a + b, 0);
  const top = total ? zones.indexOf(Math.max(...zones)) : -1;
  const palette = zoneColors(colors);
  if (workout.heartRate.average === null && !trace.some((bpm) => bpm > 0))
    return null;

  return (
    <Card className="gap-lg">
      <CardTitle
        icon={<HeartPulse color={colors.salmon} size={18} />}
        title="Heart rate"
        trailing={
          <View className="flex-row gap-xs">
            {workout.heartRate.average !== null ? (
              <Chip label={`Avg ${Math.round(workout.heartRate.average)}`} />
            ) : null}
            {peak !== null ? <Chip label={`Max ${peak}`} tone="hot" /> : null}
          </View>
        }
      />
      {trace.filter((bpm) => bpm > 0).length > 1 ? (
        <HeartRateChart
          trace={trace}
          width={chartWidth}
          threshold={Math.round(maxHeartRate * ZONE_FLOORS[3])}
          minutes={workoutMinutes(workout)}
        />
      ) : null}
      {total > 0 ? (
        <View className="gap-md">
          <View className="flex-row items-baseline justify-between">
            <Text className="type-badge text-text-subtle uppercase">
              Time in zones
            </Text>
            {top >= 0 ? (
              <Text className="type-caption" style={{ color: palette[top] }}>
                Mostly {ZONE_LABELS[top]!.toLowerCase()}
              </Text>
            ) : null}
          </View>
          <View className="flex-row h-2 gap-[3px] rounded-full overflow-hidden">
            {zones.map((minutes, zone) =>
              minutes > 0 ? (
                <View
                  key={zone}
                  style={{ flex: minutes, backgroundColor: palette[zone] }}
                />
              ) : null,
            )}
          </View>
          <View className="flex-row gap-xs">
            {zones.map((minutes, zone) => (
              <View
                key={zone}
                accessible
                accessibilityLabel={`Zone ${zone + 1}, ${ZONE_LABELS[zone]}: ${Math.round((minutes / total) * 100)} percent, ${minutes} minutes`}
                className={cn(
                  "flex-1 items-center gap-2xs py-sm rounded-md border",
                  zone === top
                    ? "border-outline bg-surface-high"
                    : "border-outline-soft bg-surface",
                )}
              >
                <Text className="type-badge" style={{ color: palette[zone] }}>
                  {ZONE_SHORT[zone]}
                </Text>
                <Text className="type-mono text-text tabular-nums">
                  {Math.round((minutes / total) * 100)}%
                </Text>
                <Text className="type-mono-small text-text-subtle">
                  {minutes}m
                </Text>
              </View>
            ))}
          </View>
          <Text className="type-mono-small text-text-subtle">
            Zones from a max heart rate of {maxHeartRate} bpm.
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

function Chip({ label, tone }: { label: string; tone?: "hot" }) {
  return (
    <View
      className={cn(
        "px-sm py-2xs rounded-sm border",
        tone === "hot"
          ? "border-stress-border bg-stress-wash"
          : "border-outline-soft bg-surface",
      )}
    >
      <Text
        className={cn(
          "type-mono-small tabular-nums",
          tone === "hot" ? "text-stress" : "text-text-muted",
        )}
      >
        {label} bpm
      </Text>
    </View>
  );
}

function clockLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = `${Math.round(minutes % 60)}`.padStart(2, "0");
  return hours ? `${hours}:${rest}:00` : `${rest}:00`;
}

function HeartRateChart({
  trace,
  width,
  threshold,
  minutes,
}: {
  trace: number[];
  width: number;
  threshold: number;
  minutes: number;
}) {
  const { colors } = useTheme();
  const height = 140;
  const fillId = `hr-fill-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const chart = useMemo(() => {
    const readings = trace.filter((bpm) => bpm > 0);
    const min = Math.min(...readings, threshold) - 8;
    const max = Math.max(...readings, threshold) + 6;
    const x = (index: number) =>
      (index / Math.max(trace.length - 1, 1)) * width;
    const y = (bpm: number) =>
      height - ((bpm - min) / Math.max(max - min, 1)) * height;
    let path = "";
    let peakIndex = 0;
    trace.forEach((bpm, index) => {
      if (bpm <= 0) return;
      if (bpm > trace[peakIndex]!) peakIndex = index;
      path += `${path ? "L" : "M"} ${x(index).toFixed(1)} ${y(bpm).toFixed(1)} `;
    });
    const firstIndex = trace.findIndex((bpm) => bpm > 0);
    const lastIndex =
      trace.length - 1 - [...trace].reverse().findIndex((bpm) => bpm > 0);
    return {
      path,
      area: `${path} L ${x(lastIndex)} ${height} L ${x(firstIndex)} ${height} Z`,
      thresholdY: y(threshold),
      peak: { x: x(peakIndex), y: y(trace[peakIndex]!) },
    };
  }, [threshold, trace, width]);

  return (
    <View
      className="gap-xs"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Heart rate through the session, ranging up to ${Math.max(...trace)} beats per minute`}
    >
      <Text className="type-mono-small text-text-subtle">
        Threshold {threshold} bpm
      </Text>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.salmon} stopOpacity="0.28" />
            <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id={`${fillId}-line`} x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor={colors.salmon} />
          </LinearGradient>
        </Defs>
        <Line
          x1={0}
          x2={width}
          y1={chart.thresholdY}
          y2={chart.thresholdY}
          stroke={colors.textSubtle}
          strokeDasharray="4 4"
          strokeWidth={1}
          opacity={0.6}
        />
        <Path d={chart.area} fill={`url(#${fillId})`} />
        <Path
          d={chart.path}
          stroke={`url(#${fillId}-line)`}
          strokeWidth={2}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Circle
          cx={chart.peak.x}
          cy={chart.peak.y}
          r={4.5}
          fill={colors.strainEnd}
          stroke={colors.surfaceProse}
          strokeWidth={2}
        />
      </Svg>
      <View className="flex-row justify-between">
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
          <Text key={fraction} className="type-mono-small text-text-subtle">
            {clockLabel(minutes * fraction)}
          </Text>
        ))}
      </View>
    </View>
  );
}
