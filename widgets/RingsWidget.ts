import type { RingsWidgetProps } from "@/services/widgets/rings";

type Entry = { date: Date; props: RingsWidgetProps };

/** Web (dev only) has no widgets; the iOS and Android files hold the real ones. */
export const ringsWidget: {
  updateSnapshot(props: RingsWidgetProps): void;
  updateTimeline(entries: Entry[]): void;
} | null = null;
