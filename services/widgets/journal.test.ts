import type { JournalEntry } from "@/services/journal/types";

import {
  EMPTY_JOURNAL_WIDGET,
  journalWidgetProps,
  journalWidgetTimeline,
} from "./journal";

const entry = (tags: JournalEntry["tags"]): JournalEntry => ({
  date: "2026-12-30",
  mood: 4,
  energy: 2,
  tags,
  note: "private note",
  updatedAt: "2026-12-30T08:00:00.000Z",
});

describe("journalWidgetProps", () => {
  it("shows not checked in without an entry", () => {
    expect(journalWidgetProps(null)).toBe(EMPTY_JOURNAL_WIDGET);
  });

  it("summarizes mood, energy and tag count", () => {
    expect(journalWidgetProps(entry(["caffeine", "sauna"]))).toMatchObject({
      checkedIn: true,
      summary: "Good mood · Tired",
      tags: "2 tags",
    });
    expect(journalWidgetProps(entry(["sick"])).tags).toBe("1 tag");
    expect(journalWidgetProps(entry([])).tags).toBeNull();
  });

  it("never hands the note to the widget", () => {
    expect(JSON.stringify(journalWidgetProps(entry([])))).not.toContain(
      "private note",
    );
  });

  it("resets to not checked in at midnight", () => {
    const now = new Date(2026, 11, 30, 21, 0);
    const [, reset] = journalWidgetTimeline(journalWidgetProps(entry([])), now);
    expect(reset!.props).toBe(EMPTY_JOURNAL_WIDGET);
  });
});
