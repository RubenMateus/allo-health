import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { settingsStorage } from "@/services/settings/storage";
import type { ColorScheme } from "@/theme/tokens";

export type ThemePreference = ColorScheme | "system";

type SettingsStore = {
  themePreference: ThemePreference;
  lastSyncedAt: string | null;
  /** When a backup file was last made; null if never. */
  lastBackupAt: string | null;
  /** When the first-launch intro was finished; null shows it on next launch. */
  onboardingCompletedAt: string | null;
  completeOnboarding: (at?: Date) => void;
  resetOnboarding: () => void;
  setThemePreference: (preference: ThemePreference) => void;
  markSynced: (at?: Date) => void;
  markBackedUp: (at?: Date) => void;
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      // Dark is the app's original look, so it stays the default.
      themePreference: "dark",
      lastSyncedAt: null,
      lastBackupAt: null,
      onboardingCompletedAt: null,
      completeOnboarding: (at = new Date()) =>
        set({ onboardingCompletedAt: at.toISOString() }),
      resetOnboarding: () => set({ onboardingCompletedAt: null }),
      setThemePreference: (themePreference) => set({ themePreference }),
      markSynced: (at = new Date()) => set({ lastSyncedAt: at.toISOString() }),
      markBackedUp: (at = new Date()) =>
        set({ lastBackupAt: at.toISOString() }),
    }),
    {
      name: "allo-settings",
      version: 2,
      storage: createJSONStorage(() => settingsStorage),
      migrate: migrateSettings,
    },
  ),
);

/**
 * Upgrades saved settings. Installs from before the intro existed (v1) see it
 * once after updating; later versions keep whatever was saved.
 */
export function migrateSettings(persisted: unknown, version: number) {
  const state = (persisted ?? {}) as Record<string, unknown>;
  if (version < 2) return { ...state, onboardingCompletedAt: null };
  return state;
}

/** The scheme to render, given the user's choice and the OS appearance. */
export function resolveColorScheme(
  preference: ThemePreference,
  system: string | null | undefined,
): ColorScheme {
  if (preference !== "system") return preference;
  return system === "light" ? "light" : "dark";
}
