import { Platform } from "react-native";

import type { HealthProvider } from "@/services/health/types";
import type { DailyScore } from "@/services/metrics/daily";
import { ringsWidget } from "@/widgets/RingsWidget";

import {
  ringsWidgetProps,
  ringsWidgetTimeline,
  type RingsWidgetProps,
} from "./rings";

type RingsWidgetTarget = {
  updateSnapshot(props: RingsWidgetProps): void;
  updateTimeline(entries: { date: Date; props: RingsWidgetProps }[]): void;
};

/**
 * Hands today's scores to the home and lock screen widgets. iOS also gets a
 * midnight entry that blanks the rings; Android widgets have no timeline.
 */
export function syncRingsWidget(
  today: DailyScore,
  source: HealthProvider["kind"],
  now: Date = new Date(),
  widget: RingsWidgetTarget | null = ringsWidget,
  os: typeof Platform.OS = Platform.OS,
) {
  if (!widget) return;
  const props = ringsWidgetProps(today, source, now);
  try {
    if (os === "ios") widget.updateTimeline(ringsWidgetTimeline(props, now));
    else widget.updateSnapshot(props);
  } catch (error) {
    // A widget that can't update must never break the app.
    if (__DEV__) console.warn("Widget update failed", error);
  }
}
