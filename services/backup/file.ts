import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

const BACKUP_PREFIX = "allo-health-backup-";

/**
 * Writes the backup into the app's private cache and opens the share sheet, so
 * the person picks where it goes (Files, a computer, a USB stick). The app
 * itself never sends it anywhere. Older copies in the cache are removed first.
 */
export async function shareBackupFile(
  name: string,
  contents: string,
): Promise<void> {
  for (const entry of Paths.cache.list())
    if (entry instanceof File && entry.name.startsWith(BACKUP_PREFIX))
      entry.delete();
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(contents);
  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    UTI: "public.json",
    dialogTitle: "Save Allo Health backup",
  });
}

/**
 * Opens the system file picker and returns the chosen file's text, or null
 * if the picker was closed. Android also offers files that other apps saved
 * without a JSON type; the contents are checked before anything is restored.
 */
export async function pickBackupFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({
    mimeTypes:
      Platform.OS === "android"
        ? ["application/json", "application/octet-stream", "text/plain"]
        : ["application/json"],
  });
  if (picked.canceled) return null;
  return picked.result.text();
}
