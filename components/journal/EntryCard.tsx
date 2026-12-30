import { Trash2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { moodColor } from "@/components/journal/moodColor";
import { Card, Hairline, Pill } from "@/components/ui/primitives";
import {
  energyLabels,
  fromDayKey,
  moodLabels,
  tagLabels,
  type JournalEntry,
} from "@/services/journal";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";
import { formatDayLabel } from "@/utils/formatters";

/** One past check-in, with a delete button. */
export function EntryCard({
  entry,
  highlighted,
  onLayoutY,
  onDelete,
}: {
  entry: JournalEntry;
  /** The entry for the day chosen in the day strip. */
  highlighted: boolean;
  onLayoutY?: (y: number) => void;
  onDelete: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      testID={`journal-entry-${entry.date}`}
      accessibilityState={{ selected: highlighted }}
      onLayout={
        onLayoutY ? (event) => onLayoutY(event.nativeEvent.layout.y) : undefined
      }
    >
      <Card className={cn("gap-md", highlighted && "border-primary-border")}>
        <View className="flex-row items-center gap-md">
          <View
            className="w-[38px] h-[38px] rounded-md border bg-surface-elevated-prose items-center justify-center"
            style={{ borderColor: moodColor(colors, entry.mood) }}
          >
            <Text
              className="type-subheading"
              style={{ color: moodColor(colors, entry.mood) }}
            >
              {entry.mood}
            </Text>
          </View>
          <View className="flex-1 gap-2xs">
            <Text className="type-subheading text-text">
              {moodLabels[entry.mood]} mood · {energyLabels[entry.energy]}
            </Text>
            <Text className="type-mono text-text-subtle">
              {formatDayLabel(fromDayKey(entry.date))}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete entry for ${formatDayLabel(fromDayKey(entry.date))}`}
            hitSlop={8}
            onPress={onDelete}
            className="w-8 h-8 rounded-full items-center justify-center active:opacity-70"
          >
            <Trash2 color={colors.textSubtle} size={16} />
          </Pressable>
        </View>
        {entry.note ? (
          <Text className="type-body text-text-muted" numberOfLines={3}>
            {entry.note}
          </Text>
        ) : null}
        {entry.tags.length ? (
          <View className="flex-row flex-wrap gap-xs">
            {entry.tags.map((tag) => (
              <Pill key={tag}>{tagLabels[tag]}</Pill>
            ))}
          </View>
        ) : null}
        <Hairline />
        <View className="flex-row items-center gap-sm">
          <Text className="type-mono-small text-text-subtle">
            MOOD {entry.mood}/5
          </Text>
          <Text className="type-mono-small text-outline">•</Text>
          <Text className="type-mono-small text-text-subtle">
            ENERGY {entry.energy}/5
          </Text>
        </View>
      </Card>
    </View>
  );
}
