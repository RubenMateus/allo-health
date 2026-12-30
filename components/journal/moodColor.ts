import { type Rating } from "@/services/journal";
import { type ColorTokens } from "@/theme/tokens";

/** The color for a mood rating, from low (red) to great (green). */
export function moodColor(colors: ColorTokens, mood: Rating) {
  return {
    1: colors.strainEnd,
    2: colors.stress,
    3: colors.vo2,
    4: colors.moodGood,
    5: colors.primary,
  }[mood];
}
