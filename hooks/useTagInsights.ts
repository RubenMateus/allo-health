import { useMemo } from "react";

import { useDayScores } from "@/hooks/useDayScores";
import { shiftDayKey } from "@/services/journal";
import {
  compareTags,
  insightRange,
  sortForDisplay,
  type TagComparison,
} from "@/services/metrics/tagInsights";
import { useTodayKey } from "@/stores/dayStore";
import { useJournalStore } from "@/stores/journalStore";

export type TagInsights = {
  /** True until every logged day's next morning has been scored (or found empty). */
  loading: boolean;
  /** Tags logged in the last 90 days, ones with a result first. */
  comparisons: TagComparison[];
};

/** How each journal tag lines up with the next morning's recovery and sleep, on device. */
export function useTagInsights(): TagInsights {
  const today = useTodayKey();
  const entries = useJournalStore((s) => s.entries);
  const range = useMemo(() => insightRange(today), [today]);

  const mornings = useMemo(
    () =>
      entries
        .filter((e) => e.date >= range.from && e.date <= range.to)
        .map((e) => shiftDayKey(e.date, 1)),
    [entries, range],
  );
  // Only from the first logged day on, so a short journal doesn't read 90 days of Health.
  const from = mornings.reduce((min, day) => (day < min ? day : min), today);
  const scoresByDay = useDayScores(from, today);

  return useMemo(
    () => ({
      loading: mornings.some((day) => !(day in scoresByDay)),
      comparisons: sortForDisplay(compareTags(entries, scoresByDay, range)),
    }),
    [entries, scoresByDay, range, mornings],
  );
}
