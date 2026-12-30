import type { HealthProvider } from "@/services/health/types";
import type { DailyScore } from "@/services/metrics/daily";

import {
  formatTime,
  REFRESH_FOOTER,
  untilMidnight,
  updatedFooter,
  WIDGET_COLORS,
  type WidgetColors,
} from "./common";

/** What the Energy Bank widget shows: the balance at the app's last reading. */
export type EnergyWidgetProps = {
  /** 0-100, whole number; null without stress readings. */
  energy: number | null;
  /** Whole points charged and drained so far today. */
  charged: number | null;
  drained: number | null;
  /** e.g. "Last charged to 84% at 7:10", or null. */
  lastCharged: string | null;
  footer: string;
  sample: boolean;
  colors: WidgetColors;
};

export const EMPTY_ENERGY_WIDGET: EnergyWidgetProps = {
  energy: null,
  charged: null,
  drained: null,
  lastCharged: null,
  footer: REFRESH_FOOTER,
  sample: false,
  colors: WIDGET_COLORS,
};

export function energyWidgetProps(
  today: DailyScore,
  source: HealthProvider["kind"],
  now: Date,
): EnergyWidgetProps {
  const energy = today.energy;
  const sample = source === "mock";
  return {
    energy: energy ? Math.round(energy.close) : null,
    charged: energy ? Math.round(energy.charged) : null,
    drained: energy ? Math.round(energy.drained) : null,
    lastCharged: energy?.lastCharged
      ? `Last charged to ${Math.round(energy.lastCharged.value)}% at ${formatTime(new Date(energy.lastCharged.at))}`
      : null,
    footer: updatedFooter(sample, now),
    sample,
    colors: WIDGET_COLORS,
  };
}

/** Today's balance until midnight, then blank until the app scores the new day. */
export function energyWidgetTimeline(props: EnergyWidgetProps, now: Date) {
  return untilMidnight(props, EMPTY_ENERGY_WIDGET, now);
}
