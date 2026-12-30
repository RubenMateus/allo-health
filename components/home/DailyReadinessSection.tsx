import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { View } from "react-native";

import { GlowRing, type RingMetric } from "@/components/charts/GlowRing";
import {
  Card,
  Hairline,
  MetricLabel,
  Pill,
  SectionHeader,
  StatValue,
} from "@/components/ui/primitives";
import { dayEyebrow } from "@/components/day/dayLabels";
import type { DashboardData } from "@/services/health/dashboard";
import {
  recoveryScoreStatus,
  sleepScoreStatus,
  strainScoreStatus,
} from "@/services/metrics";
import { useTheme } from "@/theme/ThemeProvider";

/** The strain, recovery and sleep rings with the morning vitals under them. */
export function DailyReadinessSection({
  data,
  isToday,
  ringSize,
}: {
  data: DashboardData;
  isToday: boolean;
  ringSize: number;
}) {
  const { gradients } = useTheme();
  const strainStatus = strainScoreStatus(data.today.strain);
  const recoveryStatus = recoveryScoreStatus(data.today.recovery);
  const sleepStatus = sleepScoreStatus(data.today.sleepScore);
  const rings: (RingMetric & {
    href: "/strain" | "/recovery" | "/sleep";
    hint: string;
  })[] = [
    {
      label: "STRAIN",
      value: data.today.strain,
      max: 21,
      colors: gradients.strain,
      status: strainStatus,
      glowStyle: "strain",
      href: "/strain",
      hint: isToday ? "Opens today's strain" : "Opens that day's strain",
    },
    {
      label: "RECOVERY",
      value: data.today.recovery,
      max: 100,
      colors: gradients.recovery,
      status: recoveryStatus,
      glowStyle: "recovery",
      href: "/recovery",
      hint: isToday ? "Opens today's recovery" : "Opens that day's recovery",
    },
    {
      label: "SLEEP",
      value: data.today.sleepScore,
      max: 100,
      colors: gradients.sleep,
      status: sleepStatus,
      glowStyle: "sleep",
      href: "/sleep",
      hint: "Opens last night's sleep",
    },
  ];

  return (
    <>
      <SectionHeader
        title="Daily readiness"
        eyebrow={
          !isToday
            ? data.source === "mock"
              ? `SAMPLE · ${dayEyebrow(data.today.date)}`
              : dayEyebrow(data.today.date)
            : data.source === "mock"
              ? "SAMPLE TELEMETRY"
              : "TODAY / HEALTH SIGNALS"
        }
        trailing={
          <Pill
            tone={
              data.source === "mock"
                ? "neutral"
                : data.permissionState === "partial"
                  ? "warning"
                  : "positive"
            }
          >
            {data.source === "mock"
              ? "MOCK"
              : data.permissionState === "partial"
                ? "LIMITED"
                : "LIVE"}
          </Pill>
        }
      />
      <Card className="px-md py-xl">
        <View className="flex-row justify-between items-start gap-md">
          {rings.map(({ href, hint, ...metric }) => (
            <GlowRing
              key={metric.label}
              metric={metric}
              size={ringSize}
              strokeWidth={8}
              accessibilityHint={hint}
              onPress={() => {
                void Haptics.selectionAsync();
                router.push(href);
              }}
            />
          ))}
        </View>
        <Hairline className="my-lg" />
        <View className="flex-row items-center justify-between">
          <View className="flex-1 items-center gap-xs">
            <MetricLabel>RESTING HR</MetricLabel>
            <StatValue unit="bpm">
              {data.restingHeartRate === null
                ? "--"
                : Math.round(data.restingHeartRate)}
            </StatValue>
          </View>
          <View className="w-hairline h-[30px] bg-outline-soft" />
          <View className="flex-1 items-center gap-xs">
            <MetricLabel>HRV</MetricLabel>
            <StatValue unit="ms">
              {data.hrv === null ? "--" : Math.round(data.hrv)}
            </StatValue>
          </View>
          <View className="w-hairline h-[30px] bg-outline-soft" />
          <View className="flex-1 items-center gap-xs">
            <MetricLabel>RESP. RATE</MetricLabel>
            <StatValue unit="/min">
              {data.respiratoryRate === null
                ? "--"
                : data.respiratoryRate.toFixed(1)}
            </StatValue>
          </View>
        </View>
      </Card>
    </>
  );
}
