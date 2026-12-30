import * as Haptics from "expo-haptics";
import { ChevronDown, Lock } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import { CheckInCard } from "@/components/journal/CheckInCard";
import { EntryCard } from "@/components/journal/EntryCard";
import { TagInsightsSection } from "@/components/journal/TagInsights";
import { WeekCard } from "@/components/journal/WeekCard";
import { TabHeader } from "@/components/navigation/TabHeader";
import { useHealthConnectSheet } from "@/components/permissions/useHealthConnectSheet";
import {
  Card,
  EmptyState,
  Pill,
  Screen,
  SectionHeader,
} from "@/components/ui/primitives";
import { useTagInsights } from "@/hooks/useTagInsights";
import {
  fromDayKey,
  summarizeWeek,
  toDayKey,
  type JournalEntry,
} from "@/services/journal";
import { useDayStore } from "@/stores/dayStore";
import { useJournalStore } from "@/stores/journalStore";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDayLabel } from "@/utils/formatters";

/** Past entries shown at first, and added per "Show more". */
export const PAST_ENTRIES_PAGE = 30;

export function JournalScreen() {
  const { colors } = useTheme();
  const entries = useJournalStore((state) => state.entries);
  const hydrated = useJournalStore((state) => state.hydrated);
  const loadFailed = useJournalStore((state) => state.loadFailed);
  const saveEntry = useJournalStore((state) => state.saveEntry);
  const deleteEntry = useJournalStore((state) => state.deleteEntry);

  const selectedDay = useDayStore((state) => state.selectedDay);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [pastListY, setPastListY] = useState<number | null>(null);
  const [entryY, setEntryY] = useState<number | null>(null);

  const today = toDayKey(new Date());
  const { todayEntry, pastEntries, week } = useMemo(
    () => ({
      todayEntry: entries.find((entry) => entry.date === today) ?? null,
      pastEntries: entries.filter((entry) => entry.date !== today),
      week: summarizeWeek(entries, today),
    }),
    [entries, today],
  );
  const [pageCount, setPageCount] = useState(1);
  const tagInsights = useTagInsights();

  const confirmDelete = (entry: JournalEntry) => {
    const remove = () => deleteEntry(entry.date);
    Alert.alert(
      "Delete entry?",
      `${formatDayLabel(fromDayKey(entry.date))} will be removed from this device.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: remove },
      ],
    );
  };

  const healthSheet = useHealthConnectSheet();

  // A past day with an entry: bring that entry into view once it is laid out.
  const highlightedIndex = pastEntries.findIndex(
    (entry) => entry.date === selectedDay,
  );
  const highlighted = highlightedIndex >= 0 ? selectedDay : null;
  // Newest first, a page at a time; always far enough to reach the chosen day.
  const visibleCount = Math.max(
    pageCount * PAST_ENTRIES_PAGE,
    highlightedIndex + 1,
  );
  const visibleEntries = pastEntries.slice(0, visibleCount);
  const hiddenCount = pastEntries.length - visibleEntries.length;
  useEffect(() => {
    if (highlighted === null || pastListY === null || entryY === null) return;
    scrollRef.current?.scrollTo({ y: pastListY + entryY, animated: true });
  }, [highlighted, pastListY, entryY]);

  return (
    <>
      <Screen scrollRef={scrollRef}>
        <TabHeader section="Journal" onConnectPress={healthSheet.open} />

        <View className="flex-row items-end gap-md mb-xl">
          <View className="flex-1 gap-2xs">
            <Text className="type-display text-text tracking-[-1px]">
              Journal
            </Text>
            <Text className="type-body-small text-text-muted">
              Daily check-ins, stored only on this phone
            </Text>
          </View>
          <View className="flex-row items-center gap-2xs px-md py-xs rounded-full border border-primary-border bg-primary-wash">
            <Lock color={colors.primary} size={12} strokeWidth={2.4} />
            <Text className="type-badge text-primary">ON-DEVICE</Text>
          </View>
        </View>

        <WeekCard week={week} today={today} />

        <View className="gap-md mt-section">
          <SectionHeader
            title="Today's check-in"
            trailing={
              todayEntry ? <Pill tone="positive">Logged</Pill> : undefined
            }
          />
          {loadFailed ? (
            <Card>
              <EmptyState
                title="Journal unavailable"
                detail="Your saved entries couldn't be read from this device. Restart the app to try again."
              />
            </Card>
          ) : hydrated ? (
            <CheckInCard
              // Remount when the stored entry changes so the form shows it.
              key={`${today}:${todayEntry?.updatedAt ?? "new"}`}
              date={today}
              entry={todayEntry}
              onSave={(draft) => {
                saveEntry(draft);
                void Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              }}
            />
          ) : (
            <Card>
              <View className="h-[220px] rounded-md bg-surface-elevated-prose" />
            </Card>
          )}
        </View>

        {hydrated && !loadFailed ? (
          <TagInsightsSection
            comparisons={tagInsights.comparisons}
            loading={tagInsights.loading}
          />
        ) : null}

        <View
          className="gap-md mt-section"
          onLayout={(event) => setPastListY(event.nativeEvent.layout.y)}
        >
          <SectionHeader
            title="Past entries"
            trailing={
              pastEntries.length ? (
                <Text className="type-mono text-text-subtle">
                  {pastEntries.length}{" "}
                  {pastEntries.length === 1 ? "entry" : "entries"}
                </Text>
              ) : undefined
            }
          />
          {pastEntries.length ? (
            <>
              {visibleEntries.map((entry) => (
                <EntryCard
                  key={entry.date}
                  entry={entry}
                  highlighted={entry.date === highlighted}
                  onLayoutY={entry.date === highlighted ? setEntryY : undefined}
                  onDelete={() => confirmDelete(entry)}
                />
              ))}
              {hiddenCount > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setPageCount(
                      Math.ceil(visibleCount / PAST_ENTRIES_PAGE) + 1,
                    );
                  }}
                  className="flex-row items-center justify-center gap-xs min-h-[40px] active:opacity-70"
                >
                  <Text className="type-caption text-text-muted">
                    {hiddenCount > PAST_ENTRIES_PAGE
                      ? `Show ${PAST_ENTRIES_PAGE} more · ${hiddenCount} left`
                      : `Show ${hiddenCount} more ${hiddenCount === 1 ? "entry" : "entries"}`}
                  </Text>
                  <ChevronDown color={colors.textMuted} size={14} />
                </Pressable>
              ) : null}
            </>
          ) : (
            <Card>
              <EmptyState
                title="No past entries yet"
                detail="Check in each day to see how mood and energy track with your recovery."
              />
            </Card>
          )}
        </View>
      </Screen>
      {healthSheet.sheet}
    </>
  );
}
