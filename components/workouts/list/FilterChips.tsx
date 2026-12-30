import * as Haptics from "expo-haptics";
import { Pressable, ScrollView, Text, View } from "react-native";

import { workoutKinds, type WorkoutKind } from "@/services/metrics/workouts";
import { spacing } from "@/theme/tokens";
import { cn } from "@/utils/cn";

export type Filter = "all" | WorkoutKind;

/** All, or one kind of workout, as a row of chips. */
export function FilterChips({
  kinds,
  value,
  onChange,
}: {
  kinds: typeof workoutKinds;
  value: Filter;
  onChange: (value: Filter) => void;
}) {
  const options: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    ...kinds.map((entry) => ({ value: entry.kind, label: entry.label })),
  ];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-sm"
      className="-mx-margin"
      contentContainerStyle={{ paddingHorizontal: spacing.margin }}
      accessibilityRole="tablist"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(option.value);
            }}
            className={cn(
              "min-h-[36px] px-lg rounded-full border flex-row items-center gap-xs",
              selected
                ? "bg-surface-highest border-outline"
                : "bg-surface border-outline-soft",
            )}
          >
            <Text
              className={cn(
                "type-caption",
                selected ? "text-text" : "text-text-muted",
              )}
            >
              {option.label}
            </Text>
            {selected ? (
              <View className="w-[6px] h-[6px] rounded-full bg-primary" />
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
