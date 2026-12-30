import type { RingsWidgetProps } from "@/services/widgets/rings";
import type { WidgetTarget } from "@/services/widgets/sync";

/** Web (dev only) has no widgets; the iOS and Android files hold the real ones. */
export const ringsWidget: WidgetTarget<RingsWidgetProps> | null = null;
