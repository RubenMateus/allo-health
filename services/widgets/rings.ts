import type { HealthProvider } from "@/services/health/types";
import type { DailyScore } from "@/services/metrics/daily";
import {
  recoveryScoreStatus,
  scoreStatusLabels,
  sleepScoreStatus,
  strainScoreStatus,
} from "@/services/metrics";

import {
  REFRESH_FOOTER,
  untilMidnight,
  updatedFooter,
  WIDGET_COLORS,
  type WidgetColors,
} from "./common";

/**
 * What the Recovery / Strain / Sleep widgets show. Widgets run outside the app
 * and cannot read health data or compute scores, so the app hands them plain,
 * ready-to-print values. Everything stays in the app group on the device.
 */
export type RingsWidgetProps = {
  /** 0-100, whole number. */
  recovery: number | null;
  /** 0-21, one decimal. */
  strain: number | null;
  /** 0-100, whole number. */
  sleep: number | null;
  recoveryStatus: string;
  strainStatus: string;
  sleepStatus: string;
  /** Footer line, e.g. "Updated 7:42", "Sample data" or "Open Allo to refresh". */
  footer: string;
  sample: boolean;
  /** Theme colors, since widget code can't import the app's tokens. */
  colors: WidgetColors;
};

export const EMPTY_RINGS_WIDGET: RingsWidgetProps = {
  recovery: null,
  strain: null,
  sleep: null,
  recoveryStatus: scoreStatusLabels["NO DATA"],
  strainStatus: scoreStatusLabels["NO DATA"],
  sleepStatus: scoreStatusLabels["NO DATA"],
  footer: REFRESH_FOOTER,
  sample: false,
  colors: WIDGET_COLORS,
};

/** Widget props for today's score, as of `now`. */
export function ringsWidgetProps(
  today: DailyScore,
  source: HealthProvider["kind"],
  now: Date,
): RingsWidgetProps {
  const sample = source === "mock";
  return {
    recovery: today.recovery === null ? null : Math.round(today.recovery),
    strain: today.strain === null ? null : Math.round(today.strain * 10) / 10,
    sleep: today.sleepScore === null ? null : Math.round(today.sleepScore),
    recoveryStatus: scoreStatusLabels[recoveryScoreStatus(today.recovery)],
    strainStatus: scoreStatusLabels[strainScoreStatus(today.strain)],
    sleepStatus: scoreStatusLabels[sleepScoreStatus(today.sleepScore)],
    footer: updatedFooter(sample, now),
    sample,
    colors: WIDGET_COLORS,
  };
}

/** Today's rings until midnight, then blanks. */
export function ringsWidgetTimeline(props: RingsWidgetProps, now: Date) {
  return untilMidnight(props, EMPTY_RINGS_WIDGET, now);
}
