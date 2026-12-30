import * as Haptics from "expo-haptics";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { Card, MetricLabel } from "@/components/ui/primitives";
import {
  energyLabels,
  JOURNAL_TAGS,
  moodLabels,
  NOTE_MAX_LENGTH,
  tagLabels,
  type JournalEntry,
  type JournalTag,
  type Rating,
} from "@/services/journal";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";

const ratings: Rating[] = [1, 2, 3, 4, 5];

/** Today's mood, energy, tags and note, saved on this phone. */
export function CheckInCard({
  date,
  entry,
  onSave,
}: {
  date: string;
  entry: JournalEntry | null;
  onSave: (draft: {
    date: string;
    mood: Rating;
    energy: Rating;
    tags: JournalTag[];
    note: string;
  }) => void;
}) {
  const { colors } = useTheme();
  const [mood, setMood] = useState<Rating | null>(entry?.mood ?? null);
  const [energy, setEnergy] = useState<Rating | null>(entry?.energy ?? null);
  const [tags, setTags] = useState<JournalTag[]>(entry?.tags ?? []);
  const [note, setNote] = useState(entry?.note ?? "");
  const canSave = mood !== null && energy !== null;

  const toggleTag = (tag: JournalTag) => {
    void Haptics.selectionAsync();
    setTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag],
    );
  };

  return (
    <Card className="gap-xl">
      <RatingScale
        label="Mood"
        value={mood}
        labels={moodLabels}
        onChange={setMood}
      />
      <RatingScale
        label="Energy"
        value={energy}
        labels={energyLabels}
        onChange={setEnergy}
      />

      <View className="gap-sm">
        <MetricLabel className="type-badge text-text-subtle">
          FACTORS
        </MetricLabel>
        <View className="flex-row flex-wrap gap-sm">
          {JOURNAL_TAGS.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <Pressable
                key={tag}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => toggleTag(tag)}
                className={cn(
                  "flex-row items-center gap-2xs min-h-[34px] px-md rounded-full border border-outline-soft bg-surface-elevated-prose",
                  selected && "border-primary-border bg-primary-wash",
                )}
              >
                {selected ? (
                  <Check color={colors.primary} size={12} strokeWidth={3} />
                ) : null}
                <Text
                  className={cn(
                    "type-body-small text-text-muted",
                    selected && "text-primary",
                  )}
                >
                  {tagLabels[tag]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-sm">
        <View className="flex-row items-center justify-between">
          <MetricLabel className="type-badge text-text-subtle">
            NOTE
          </MetricLabel>
          <Text className="type-mono-small text-text-subtle">
            {note.length}/{NOTE_MAX_LENGTH}
          </Text>
        </View>
        <TextInput
          accessibilityLabel="Journal note"
          value={note}
          onChangeText={setNote}
          maxLength={NOTE_MAX_LENGTH}
          multiline
          placeholder="How did you sleep, train and feel today?"
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          className="type-body min-h-[96px] text-text p-md rounded-md border border-outline-soft bg-canvas-deep"
          textAlignVertical="top"
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        disabled={!canSave}
        onPress={() => {
          if (mood === null || energy === null) return;
          onSave({ date, mood, energy, tags, note });
        }}
        className={cn(
          "min-h-[48px] rounded-full bg-primary-bright items-center justify-center",
          !canSave && "bg-surface-high",
          "active:opacity-70",
        )}
      >
        <Text
          className={cn(
            "type-subheading text-canvas",
            !canSave && "text-text-subtle",
          )}
        >
          {entry ? "Update check-in" : "Save check-in"}
        </Text>
      </Pressable>
    </Card>
  );
}

function RatingScale({
  label,
  value,
  labels,
  onChange,
}: {
  label: string;
  value: Rating | null;
  labels: Record<Rating, string>;
  onChange: (value: Rating) => void;
}) {
  return (
    <View className="gap-sm">
      <View className="flex-row items-center justify-between">
        <MetricLabel className="type-badge text-text-subtle">
          {label.toUpperCase()}
        </MetricLabel>
        <Text className="type-mono text-primary">
          {value === null ? "Not set" : labels[value]}
        </Text>
      </View>
      <View
        className="flex-row gap-2xs p-2xs rounded-full border border-outline-soft bg-surface-prose"
        accessibilityRole="radiogroup"
      >
        {ratings.map((rating) => {
          const selected = rating === value;
          return (
            <Pressable
              key={rating}
              accessibilityRole="radio"
              accessibilityLabel={`${label} ${labels[rating]}`}
              accessibilityState={{ selected }}
              onPress={() => {
                void Haptics.selectionAsync();
                onChange(rating);
              }}
              className={cn(
                "flex-1 min-h-[40px] rounded-full items-center justify-center",
                selected &&
                  "bg-surface-elevated-prose border border-primary-border",
              )}
            >
              <Text
                className={cn(
                  "type-subheading text-text-subtle",
                  selected && "text-text",
                )}
              >
                {rating}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
