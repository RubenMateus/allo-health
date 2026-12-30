import { useEffect } from "react";

import { useHealthDashboard } from "@/hooks/useHealthDashboard";
import { syncRingsWidget } from "@/services/widgets/sync";

/** Keeps the home and lock screen widgets on today's scores while the app runs. */
export function useWidgetSync() {
  const { data } = useHealthDashboard();
  const today = data?.today;
  const source = data?.source;
  useEffect(() => {
    if (today && source) syncRingsWidget(today, source);
  }, [today, source]);
}
