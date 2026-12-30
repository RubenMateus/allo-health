import type { HealthProfile } from "@/services/health/types";
import {
  JOURNAL_TAGS,
  NOTE_MAX_LENGTH,
  toDayKey,
  type JournalEntry,
  type Rating,
} from "@/services/journal";
import type { DailyScore } from "@/services/metrics/daily";

import { BACKUP_APP_ID, BACKUP_VERSION, type Backup } from "./types";

export * from "./types";

export type BackupErrorReason = "unreadable" | "not-backup" | "newer-version";

/** A file that can't be restored, with a reason the screen can explain. */
export class BackupError extends Error {
  constructor(readonly reason: BackupErrorReason) {
    super(`Backup can't be restored: ${reason}`);
    this.name = "BackupError";
  }
}

export function createBackup(
  data: Pick<Backup, "journal" | "scores" | "profile">,
  now = new Date(),
): Backup {
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    journal: data.journal,
    scores: data.scores,
    profile: data.profile,
  };
}

/** `allo-health-backup-2026-12-30.json`, dated by the phone's own calendar. */
export function backupFileName(now = new Date()): string {
  return `allo-health-backup-${toDayKey(now)}.json`;
}

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isRating = (value: unknown): value is Rating =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= 5;

const isDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/** A journal entry from a file, cleaned the same way the check-in sheet saves one; null if unusable. */
function readJournalEntry(value: unknown): JournalEntry | null {
  if (!isRecord(value)) return null;
  const { date, mood, energy, tags, note, updatedAt } = value;
  if (typeof date !== "string" || !DAY_KEY.test(date)) return null;
  if (!isRating(mood) || !isRating(energy) || !isDate(updatedAt)) return null;
  const tagList = Array.isArray(tags) ? tags : [];
  return {
    date,
    mood,
    energy,
    tags: JOURNAL_TAGS.filter((tag) => tagList.includes(tag)),
    note: typeof note === "string" ? note.slice(0, NOTE_MAX_LENGTH) : "",
    updatedAt,
  };
}

function readScore(date: string, value: unknown): DailyScore | null {
  if (!DAY_KEY.test(date) || !isRecord(value)) return null;
  if (value.date !== date || !isDate(value.computedAt)) return null;
  if (!isRecord(value.recoveryInputs)) return null;
  return value as DailyScore;
}

function readProfile(value: unknown): HealthProfile {
  const profile = isRecord(value) ? value : {};
  const { birthDate, sex } = profile;
  return {
    birthDate:
      typeof birthDate === "string" && DAY_KEY.test(birthDate)
        ? birthDate
        : null,
    sex: sex === "female" || sex === "male" ? sex : null,
  };
}

/**
 * Reads a backup file's text. Throws a `BackupError` for a file that isn't a
 * backup, or one written by a newer version of the app. Entries that don't
 * look right are skipped rather than failing the whole restore.
 */
export function parseBackup(text: string): Backup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError("unreadable");
  }
  if (!isRecord(raw) || raw.app !== BACKUP_APP_ID) {
    throw new BackupError("not-backup");
  }
  if (typeof raw.version !== "number" || raw.version < 1) {
    throw new BackupError("not-backup");
  }
  if (raw.version > BACKUP_VERSION) throw new BackupError("newer-version");

  const journal = (Array.isArray(raw.journal) ? raw.journal : [])
    .map(readJournalEntry)
    .filter((entry): entry is JournalEntry => entry !== null);
  const scores: Record<string, DailyScore> = {};
  if (isRecord(raw.scores)) {
    for (const [date, value] of Object.entries(raw.scores)) {
      const score = readScore(date, value);
      if (score) scores[date] = score;
    }
  }
  return {
    app: BACKUP_APP_ID,
    version: raw.version,
    exportedAt: isDate(raw.exportedAt) ? raw.exportedAt : "",
    journal,
    scores,
    profile: readProfile(raw.profile),
  };
}

/**
 * Adds a backup's journal entries to the ones on the phone. Days missing here
 * are added; a day on both keeps whichever entry was saved last, so restoring
 * an older backup never overwrites a newer check-in.
 */
export function mergeJournal(
  local: JournalEntry[],
  incoming: JournalEntry[],
): { entries: JournalEntry[]; added: number; updated: number } {
  const byDate = new Map(local.map((entry) => [entry.date, entry]));
  let added = 0;
  let updated = 0;
  for (const entry of incoming) {
    const existing = byDate.get(entry.date);
    if (!existing) {
      added += 1;
      byDate.set(entry.date, entry);
    } else if (Date.parse(entry.updatedAt) > Date.parse(existing.updatedAt)) {
      updated += 1;
      byDate.set(entry.date, entry);
    }
  }
  const entries = [...byDate.values()].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return { entries, added, updated };
}

/** Fills in age or sex only where the phone has none; what's set here wins. */
export function mergeProfile(
  local: HealthProfile,
  incoming: HealthProfile,
): { profile: HealthProfile; filled: boolean } {
  const profile = {
    birthDate: local.birthDate ?? incoming.birthDate,
    sex: local.sex ?? incoming.sex,
  };
  const filled =
    profile.birthDate !== local.birthDate || profile.sex !== local.sex;
  return { profile, filled };
}
