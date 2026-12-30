import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  MoonStar,
} from "lucide-react-native";
import { Text, View } from "react-native";

import { Sparkline } from "@/components/charts/Sparkline";
import {
  Card,
  EmptyState,
  Hairline,
  MetricLabel,
  SectionHeader,
  StatValue,
} from "@/components/ui/primitives";
import type { DashboardData } from "@/services/health/dashboard";
import { useTheme } from "@/theme/ThemeProvider";
import {
  convertGlucose,
  formatEnergy,
  formatGlucose,
  formatTime,
} from "@/utils/formatters";

/** The day's energy intake with its macros, and the glucose trend. */
export function NutritionGlucoseSection({
  data,
  isToday,
  chartWidth,
}: {
  data: DashboardData;
  isToday: boolean;
  chartWidth: number;
}) {
  const { colors } = useTheme();

  return (
    <View className="gap-md">
      <SectionHeader
        title="Nutrition & glucose"
        eyebrow="METABOLIC TELEMETRY"
      />
      <Card>
        <View className="flex-row items-end justify-between">
          <View>
            <MetricLabel>ENERGY INTAKE</MetricLabel>
            <StatValue
              unit={
                data.nutrition
                  ? formatEnergy(data.nutrition.calories).unit
                  : "kcal"
              }
              className="type-metric-xl"
            >
              {data.nutrition
                ? formatEnergy(data.nutrition.calories).value
                : "--"}
            </StatValue>
          </View>
          <View className="items-end gap-xs">
            <MetricLabel>{isToday ? "TODAY TOTAL" : "DAY TOTAL"}</MetricLabel>
            <Text className="type-mono-small text-text-subtle">
              {data.nutrition ? "ALL SOURCES" : "No entries"}
            </Text>
          </View>
        </View>
        {data.nutrition ? (
          <MacroBreakdown nutrition={data.nutrition} />
        ) : (
          <EmptyState
            title={
              data.sectionErrors.nutrition
                ? "Nutrition unavailable"
                : "No nutrition entries"
            }
            detail={
              data.sectionErrors.nutrition
                ? "Nutrition data could not be read from the health source."
                : "Log meals or connect a source that shares nutrition data."
            }
          />
        )}
        <Hairline className="my-lg" />
        <View className="flex-row justify-between items-center gap-md">
          <View>
            <MetricLabel>CONTINUOUS GLUCOSE</MetricLabel>
            <Text className="type-caption text-text-subtle mt-xs">
              {data.glucose
                ? isToday
                  ? "CURRENT GLUCOSE"
                  : "LAST READING THAT DAY"
                : "CGM SIGNAL"}
            </Text>
          </View>
          {data.glucose && data.glucose.samples.length > 0 ? (
            <GlucoseValue data={data.glucose} />
          ) : null}
        </View>
        {data.glucose && data.glucose.samples.length > 0 ? (
          <GlucoseChart data={data.glucose} width={chartWidth} />
        ) : (
          <View className="items-center py-xl gap-sm">
            <MoonStar color={colors.textSubtle} size={18} />
            <Text className="type-subheading text-text-muted">
              {data.sectionErrors.glucose
                ? "Glucose unavailable"
                : "No glucose readings"}
            </Text>
            <Text className="type-caption text-text-subtle text-center">
              {data.sectionErrors.glucose
                ? "Glucose data could not be read from the health source."
                : "Connect a compatible CGM to see your live trend."}
            </Text>
          </View>
        )}
      </Card>
    </View>
  );
}

function MacroBreakdown({
  nutrition,
}: {
  nutrition: NonNullable<DashboardData["nutrition"]>;
}) {
  const { colors } = useTheme();
  const proteinEnergy = nutrition.proteinGrams * 4;
  const carbohydrateEnergy = nutrition.carbohydrateGrams * 4;
  const fatEnergy = nutrition.fatGrams * 9;
  const total = Math.max(proteinEnergy + carbohydrateEnergy + fatEnergy, 1);
  const macros = [
    {
      label: "PROTEIN",
      grams: nutrition.proteinGrams,
      percentage: proteinEnergy / total,
      color: colors.protein,
      gradient: [colors.protein, colors.primary] as const,
    },
    {
      label: "CARBS",
      grams: nutrition.carbohydrateGrams,
      percentage: carbohydrateEnergy / total,
      color: colors.carbohydrate,
      gradient: [colors.carbohydrate, colors.stress] as const,
    },
    {
      label: "FAT",
      grams: nutrition.fatGrams,
      percentage: fatEnergy / total,
      color: colors.fat,
      gradient: [colors.fat, colors.sleep] as const,
    },
  ];
  return (
    <View className="gap-md mt-xl">
      {macros.map((macro) => (
        <View key={macro.label} className="gap-xs">
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center gap-sm">
              <View
                className="w-[7px] h-[7px] rounded-full"
                style={{ backgroundColor: macro.color }}
              />
              <Text className="type-badge text-text-muted">{macro.label}</Text>
            </View>
            <Text className="type-mono text-text">
              {Math.round(macro.grams)} g{" "}
              <Text className="text-text-subtle">
                {Math.round(macro.percentage * 100)}%
              </Text>
            </Text>
          </View>
          <View className="h-[5px] rounded-full overflow-hidden bg-track">
            <LinearGradient
              colors={macro.gradient}
              className="h-full rounded-full"
              style={{ width: `${Math.round(macro.percentage * 100)}%` }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

function GlucoseValue({
  data,
}: {
  data: NonNullable<DashboardData["glucose"]>;
}) {
  const { colors } = useTheme();
  const last = data.samples.at(-1);
  const previous = data.samples.at(-2);
  if (!last) return null;
  const milligramsPerDeciliter =
    data.unit === "mg/dL" ? last.value : last.value * 18.018;
  const display = formatGlucose(milligramsPerDeciliter);
  const rising = previous ? last.value > previous.value : false;
  const falling = previous ? last.value < previous.value : false;
  const TrendIcon = rising
    ? ArrowUpRight
    : falling
      ? ArrowDownRight
      : ArrowRight;
  return (
    <View className="flex-row items-center gap-xs">
      <TrendIcon color={rising ? colors.stress : colors.primary} size={16} />
      <Text className="type-metric-md text-text tabular-nums">
        {display.value}
        <Text className="type-mono-small text-text-subtle">
          {" "}
          {display.unit}
        </Text>
      </Text>
    </View>
  );
}

function GlucoseChart({
  data,
  width,
}: {
  data: NonNullable<DashboardData["glucose"]>;
  width: number;
}) {
  const { colors } = useTheme();
  const points = data.samples.map((sample) =>
    convertGlucose(sample.value, data.unit),
  );
  const current = data.samples.at(-1);
  const currentMgDl = current
    ? data.unit === "mg/dL"
      ? current.value
      : current.value * 18.018
    : 100;
  const isMmol = formatGlucose(currentMgDl).unit === "mmol/L";
  const target = isMmol ? ([3.9, 10] as const) : ([70, 180] as const);
  return (
    <>
      <View className="items-center mt-md">
        <Sparkline
          values={points}
          color={colors.primary}
          width={width}
          height={76}
          targetRange={target}
        />
      </View>
      <View className="flex-row justify-between mt-sm">
        <Text className="type-mono-small text-text-subtle">
          TARGET {isMmol ? "3.9-10 mmol/L" : "70-180 mg/dL"}
        </Text>
        <Text className="type-mono-small text-text-subtle">
          {current ? formatTime(current.timestamp) : ""}
        </Text>
      </View>
    </>
  );
}
