import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DetailTopBar } from "@/components/detail/DetailLayout";
import { Card, EmptyState } from "@/components/ui/primitives";
import {
  DynamicsCard,
  hasDynamics,
} from "@/components/workouts/detail/DynamicsCard";
import { IntensityCard } from "@/components/workouts/detail/IntensityCard";
import { LoadCard } from "@/components/workouts/detail/LoadCard";
import { RecoveryCard } from "@/components/workouts/detail/RecoveryCard";
import { SplitsCard } from "@/components/workouts/detail/SplitsCard";
import {
  HeroCards,
  StatStrip,
} from "@/components/workouts/detail/SummaryCards";
import { workoutContext, WorkoutIcon } from "@/components/workouts/workoutUi";
import { useWorkoutDetails } from "@/hooks/useWorkoutDetails";
import type { FitnessData } from "@/services/health/fitness";
import type { Workout, WorkoutDetails } from "@/services/health/types";
import {
  buildSplits,
  workoutKind,
  workoutStrain,
  workoutTitle,
} from "@/services/metrics/workouts";
import { distanceUnit, formatDayLabel, formatTime } from "@/utils/formatters";

export function WorkoutDetailScreen({ id }: { id: string }) {
  const { fitness, workout, details } = useWorkoutDetails(id);
  const data = fitness.data;

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-canvas">
      <DetailTopBar
        title={workout ? workoutTitle(workout) : "Workout"}
        subtitle={workout ? sessionWindow(workout) : undefined}
      />
      <ScrollView
        contentContainerClassName="gap-xl px-margin pb-16 pt-lg"
        showsVerticalScrollIndicator={false}
      >
        {workout && data ? (
          <WorkoutSections
            workout={workout}
            data={data}
            details={details.data ?? null}
            detailsLoading={details.isLoading}
          />
        ) : (
          <Card>
            <EmptyState
              title={
                fitness.isLoading ? "Loading workout" : "Workout not found"
              }
              detail={
                fitness.isLoading
                  ? "Reading this session from your health app."
                  : "This session is no longer in the last 30 days of workouts."
              }
            />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function sessionWindow(workout: Workout) {
  return `${formatDayLabel(new Date(workout.startedAt))} · ${formatTime(workout.startedAt)} – ${formatTime(workout.endedAt)}`;
}

function WorkoutSections({
  workout,
  data,
  details,
  detailsLoading,
}: {
  workout: Workout;
  data: FitnessData;
  details: WorkoutDetails | null;
  detailsLoading: boolean;
}) {
  const kind = workoutKind(workout);
  const profile = {
    restingHeartRate: data.restingHeartRate,
    maxHeartRate: data.maxHeartRate,
  };
  const strain = workoutStrain(workout, profile);
  const splits = useMemo(
    () =>
      details
        ? buildSplits(
            details.distanceSamples,
            workout.startedAt,
            workout.heartRateByMinute,
            distanceUnit.meters,
          )
        : [],
    [details, workout],
  );
  const hasRecovery =
    workout.heartRate.peak !== null && workout.heartRate.recovery !== null;

  return (
    <>
      <View className="flex-row items-center gap-sm self-start px-md py-xs rounded-full border border-outline-soft bg-surface">
        <WorkoutIcon kind={kind} size={22} highlighted />
        <Text className="type-caption text-text">
          {workoutContext(workout)}
        </Text>
      </View>

      <HeroCards workout={workout} strain={strain} />
      <StatStrip workout={workout} kind={kind} details={details} />
      <IntensityCard workout={workout} maxHeartRate={data.maxHeartRate} />
      {splits.length > 1 ? (
        <SplitsCard splits={splits} />
      ) : detailsLoading && workout.distanceMeters ? (
        <Card>
          <Text className="type-caption text-text-subtle">Loading splits…</Text>
        </Card>
      ) : null}
      {details?.dynamics && hasDynamics(details.dynamics) ? (
        <DynamicsCard dynamics={details.dynamics} />
      ) : null}
      {hasRecovery ? <RecoveryCard workout={workout} /> : null}
      <LoadCard workout={workout} data={data} />

      <View className="items-center py-sm">
        <Text className="type-caption text-text-subtle text-center">
          Strain, zones and load computed on this device.
        </Text>
      </View>
    </>
  );
}
