import { darkColors, lightColors, type ColorTokens } from "@/theme/tokens";

/**
 * Theme colors handed to every widget in its props: widget code runs outside
 * the app and can't import the app's tokens.
 */
export type WidgetPalette = {
  canvas: string;
  text: string;
  subtle: string;
  track: string;
  recovery: string;
  strain: string;
  sleep: string;
  energy: string;
};

export type WidgetColors = { dark: WidgetPalette; light: WidgetPalette };

function palette(colors: ColorTokens): WidgetPalette {
  return {
    canvas: colors.canvas,
    text: colors.text,
    subtle: colors.textSubtle,
    track: colors.surfaceHigh,
    recovery: colors.primary,
    strain: colors.strainStart,
    sleep: colors.sleep,
    energy: colors.blue,
  };
}

export const WIDGET_COLORS: WidgetColors = {
  dark: palette(darkColors),
  light: palette(lightColors),
};

export const REFRESH_FOOTER = "Open Allo to refresh";

export function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function updatedFooter(sample: boolean, now: Date) {
  return sample ? "Sample data" : `Updated ${formatTime(now)}`;
}

/** The next local midnight after `now`. */
export function nextMidnight(now: Date) {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight;
}

export type WidgetTimelineEntry<P> = { date: Date; props: P };

/**
 * Today's props until midnight, then `empty`: a widget can't work out the new
 * day by itself, so it asks to open the app instead of showing yesterday as today.
 */
export function untilMidnight<P>(
  props: P,
  empty: P,
  now: Date,
): WidgetTimelineEntry<P>[] {
  return [
    { date: now, props },
    { date: nextMidnight(now), props: empty },
  ];
}
