import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { ArrowRight, Sparkles } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { Card, Pill, SectionHeader } from "@/components/ui/primitives";
import {
  coachingEngine,
  coachingInputFrom,
  morningTargetStrain,
} from "@/services/coaching";
import type { DashboardData } from "@/services/health/dashboard";
import { useTheme } from "@/theme/ThemeProvider";

/** Today's training guidance; opens the readiness page. Only shown on today. */
export function CoachingSection({ data }: { data: DashboardData }) {
  const { colors } = useTheme();
  const coaching = coachingEngine.recommend(coachingInputFrom(data.today));
  const target = morningTargetStrain(data.today);
  if (!coaching || !target) return null;

  return (
    <View className="gap-md">
      <SectionHeader
        title="AI readiness"
        eyebrow="TRAINING GUIDANCE"
        trailing={<Sparkles color={colors.primary} size={17} />}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Readiness details"
        onPress={() => {
          void Haptics.selectionAsync();
          router.push("/readiness");
        }}
        className="active:opacity-80"
      >
        <Card elevated className="gap-md">
          <View className="flex-row items-center justify-between gap-sm">
            <Pill
              tone={
                coaching.mode === "push"
                  ? "positive"
                  : coaching.mode === "recover"
                    ? "warning"
                    : "neutral"
              }
            >
              {coaching.mode}
            </Pill>
            <Text className="type-mono-small text-text-subtle shrink text-right">
              TARGET STRAIN {target[0]}–{target[1]}
            </Text>
          </View>
          <Text className="type-heading text-text">
            {data.today.recovery === null || data.today.sleepScore === null
              ? "Waiting for enough signals"
              : coaching.title}
          </Text>
          <Text className="type-body-small text-text-muted">
            {data.today.recovery === null || data.today.sleepScore === null
              ? "Connect or sync more health data to personalize your daily recommendation."
              : coaching.message}
          </Text>
          <View className="flex-row items-center justify-between mt-xs">
            <Text className="type-badge text-text-subtle">
              ESTIMATE / NOT MEDICAL ADVICE
            </Text>
            <ArrowRight color={colors.primary} size={16} />
          </View>
        </Card>
      </Pressable>
    </View>
  );
}
