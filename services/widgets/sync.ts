import { Platform } from "react-native";

import type { WidgetTimelineEntry } from "./common";

/** The parts of an expo-widgets `Widget` the app uses. */
export type WidgetTarget<P> = {
  updateSnapshot(props: P): void;
  updateTimeline(entries: WidgetTimelineEntry<P>[]): void;
};

/**
 * Hands new props to a widget. iOS gets the whole timeline (today, then the
 * midnight reset); Android widgets have no timeline, so they get today only.
 * Does nothing where there are no widgets (web) and never throws.
 */
export function pushWidget<P>(
  widget: WidgetTarget<P> | null,
  timeline: WidgetTimelineEntry<P>[],
  os: typeof Platform.OS = Platform.OS,
) {
  if (!widget || timeline.length === 0) return;
  try {
    if (os === "ios") widget.updateTimeline(timeline);
    else widget.updateSnapshot(timeline[0]!.props);
  } catch (error) {
    // A widget that can't update must never break the app.
    if (__DEV__) console.warn("Widget update failed", error);
  }
}
