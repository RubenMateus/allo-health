import * as Haptics from "expo-haptics";
import {
  ArchiveRestore,
  DatabaseBackup,
  Share,
  type LucideIcon,
} from "lucide-react-native";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { Card, Hairline } from "@/components/ui/primitives";
import { useBackup } from "@/hooks/useBackup";
import type { Backup, RestoreResult } from "@/services/backup";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatSyncedAt } from "@/utils/formatters";

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

/** "12 journal entries · 300 days of scores · age and sex" */
export function describeBackup(backup: Backup): string {
  const parts = [
    plural(backup.journal.length, "journal entry", "journal entries"),
    `${plural(Object.keys(backup.scores).length, "day")} of scores`,
  ];
  if (backup.profile.birthDate || backup.profile.sex) parts.push("age and sex");
  return parts.join(" · ");
}

export function describeRestore(result: RestoreResult): string {
  const parts: string[] = [];
  if (result.journalAdded)
    parts.push(plural(result.journalAdded, "journal entry", "journal entries"));
  if (result.journalUpdated)
    parts.push(`${plural(result.journalUpdated, "newer check-in")}`);
  if (result.scoresAdded)
    parts.push(`${plural(result.scoresAdded, "day")} of scores`);
  if (result.profileFilled) parts.push("your age and sex");
  if (!parts.length)
    return "Everything in this backup is already on your phone.";
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
  return `Restored ${list}.`;
}

/** Export to a file through the share sheet, and restore one back, in Settings. */
export function BackupCard() {
  const { colors } = useTheme();
  const backup = useBackup();
  const { state, busy, ready } = backup;

  const confirming = state.step === "confirm" || state.step === "restoring";

  return (
    <Card>
      <View className="flex-row items-center gap-md">
        <View className="w-[38px] h-[38px] rounded-md bg-primary-wash items-center justify-center">
          <DatabaseBackup color={colors.primary} size={18} />
        </View>
        <View className="flex-1 gap-2xs">
          <Text className="type-subheading text-text">
            Journal and score history
          </Text>
          <Text className="type-caption text-text-subtle">
            {backup.lastBackupAt
              ? `Last exported ${formatSyncedAt(backup.lastBackupAt)}`
              : "Not backed up yet"}
          </Text>
        </View>
      </View>
      <Hairline className="my-lg" />

      {confirming ? (
        <View className="gap-md">
          <View className="gap-2xs">
            <Text className="type-subheading text-text">
              {state.backup.exportedAt
                ? `Backup from ${formatSyncedAt(state.backup.exportedAt)}`
                : "Backup file"}
            </Text>
            <Text className="type-caption text-text-muted">
              {describeBackup(state.backup)}
            </Text>
          </View>
          <Text className="type-caption text-text-subtle">
            Adds what&apos;s missing on this phone. Nothing here is deleted, and
            a day on both keeps the check-in saved last.
          </Text>
          <View className="flex-row gap-sm">
            <ActionButton
              label="Cancel"
              variant="secondary"
              disabled={state.step === "restoring"}
              onPress={backup.cancel}
              className="flex-1"
            />
            <ActionButton
              label={state.step === "restoring" ? "Restoring" : "Restore"}
              Icon={ArchiveRestore}
              busy={state.step === "restoring"}
              disabled={state.step === "restoring"}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                void backup.confirmRestore();
              }}
              className="flex-1"
            />
          </View>
        </View>
      ) : (
        <View className="gap-sm">
          <ActionButton
            label={state.step === "exporting" ? "Preparing" : "Export backup"}
            Icon={Share}
            busy={state.step === "exporting"}
            disabled={busy || !ready}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              void backup.exportNow();
            }}
          />
          <ActionButton
            label="Restore from file"
            variant="secondary"
            Icon={ArchiveRestore}
            busy={state.step === "picking"}
            disabled={busy || !ready}
            onPress={() => {
              void Haptics.selectionAsync();
              void backup.pickFile();
            }}
          />
          {state.step === "restored" ? (
            <Text className="type-caption text-primary mt-xs">
              {describeRestore(state.result)}
            </Text>
          ) : state.step === "failed" ? (
            <Text className="type-caption text-error mt-xs">
              {state.message}
            </Text>
          ) : (
            <Text className="type-caption text-text-subtle mt-xs">
              Saves a file you keep, in Files, a cloud drive or on a computer.
              The app never uploads it. Restore it on a new phone to bring your
              check-ins and past scores back.
            </Text>
          )}
        </View>
      )}
    </Card>
  );
}

function ActionButton({
  label,
  Icon,
  onPress,
  busy = false,
  disabled = false,
  variant = "primary",
  className,
}: {
  label: string;
  Icon?: LucideIcon;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const { colors } = useTheme();
  const primary = variant === "primary";
  const tint = primary ? colors.canvas : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "h-[46px] rounded-full flex-row items-center justify-center gap-sm active:opacity-70",
        primary
          ? "bg-primary-bright"
          : "border border-outline-soft bg-surface-high",
        disabled && "opacity-60",
        className,
      )}
    >
      {busy ? (
        <ActivityIndicator color={tint} size="small" />
      ) : Icon ? (
        <Icon color={tint} size={16} strokeWidth={2.4} />
      ) : null}
      <Text
        className={cn("type-subheading", primary ? "text-canvas" : "text-text")}
      >
        {label}
      </Text>
    </Pressable>
  );
}
