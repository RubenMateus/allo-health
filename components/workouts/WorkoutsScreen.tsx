import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DetailTopBar } from "@/components/detail/DetailLayout";
import { Card, EmptyState } from "@/components/ui/primitives";
import { FeaturedCard } from "@/components/workouts/list/FeaturedCard";
import {
  FilterChips,
  type Filter,
} from "@/components/workouts/list/FilterChips";
import { SessionCard } from "@/components/workouts/list/SessionCard";
import { TotalsCard } from "@/components/workouts/list/TotalsCard";
import { WeekCard } from "@/components/workouts/list/WeekCard";
import { useFitnessDashboard } from "@/hooks/useFitnessDashboard";
import type { FitnessData } from "@/services/health/fitness";
import { dayKey } from "@/services/metrics";
import {
  workoutKind,
  workoutKinds,
  workoutStrain,
} from "@/services/metrics/workouts";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDay } from "@/utils/formatters";

export function WorkoutsScreen() {
  const { colors } = useTheme();
  const { data, isLoading, isFetching, refetch } = useFitnessDashboard();
  const [filter, setFilter] = useState<Filter>("all");

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-canvas">
      <DetailTopBar title="Workouts" subtitle="Last 30 days" />
      <ScrollView
        contentContainerClassName="gap-2xl px-margin pb-16 pt-xl"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
      >
        {!data ? (
          <Card>
            <EmptyState
              title={isLoading ? "Loading workouts" : "Workouts unavailable"}
              detail={
                isLoading
                  ? "Reading workouts from your health app."
                  : "We couldn't read workouts from your health source. Check that workout access is allowed, then pull to refresh."
              }
            />
          </Card>
        ) : (
          <WorkoutSections data={data} filter={filter} onFilter={setFilter} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function WorkoutSections({
  data,
  filter,
  onFilter,
}: {
  data: FitnessData;
  filter: Filter;
  onFilter: (filter: Filter) => void;
}) {
  const profile = {
    restingHeartRate: data.restingHeartRate,
    maxHeartRate: data.maxHeartRate,
  };
  const kinds = useMemo(() => {
    const present = new Set(data.workouts.map(workoutKind));
    return workoutKinds.filter((entry) => present.has(entry.kind));
  }, [data.workouts]);
  const workouts =
    filter === "all"
      ? data.workouts
      : data.workouts.filter((workout) => workoutKind(workout) === filter);
  const [featured, ...past] = workouts;

  if (!data.workouts.length)
    return (
      <Card>
        <EmptyState
          title="No workouts yet"
          detail="Workouts recorded in your health app over the last 30 days will appear here."
        />
      </Card>
    );

  return (
    <>
      <FilterChips kinds={kinds} value={filter} onChange={onFilter} />
      <WeekCard workouts={workouts} profile={profile} />
      {featured ? (
        <View className="gap-md">
          <SectionLabel title="Latest session" />
          <FeaturedCard
            workout={featured}
            strain={workoutStrain(featured, profile)}
            maxHeartRate={data.maxHeartRate}
          />
        </View>
      ) : null}
      {past.length ? (
        <View className="gap-md">
          <SectionLabel
            title="Past sessions"
            trailing={`${formatDay(dayKey(new Date(past.at(-1)!.startedAt)))} – ${formatDay(dayKey(new Date(past[0]!.startedAt)))}`}
          />
          <View className="gap-gutter">
            {past.map((workout) => (
              <SessionCard
                key={workout.id}
                workout={workout}
                strain={workoutStrain(workout, profile)}
              />
            ))}
          </View>
        </View>
      ) : null}
      <TotalsCard workouts={workouts} />
    </>
  );
}

function SectionLabel({
  title,
  trailing,
}: {
  title: string;
  trailing?: string;
}) {
  return (
    <View className="flex-row items-baseline justify-between">
      <Text className="type-badge text-text-subtle uppercase">{title}</Text>
      {trailing ? (
        <Text className="type-mono text-text-subtle">{trailing}</Text>
      ) : null}
    </View>
  );
}
