import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  BackupError,
  backupFileName,
  createBackup,
  mergeJournal,
  mergeProfile,
  parseBackup,
  type Backup,
  type RestoreResult,
} from "@/services/backup";
import { pickBackupFile, shareBackupFile } from "@/services/backup/file";
import {
  exportStoredScores,
  importStoredScores,
} from "@/services/scores/history";
import { scoreStorage } from "@/services/scores/storage";
import { useJournalStore } from "@/stores/journalStore";
import { useProfileStore } from "@/stores/profileStore";
import { useSettingsStore } from "@/stores/settingsStore";

/** Writes a backup file and opens the share sheet for it. */
export async function exportBackup(now = new Date()) {
  const { birthDate, sex } = useProfileStore.getState();
  const backup = createBackup(
    {
      journal: useJournalStore.getState().entries,
      scores: await exportStoredScores(scoreStorage),
      profile: { birthDate, sex },
    },
    now,
  );
  await shareBackupFile(backupFileName(now), JSON.stringify(backup));
  useSettingsStore.getState().markBackedUp(now);
}

/** Adds a backup's contents to what's on the phone; nothing here is deleted. */
export async function restoreBackup(
  backup: Backup,
  queryClient: QueryClient,
  now = new Date(),
): Promise<RestoreResult> {
  const journal = mergeJournal(
    useJournalStore.getState().entries,
    backup.journal,
  );
  if (journal.added || journal.updated)
    useJournalStore.setState({ entries: journal.entries });

  const scoresAdded = await importStoredScores(
    scoreStorage,
    backup.scores,
    now,
  );

  const profileStore = useProfileStore.getState();
  const profile = mergeProfile(
    { birthDate: profileStore.birthDate, sex: profileStore.sex },
    backup.profile,
  );
  if (profile.filled) profileStore.setProfile(profile.profile);

  // Pages showing stored scores read them again.
  if (scoresAdded) await queryClient.invalidateQueries();
  return {
    journalAdded: journal.added,
    journalUpdated: journal.updated,
    scoresAdded,
    profileFilled: profile.filled,
  };
}

export type BackupState =
  | { step: "idle" }
  | { step: "exporting" }
  | { step: "picking" }
  | { step: "confirm"; backup: Backup }
  | { step: "restoring"; backup: Backup }
  | { step: "restored"; result: RestoreResult }
  | { step: "failed"; message: string };

const errorMessages: Record<BackupError["reason"], string> = {
  unreadable: "That file couldn't be read. Pick the .json file the app saved.",
  "not-backup": "That file isn't an Allo Health backup.",
  "newer-version":
    "This backup was made by a newer version of Allo Health. Update the app, then try again.",
};

/** Export and the two-step restore (pick a file, then confirm) for Settings. */
export function useBackup() {
  const queryClient = useQueryClient();
  const lastBackupAt = useSettingsStore((state) => state.lastBackupAt);
  const journalReady = useJournalStore((state) => state.hydrated);
  const [state, setState] = useState<BackupState>({ step: "idle" });

  const busy =
    state.step === "exporting" ||
    state.step === "picking" ||
    state.step === "restoring";

  async function exportNow() {
    setState({ step: "exporting" });
    try {
      await exportBackup();
      setState({ step: "idle" });
    } catch {
      setState({
        step: "failed",
        message: "The backup couldn't be saved. Try again.",
      });
    }
  }

  async function pickFile() {
    setState({ step: "picking" });
    try {
      const text = await pickBackupFile();
      if (text === null) return setState({ step: "idle" });
      setState({ step: "confirm", backup: parseBackup(text) });
    } catch (error) {
      setState({
        step: "failed",
        message:
          error instanceof BackupError
            ? errorMessages[error.reason]
            : "That file couldn't be opened. Try again.",
      });
    }
  }

  async function confirmRestore() {
    if (state.step !== "confirm") return;
    const { backup } = state;
    setState({ step: "restoring", backup });
    try {
      const result = await restoreBackup(backup, queryClient);
      setState({ step: "restored", result });
    } catch {
      setState({
        step: "failed",
        message: "The backup couldn't be restored. Nothing was removed.",
      });
    }
  }

  return {
    state,
    busy,
    // The journal must be loaded first, or an export would miss it and a
    // restore would be overwritten when it finishes loading.
    ready: journalReady,
    lastBackupAt,
    exportNow,
    pickFile,
    confirmRestore,
    cancel: () => setState({ step: "idle" }),
  };
}
