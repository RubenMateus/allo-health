import { shiftDayKey } from "@/services/journal";
import { JOURNAL_TAGS, type JournalEntry, type JournalTag } from "@/services/journal/types";
import type { DailyScore } from "@/services/metrics/daily";

export const tagInsightRules = {
  /** Journal days looked back over on the Journal tab, yesterday included. */
  windowDays: 90,
  /** Tagged and untagged mornings each needed before a number is shown. */
  minDays: 3,
  /** Smaller differences read as "no clear effect". */
  clearDifference: 3,
} as const;

/** One score compared the morning after tagged and untagged journal days. */
export type TagMetric = {
  taggedDays: number;
  untaggedDays: number;
  /** Tagged average minus untagged average; null until both sides have enough days. */
  difference: number | null;
};

export type TagComparison = {
  tag: JournalTag;
  /** Logged days with this tag in the range, whether or not the next day was scored. */
  loggedDays: number;
  recovery: TagMetric;
  sleep: TagMetric;
};

type Metric = "recovery" | "sleepScore";

const round1 = (value: number) => Math.round(value * 10) / 10;
const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

function compare(
  tagged: number[],
  untagged: number[],
  minDays: number,
): TagMetric {
  const enough = tagged.length >= minDays && untagged.length >= minDays;
  return {
    taggedDays: tagged.length,
    untaggedDays: untagged.length,
    difference: enough ? round1(average(tagged) - average(untagged)) : null,
  };
}

/**
 * For each tag logged in [from, to], the next morning's recovery and sleep after
 * days with that tag, against the next morning after logged days without it.
 * Days with no journal entry are left out: an untagged day is one the person
 * checked in on and didn't pick the tag. Tags never logged in the range are omitted.
 */
export function compareTags(
  entries: readonly JournalEntry[],
  scoresByDay: Record<string, DailyScore | null>,
  range: { from: string; to: string },
  minDays: number = tagInsightRules.minDays,
): TagComparison[] {
  const inside = entries.filter(
    (entry) => entry.date >= range.from && entry.date <= range.to,
  );
  const nextScore = (entry: JournalEntry, metric: Metric) =>
    scoresByDay[shiftDayKey(entry.date, 1)]?.[metric] ?? null;
  const split = (tag: JournalTag, metric: Metric) => {
    const tagged: number[] = [];
    const untagged: number[] = [];
    for (const entry of inside) {
      const value = nextScore(entry, metric);
      if (value === null) continue;
      (entry.tags.includes(tag) ? tagged : untagged).push(value);
    }
    return compare(tagged, untagged, minDays);
  };

  return JOURNAL_TAGS.map((tag) => ({
    tag,
    loggedDays: inside.filter((entry) => entry.tags.includes(tag)).length,
  }))
    .filter(({ loggedDays }) => loggedDays > 0)
    .map(({ tag, loggedDays }) => ({
      tag,
      loggedDays,
      recovery: split(tag, "recovery"),
      sleep: split(tag, "sleepScore"),
    }));
}

export const hasResult = (comparison: TagComparison) =>
  comparison.recovery.difference !== null || comparison.sleep.difference !== null;

/** Tags with a result first, biggest effect on either score first; the rest by days logged. */
export function sortForDisplay(comparisons: readonly TagComparison[]): TagComparison[] {
  const size = (c: TagComparison) =>
    Math.max(Math.abs(c.recovery.difference ?? 0), Math.abs(c.sleep.difference ?? 0));
  return [...comparisons].sort((a, b) => {
    const ready = Number(hasResult(b)) - Number(hasResult(a));
    if (ready) return ready;
    if (hasResult(a)) return size(b) - size(a);
    return b.loggedDays - a.loggedDays;
  });
}

/** The journal days the Journal tab looks at: the last 90 days up to yesterday. */
export function insightRange(today: string): { from: string; to: string } {
  return {
    from: shiftDayKey(today, -tagInsightRules.windowDays),
    to: shiftDayKey(today, -1),
  };
}
