import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BatteryCharging, ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { Sparkline } from "@/components/charts/Sparkline";
import {
  Card,
  EmptyState,
  Hairline,
  MetricLabel,
  Pill,
  SectionHeader,
  StatValue,
} from "@/components/ui/primitives";
import type { DashboardData } from "@/services/health/dashboard";
import { energyStatus } from "@/services/metrics/energy";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatTime } from "@/utils/formatters";

/** The intraday stress chart and the Energy Bank row that opens its page. */
export function StressEnergySection({
  data,
  isToday,
  chartWidth,
}: {
  data: DashboardData;
  isToday: boolean;
  chartWidth: number;
}) {
  const { colors } = useTheme();
  // The balance at the latest reading: now on today, midnight on a past day.
  const energyValue = data.today.energy?.close ?? null;

  return (
    <View className="gap-md">
      <SectionHeader
        title="Stress & energy"
        eyebrow="INTRADAY AUTONOMIC LOAD"
      />
      <Card>
        {data.stress ? (
          <>
            <View className="flex-row items-center justify-between">
              <View>
                <MetricLabel>STRESS INDEX</MetricLabel>
                <StatValue>
                  {data.stress.average}
                  <Text className="type-caption text-text-subtle"> / 100</Text>
                </StatValue>
              </View>
              <Pill tone={data.stress.average > 65 ? "warning" : "positive"}>
                {data.stress.average > 65 ? "ELEVATED" : "BALANCED"}
              </Pill>
            </View>
            <View className="mt-lg items-center">
              <Sparkline
                values={data.stress.samples.map((sample) => sample.value)}
                color={colors.stress}
                width={chartWidth}
                height={82}
              />
            </View>
            <View className="flex-row justify-between mt-xs">
              <Text className="type-mono-small text-text-subtle">
                {data.stress.samples[0]
                  ? formatTime(data.stress.samples[0].timestamp)
                  : ""}
              </Text>
              <Text className="type-mono-small text-text-subtle">
                {data.stress.samples[Math.floor(data.stress.samples.length / 2)]
                  ? formatTime(
                      data.stress.samples[
                        Math.floor(data.stress.samples.length / 2)
                      ]!.timestamp,
                    )
                  : ""}
              </Text>
              <Text className="type-mono-small text-text-subtle">
                {data.stress.samples.at(-1)
                  ? formatTime(data.stress.samples.at(-1)!.timestamp)
                  : ""}
              </Text>
            </View>
            <View className="flex-row justify-between mt-lg">
              <Marker
                label="LOWEST"
                value={data.stress.lowest}
                tone="positive"
              />
              <Marker
                label="AVERAGE"
                value={data.stress.average}
                tone="neutral"
              />
              <Marker
                label="HIGHEST"
                value={data.stress.highest}
                tone="warning"
              />
            </View>
          </>
        ) : (
          <EmptyState
            title={
              data.sectionErrors.stress
                ? "Stress unavailable"
                : isToday
                  ? "No stress samples yet"
                  : "No stress samples that day"
            }
            detail={
              data.sectionErrors.stress
                ? "Stress samples could not be read from the health source."
                : isToday
                  ? "Heart-rate and HRV readings will build a timeline here."
                  : "No heart-rate or HRV readings were recorded that day."
            }
          />
        )}
        <Hairline className="my-lg" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Energy Bank details"
          onPress={() => {
            void Haptics.selectionAsync();
            router.push("/energy");
          }}
          className="active:opacity-80"
        >
          <View className="flex-row items-center gap-md">
            <View className="w-[34px] h-[34px] rounded-full bg-primary-wash items-center justify-center">
              <BatteryCharging color={colors.primary} size={18} />
            </View>
            <View className="flex-1 gap-2xs">
              <Text className="type-badge text-text-muted">ENERGY BANK</Text>
              <Text className="type-caption text-text-subtle">
                {energyStatus(energyValue)}
              </Text>
            </View>
            {energyValue === null ? (
              <Text className="type-metric-lg text-text-subtle">--</Text>
            ) : (
              <Text className="type-metric-lg text-primary-bright tabular-nums">
                {energyValue}
                <Text className="type-caption text-text-muted">%</Text>
              </Text>
            )}
            <ChevronRight color={colors.textSubtle} size={16} />
          </View>
          {energyValue !== null ? <BatteryMeter value={energyValue} /> : null}
        </Pressable>
      </Card>
    </View>
  );
}

function Marker({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "positive" | "neutral" | "warning";
}) {
  return (
    <View className="gap-xs">
      <Text className="type-badge text-text-subtle">{label}</Text>
      <Text
        className={cn(
          "type-mono tabular-nums",
          tone === "positive"
            ? "text-primary"
            : tone === "warning"
              ? "text-stress"
              : "text-text",
        )}
      >
        {value}
      </Text>
    </View>
  );
}

function BatteryMeter({ value }: { value: number }) {
  const { gradients } = useTheme();
  const width = `${Math.max(0, Math.min(100, value))}%` as `${number}%`;
  return (
    <View
      accessibilityLabel={`Energy Bank ${value} percent`}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: value }}
      className="h-1.5 rounded-full overflow-hidden bg-track mt-md"
    >
      <LinearGradient
        colors={gradients.energy}
        className="h-full rounded-full"
        style={{ width }}
      />
    </View>
  );
}
