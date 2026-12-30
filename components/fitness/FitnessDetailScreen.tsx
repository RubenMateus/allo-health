import { DetailLayout } from "@/components/detail/DetailLayout";
import { FocusDetail } from "@/components/fitness/detail/FocusDetail";
import { LoadDetail } from "@/components/fitness/detail/LoadDetail";
import { RecoveryDetail } from "@/components/fitness/detail/RecoveryDetail";
import { WeekDetail } from "@/components/fitness/detail/WeekDetail";
import { ZonesDetail } from "@/components/fitness/detail/ZonesDetail";
import {
  fitnessMetricTitles,
  type FitnessMetric,
} from "@/components/fitness/fitnessMetrics";
import { useFitnessDashboard } from "@/hooks/useFitnessDashboard";

export function FitnessDetailScreen({ metric }: { metric: FitnessMetric }) {
  const { data } = useFitnessDashboard();
  const title = fitnessMetricTitles[metric];
  if (!data) return <DetailLayout title={title} value={null} />;
  switch (metric) {
    case "cardio-load":
    case "muscular-load":
      return <LoadDetail metric={metric} data={data} />;
    case "active-duration":
    case "active-energy":
      return <WeekDetail metric={metric} data={data} />;
    case "heart-rate-recovery":
      return <RecoveryDetail data={data} />;
    case "cardio-focus":
      return <FocusDetail data={data} />;
    case "heart-rate-zones":
      return <ZonesDetail data={data} />;
  }
}
