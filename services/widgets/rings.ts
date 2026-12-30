import type { HealthProvider } from "@/services/health/types";
import type { DailyScore } from "@/services/metrics/daily";
import { darkColors, lightColors, type ColorTokens } from "@/theme/tokens";
import {
  recoveryScoreStatus,
  scoreStatusLabels,
  sleepScoreStatus,
  strainScoreStatus,
} from "@/services/metrics";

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
  colors: { dark: WidgetPalette; light: WidgetPalette };
};

export type WidgetPalette = {
  canvas: string;
  text: string;
  subtle: string;
  track: string;
  recovery: string;
  strain: string;
  sleep: string;
};

function palette(colors: ColorTokens): WidgetPalette {
  return {
    canvas: colors.canvas,
    text: colors.text,
    subtle: colors.textSubtle,
    track: colors.surfaceHigh,
    recovery: colors.primary,
    strain: colors.strainStart,
    sleep: colors.sleep,
  };
}

const WIDGET_COLORS = {
  dark: palette(darkColors),
  light: palette(lightColors),
};

export const EMPTY_RINGS_WIDGET: RingsWidgetProps = {
  recovery: null,
  strain: null,
  sleep: null,
  recoveryStatus: scoreStatusLabels["NO DATA"],
  strainStatus: scoreStatusLabels["NO DATA"],
  sleepStatus: scoreStatusLabels["NO DATA"],
  footer: "Open Allo to refresh",
  sample: false,
  colors: WIDGET_COLORS,
};

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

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
    footer: sample ? "Sample data" : `Updated ${formatTime(now)}`,
    sample,
    colors: WIDGET_COLORS,
  };
}

/** The next local midnight after `now`. */
export function nextMidnight(now: Date) {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight;
}

/**
 * Today's values until midnight, then blanks: the widget cannot score the new
 * day by itself, so it asks to open the app instead of showing yesterday as today.
 */
export function ringsWidgetTimeline(props: RingsWidgetProps, now: Date) {
  return [
    { date: now, props },
    { date: nextMidnight(now), props: EMPTY_RINGS_WIDGET },
  ];
}
