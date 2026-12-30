import type { HealthProfile } from "@/services/health/types";
import type { JournalEntry } from "@/services/journal/types";
import type { DailyScore } from "@/services/metrics/daily";

/** Bumped when the file layout changes in a way older builds can't read. */
export const BACKUP_VERSION = 1;
export const BACKUP_APP_ID = "allo-health";

/**
 * Everything the app keeps that Health can't give back: journal check-ins,
 * stored daily scores, and the age and sex typed in Settings. It is written to
 * a file on the phone and handed to the share sheet; nothing is uploaded.
 */
export type Backup = {
  app: typeof BACKUP_APP_ID;
  version: number;
  exportedAt: string;
  journal: JournalEntry[];
  scores: Record<string, DailyScore>;
  profile: HealthProfile;
};

/** What a restore added, for the confirmation line. */
export type RestoreResult = {
  journalAdded: number;
  journalUpdated: number;
  scoresAdded: number;
  profileFilled: boolean;
};
