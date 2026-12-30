import { useEffect } from "react";

import { useHealthDashboard } from "@/hooks/useHealthDashboard";
import {
  energyWidgetProps,
  energyWidgetTimeline,
} from "@/services/widgets/energy";
import {
  journalWidgetProps,
  journalWidgetTimeline,
} from "@/services/widgets/journal";
import {
  ringsWidgetProps,
  ringsWidgetTimeline,
} from "@/services/widgets/rings";
import { pushWidget } from "@/services/widgets/sync";
import { useTodayKey } from "@/stores/dayStore";
import { useJournalStore } from "@/stores/journalStore";
import { energyWidget } from "@/widgets/EnergyWidget";
import { journalWidget } from "@/widgets/JournalWidget";
import { ringsWidget } from "@/widgets/RingsWidget";

/** Keeps the home and lock screen widgets on today's data while the app runs. */
export function useWidgetSync() {
  const { data } = useHealthDashboard();
  const today = data?.today;
  const source = data?.source;
  useEffect(() => {
    if (!today || !source) return;
    const now = new Date();
    pushWidget(
      ringsWidget,
      ringsWidgetTimeline(ringsWidgetProps(today, source, now), now),
    );
    pushWidget(
      energyWidget,
      energyWidgetTimeline(energyWidgetProps(today, source, now), now),
    );
  }, [today, source]);

  const todayKey = useTodayKey();
  const hydrated = useJournalStore((state) => state.hydrated);
  const entry = useJournalStore(
    (state) => state.entries.find((item) => item.date === todayKey) ?? null,
  );
  useEffect(() => {
    if (!hydrated) return;
    const now = new Date();
    pushWidget(
      journalWidget,
      journalWidgetTimeline(journalWidgetProps(entry), now),
    );
  }, [entry, hydrated, todayKey]);
}
