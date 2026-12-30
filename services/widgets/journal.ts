import { energyLabels, moodLabels } from "@/services/journal";
import type { JournalEntry } from "@/services/journal/types";

import { untilMidnight, WIDGET_COLORS, type WidgetColors } from "./common";

/** What the journal widget shows: whether today has a check-in. */
export type JournalWidgetProps = {
  checkedIn: boolean;
  /** e.g. "Good mood · Charged"; null before checking in. */
  summary: string | null;
  /** e.g. "2 tags"; null without tags. */
  tags: string | null;
  colors: WidgetColors;
};

export const EMPTY_JOURNAL_WIDGET: JournalWidgetProps = {
  checkedIn: false,
  summary: null,
  tags: null,
  colors: WIDGET_COLORS,
};

/** Props for today's entry (null when there is none yet). */
export function journalWidgetProps(
  entry: JournalEntry | null,
): JournalWidgetProps {
  if (!entry) return EMPTY_JOURNAL_WIDGET;
  return {
    checkedIn: true,
    summary: `${moodLabels[entry.mood]} mood · ${energyLabels[entry.energy]}`,
    tags:
      entry.tags.length === 0
        ? null
        : `${entry.tags.length} ${entry.tags.length === 1 ? "tag" : "tags"}`,
    colors: WIDGET_COLORS,
  };
}

/** Today's check-in until midnight, then "not checked in" for the new day. */
export function journalWidgetTimeline(props: JournalWidgetProps, now: Date) {
  return untilMidnight(props, EMPTY_JOURNAL_WIDGET, now);
}
