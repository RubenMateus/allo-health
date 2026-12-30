import type { EnergyWidgetProps } from "@/services/widgets/energy";
import type { WidgetTarget } from "@/services/widgets/sync";

/** Web (dev only) has no widgets; the iOS and Android files hold the real ones. */
export const energyWidget: WidgetTarget<EnergyWidgetProps> | null = null;
