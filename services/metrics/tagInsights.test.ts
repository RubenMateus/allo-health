import type { JournalEntry, JournalTag } from "@/services/journal/types";
import type { DailyScore } from "@/services/metrics/daily";

import { compareTags, hasResult, insightRange, sortForDisplay } from "./tagInsights";

const signal = { value: null, baseline: 0, baselineDays: 0, building: true };

function score(date: string, recovery: number | null, sleep: number | null): DailyScore {
  return {
    date,
    recovery,
    strain: 10,
    sleepScore: sleep,
    energy: null,
    strainBreakdown: null,
    recoveryInputs: {
      hrv: signal,
      restingHeartRate: signal,
      respiratoryRate: signal,
      sleepScore: sleep,
    },
    computedAt: `${date}T23:00:00.000Z`,
  };
}

function entry(date: string, tags: JournalTag[] = []): JournalEntry {
  return { date, mood: 3, energy: 3, tags, note: "", updatedAt: `${date}T20:00:00` };
}

const byDay = (days: DailyScore[]) =>
  Object.fromEntries(days.map((d) => [d.date, d])) as Record<string, DailyScore | null>;

const range = { from: "2026-12-01", to: "2026-12-29" };

// Alcohol on the 1st, 3rd, 5th; logged without it on the 7th, 9th, 11th.
const entries = [
  entry("2026-12-01", ["alcohol"]),
  entry("2026-12-03", ["alcohol", "late-meal"]),
  entry("2026-12-05", ["alcohol"]),
  entry("2026-12-07", ["meditation"]),
  entry("2026-12-09", []),
  entry("2026-12-11", []),
];
const scores = byDay([
  score("2026-12-02", 50, 60),
  score("2026-12-04", 52, 62),
  score("2026-12-06", 48, 58),
  score("2026-12-08", 70, 80),
  score("2026-12-10", 72, 82),
  score("2026-12-12", 68, 78),
  // A day after no entry is never counted.
  score("2026-12-15", 10, 10),
]);

describe("compareTags", () => {
  it("compares the morning after tagged days with logged days without the tag", () => {
    const alcohol = compareTags(entries, scores, range).find((c) => c.tag === "alcohol")!;
    expect(alcohol).toEqual({
      tag: "alcohol",
      loggedDays: 3,
      recovery: { taggedDays: 3, untaggedDays: 3, difference: -20 },
      sleep: { taggedDays: 3, untaggedDays: 3, difference: -20 },
    });
  });

  it("holds back a number until both sides have 3 days", () => {
    const meditation = compareTags(entries, scores, range).find(
      (c) => c.tag === "meditation",
    )!;
    expect(meditation.loggedDays).toBe(1);
    expect(meditation.recovery).toEqual({ taggedDays: 1, untaggedDays: 5, difference: null });
    expect(hasResult(meditation)).toBe(false);
  });

  it("leaves out tags never logged and entries outside the range", () => {
    const tags = compareTags(entries, scores, { from: "2026-12-02", to: "2026-12-29" }).map(
      (c) => c.tag,
    );
    expect(tags).toEqual(["alcohol", "late-meal", "meditation"]);
    const alcohol = compareTags(entries, scores, { from: "2026-12-02", to: "2026-12-29" })[0];
    expect(alcohol.loggedDays).toBe(2);
    expect(alcohol.recovery.difference).toBeNull();
  });

  it("skips mornings without a score, per metric", () => {
    const partial = { ...scores, "2026-12-02": score("2026-12-02", null, 60) };
    const alcohol = compareTags(entries, partial, range)[0];
    expect(alcohol.recovery.taggedDays).toBe(2);
    expect(alcohol.recovery.difference).toBeNull();
    expect(alcohol.sleep.difference).toBe(-20);
  });
});

it("sortForDisplay puts results first, biggest effect first, then by days logged", () => {
  const sorted = sortForDisplay(compareTags(entries, scores, range)).map((c) => c.tag);
  expect(sorted).toEqual(["alcohol", "late-meal", "meditation"]);
});

it("insightRange is the 90 days before today", () => {
  expect(insightRange("2026-12-30")).toEqual({ from: "2026-10-01", to: "2026-12-29" });
});
