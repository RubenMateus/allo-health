import type { JournalWidgetProps } from "@/services/widgets/journal";
import type { WidgetTarget } from "@/services/widgets/sync";

/** Web (dev only) has no widgets; the iOS and Android files hold the real ones. */
export const journalWidget: WidgetTarget<JournalWidgetProps> | null = null;
