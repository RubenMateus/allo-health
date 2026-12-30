import { Text, View } from "react-native";

import { Card, EmptyState, Hairline, SectionHeader } from "@/components/ui/primitives";
import { tagLabels } from "@/services/journal";
import {
  hasResult,
  tagInsightRules,
  type TagComparison,
  type TagMetric,
} from "@/services/metrics/tagInsights";
import { cn } from "@/utils/cn";

const { minDays, clearDifference, windowDays } = tagInsightRules;

const isClear = (difference: number | null): difference is number =>
  difference !== null && Math.abs(difference) >= clearDifference;

function formatDifference(difference: number): string {
  const rounded = Math.round(difference);
  if (rounded === 0) return "0";
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)}`;
}

function MetricValue({ label, metric }: { label: string; metric: TagMetric }) {
  const { difference } = metric;
  return (
    <View className="flex-row items-baseline gap-xs">
      <Text className="type-caption text-text-muted">{label}</Text>
      <Text
        className={cn(
          "type-mono tabular-nums",
          difference === null || !isClear(difference)
            ? "text-text-subtle"
            : difference > 0
              ? "text-primary"
              : "text-stress",
        )}
      >
        {difference === null ? "-" : formatDifference(difference)}
      </Text>
    </View>
  );
}

/** What a tag still needs before it gets a number. */
function progressText(c: TagComparison): string {
  const tagged = Math.max(c.recovery.taggedDays, c.sleep.taggedDays);
  if (tagged < minDays) return `${tagged} of ${minDays} mornings`;
  return `Needs ${minDays} logged days without it`;
}

function accessibilityText(c: TagComparison): string {
  const name = tagLabels[c.tag];
  if (!hasResult(c)) return `${name}: not enough days yet, ${progressText(c)}`;
  const part = (label: string, d: number | null) =>
    d === null
      ? `${label} not enough days`
      : isClear(d)
        ? `${label} ${Math.abs(Math.round(d))} ${d > 0 ? "higher" : "lower"}`
        : `${label} no clear effect`;
  return `${name}, ${c.loggedDays} days: next morning ${part("recovery", c.recovery.difference)}, ${part("sleep", c.sleep.difference)}`;
}

function TagRow({ comparison: c }: { comparison: TagComparison }) {
  const ready = hasResult(c);
  const noClearEffect =
    ready && !isClear(c.recovery.difference) && !isClear(c.sleep.difference);
  return (
    <View
      className="flex-row items-center justify-between gap-md py-sm"
      accessible
      accessibilityLabel={accessibilityText(c)}
    >
      <View className="flex-1 gap-2xs">
        <Text className={cn("type-subheading", ready ? "text-text" : "text-text-muted")}>
          {tagLabels[c.tag]}
        </Text>
        <Text className="type-mono-small text-text-subtle">
          {c.loggedDays} {c.loggedDays === 1 ? "day" : "days"}
        </Text>
      </View>
      {!ready ? (
        <Text className="type-mono-small text-text-subtle">{progressText(c)}</Text>
      ) : noClearEffect ? (
        <Text className="type-mono-small text-text-muted">No clear effect</Text>
      ) : (
        <View className="items-end gap-2xs">
          <MetricValue label="Recovery" metric={c.recovery} />
          <MetricValue label="Sleep" metric={c.sleep} />
        </View>
      )}
    </View>
  );
}

/** The "What your tags do" section of the Journal tab. */
export function TagInsightsSection({
  comparisons,
  loading,
}: {
  comparisons: TagComparison[];
  loading: boolean;
}) {
  return (
    <View className="gap-md mt-section">
      <SectionHeader
        title="What your tags do"
        eyebrow={`NEXT MORNING · LAST ${windowDays} DAYS`}
        trailing={
          loading ? (
            <Text className="type-mono text-text-subtle">Updating…</Text>
          ) : undefined
        }
      />
      <Card>
        {comparisons.length ? (
          <View>
            {comparisons.map((c, index) => (
              <View key={c.tag}>
                {index > 0 ? <Hairline /> : null}
                <TagRow comparison={c} />
              </View>
            ))}
            <Hairline />
            <Text className="type-body-small text-text-muted mt-md">
              Recovery and sleep the morning after a tagged day, against mornings after
              days you checked in without that tag. Patterns, not proof. Worked out on
              this phone.
            </Text>
          </View>
        ) : (
          <EmptyState
            title="No tags yet"
            detail={`Pick tags like Alcohol or Sauna when you check in. After ${minDays} tagged days you'll see how each one lines up with the next morning.`}
          />
        )}
      </Card>
    </View>
  );
}
