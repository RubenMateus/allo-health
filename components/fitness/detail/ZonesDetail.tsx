import { Text, View } from "react-native";

import { DetailLayout, DetailSection } from "@/components/detail/DetailLayout";
import { WorkoutList } from "@/components/fitness/detail/WorkoutList";
import { zoneColors, zoneNames } from "@/components/fitness/fitnessMetrics";
import { Card } from "@/components/ui/primitives";
import type { FitnessData } from "@/services/health/fitness";
import {
  workoutMinutes,
  workoutZoneMinutes,
  ZONE_FLOORS,
} from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDay, formatDuration } from "@/utils/formatters";

/** Time in each heart rate zone this week. */
export function ZonesDetail({ data }: { data: FitnessData }) {
  const { colors } = useTheme();
  const palette = zoneColors(colors);
  const week = data.zoneWeeks.at(-1)?.minutes ?? [0, 0, 0, 0, 0];
  const weekTotal = week.reduce((a, b) => a + b, 0);
  const topMinutes = Math.max(...week);
  const topZone = week.indexOf(topMinutes);
  const max = data.maxHeartRate;
  const bounds = (zone: number) =>
    `${Math.round(ZONE_FLOORS[zone]! * max)}–${zone === 4 ? max : Math.round(ZONE_FLOORS[zone + 1]! * max) - 1} bpm`;

  return (
    <DetailLayout
      title="Heart rate zones"
      value={topMinutes > 0 ? `Zone ${topZone + 1}` : null}
      status={
        topMinutes > 0
          ? `${formatDuration(topMinutes)} of ${formatDuration(weekTotal)}`
          : null
      }
      statusColor={palette[topZone]}
      caption="Last 7 days"
    >
      <DetailSection title="This week">
        <Card>
          <View className="gap-lg">
            {week.map((minutes, zone) => (
              <View key={zone} className="gap-xs">
                <View className="flex-row justify-between items-baseline">
                  <Text className="type-subheading text-text text-[15px]">
                    {zoneNames[zone]}
                  </Text>
                  <Text className="type-mono text-text tabular-nums">
                    {formatDuration(minutes)}
                  </Text>
                </View>
                <View className="h-2 rounded-full overflow-hidden bg-track">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${weekTotal ? Math.max((minutes / weekTotal) * 100, minutes ? 2 : 0) : 0}%`,
                      backgroundColor: palette[zone],
                    }}
                  />
                </View>
                <Text className="type-caption text-text-muted">
                  {bounds(zone)}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      </DetailSection>

      <DetailSection title="Last 4 weeks">
        <Card>
          <View className="gap-lg">
            {data.zoneWeeks.map((entry) => {
              const total = entry.minutes.reduce((a, b) => a + b, 0);
              return (
                <View key={entry.start} className="gap-xs">
                  <View className="flex-row justify-between items-baseline">
                    <Text className="type-caption text-text-muted">
                      Week of {formatDay(entry.start)}
                    </Text>
                    <Text className="type-mono text-text tabular-nums">
                      {formatDuration(total)}
                    </Text>
                  </View>
                  <View className="h-2 rounded-full overflow-hidden bg-track flex-row gap-0.5">
                    {entry.minutes.map((minutes, zone) =>
                      minutes > 0 ? (
                        <View
                          key={zone}
                          style={{
                            flex: minutes,
                            backgroundColor: palette[zone],
                          }}
                        />
                      ) : null,
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
      </DetailSection>

      <DetailSection title="What this means">
        <Card>
          <Text className="type-body-small text-text-muted">
            Zones are bands of your maximum heart rate, {max} bpm
            {data.maxHeartRateFromAge
              ? ", estimated from your age (208 − 0.7 × age)."
              : ". That's a default; add your birth year on the Biomarkers tab for a personal estimate."}{" "}
            Time is counted minute by minute from your workouts&apos; heart
            rate.
          </Text>
        </Card>
      </DetailSection>

      <WorkoutList
        title="Recent workouts"
        workouts={data.workouts.slice(0, 10)}
        empty="No workouts in the last 30 days."
        detail={(workout) => {
          const zones = workoutZoneMinutes(workout, max);
          const best = Math.max(...zones);
          return best > 0
            ? `${formatDuration(workoutMinutes(workout))} · mostly zone ${zones.indexOf(best) + 1}`
            : formatDuration(workoutMinutes(workout));
        }}
      />
    </DetailLayout>
  );
}
