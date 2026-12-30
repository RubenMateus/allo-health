import type { JournalEntry } from "@/services/journal";

import {
  BACKUP_VERSION,
  BackupError,
  backupFileName,
  createBackup,
  mergeJournal,
  mergeProfile,
  parseBackup,
} from "./index";

const entry = (date: string, updatedAt: string, mood = 3): JournalEntry => ({
  date,
  mood: mood as JournalEntry["mood"],
  energy: 3,
  tags: [],
  note: "",
  updatedAt,
});

const score = (date: string) => ({
  date,
  strain: 8,
  recovery: 62,
  sleepScore: 71,
  strainBreakdown: null,
  recoveryInputs: { sleepScore: 71 },
  energy: null,
  computedAt: "2026-12-01T06:00:00.000Z",
});

const NOW = new Date(2026, 11, 30, 9, 15);

describe("createBackup and parseBackup", () => {
  it("round-trips journal, scores and profile", () => {
    const backup = createBackup(
      {
        journal: [entry("2026-12-29", "2026-12-29T21:00:00.000Z")],
        scores: { "2026-12-01": score("2026-12-01") as never },
        profile: { birthDate: "1990-05-04", sex: "male" },
      },
      NOW,
    );
    expect(backup).toMatchObject({
      app: "allo-health",
      version: BACKUP_VERSION,
    });
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
  });

  it("names the file after the local day", () => {
    expect(backupFileName(NOW)).toBe("allo-health-backup-2026-12-30.json");
  });

  it("rejects files that aren't backups", () => {
    const reason = (text: string) => {
      try {
        parseBackup(text);
      } catch (error) {
        return (error as BackupError).reason;
      }
    };
    expect(reason("not json")).toBe("unreadable");
    expect(reason("[]")).toBe("not-backup");
    expect(reason(JSON.stringify({ app: "other", version: 1 }))).toBe(
      "not-backup",
    );
    expect(
      reason(
        JSON.stringify({ app: "allo-health", version: BACKUP_VERSION + 1 }),
      ),
    ).toBe("newer-version");
  });

  it("skips malformed entries and cleans the rest", () => {
    const backup = parseBackup(
      JSON.stringify({
        app: "allo-health",
        version: 1,
        exportedAt: "2026-12-30T09:00:00.000Z",
        journal: [
          {
            ...entry("2026-12-28", "2026-12-28T20:00:00.000Z"),
            tags: ["sauna", "bogus"],
            note: "x".repeat(1500),
          },
          { ...entry("2026-12-27", "2026-12-27T20:00:00.000Z"), mood: 9 },
          { date: "yesterday" },
        ],
        scores: {
          "2026-12-01": score("2026-12-01"),
          "2026-12-02": score("2026-12-03"),
          "2026-12-04": "nope",
        },
        profile: { birthDate: "04/05/1990", sex: "female" },
      }),
    );
    expect(backup.journal).toHaveLength(1);
    expect(backup.journal[0]!.tags).toEqual(["sauna"]);
    expect(backup.journal[0]!.note).toHaveLength(1000);
    expect(Object.keys(backup.scores)).toEqual(["2026-12-01"]);
    expect(backup.profile).toEqual({ birthDate: null, sex: "female" });
  });
});

describe("mergeJournal", () => {
  it("adds missing days and keeps the entry saved last on both", () => {
    const local = [
      entry("2026-12-29", "2026-12-29T22:00:00.000Z", 4),
      entry("2026-12-28", "2026-12-28T08:00:00.000Z", 2),
    ];
    const incoming = [
      entry("2026-12-29", "2026-12-29T10:00:00.000Z", 1),
      entry("2026-12-28", "2026-12-28T21:00:00.000Z", 5),
      entry("2026-12-20", "2026-12-20T21:00:00.000Z"),
    ];
    const merged = mergeJournal(local, incoming);
    expect(merged.added).toBe(1);
    expect(merged.updated).toBe(1);
    expect(merged.entries.map((e) => [e.date, e.mood])).toEqual([
      ["2026-12-29", 4],
      ["2026-12-28", 5],
      ["2026-12-20", 3],
    ]);
  });
});

describe("mergeProfile", () => {
  it("only fills fields that are empty on the phone", () => {
    expect(
      mergeProfile(
        { birthDate: "1991-01-01", sex: null },
        { birthDate: "1980-01-01", sex: "male" },
      ),
    ).toEqual({
      profile: { birthDate: "1991-01-01", sex: "male" },
      filled: true,
    });
    expect(
      mergeProfile(
        { birthDate: "1991-01-01", sex: "female" },
        { birthDate: null, sex: null },
      ).filled,
    ).toBe(false);
  });
});
