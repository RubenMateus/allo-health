import {
  Column,
  LinearProgressIndicator,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
} from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_ENERGY_WIDGET,
  type EnergyWidgetProps,
} from "@/services/widgets/energy";

// Runs in the widget host as a string (see RingsWidget.android.tsx): no
// imports or outside values inside the function.
const EnergyWidget = (props: EnergyWidgetProps, env: WidgetEnvironment) => {
  "widget";
  const colors =
    env.colorScheme === "light" ? props.colors.light : props.colors.dark;
  const openURL = (url: string) => ({ $type: "openURL", url }) as never;
  return (
    <Column
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(colors.canvas),
        cornerRadius(20),
        paddingAll(14),
        openURL("allohealth://energy"),
      ]}
    >
      <Text color={colors.subtle} style={{ fontSize: 11 }}>
        {props.sample ? "ENERGY BANK · SAMPLE" : "ENERGY BANK"}
      </Text>
      <Text color={colors.text} style={{ fontSize: 34, fontWeight: "bold" }}>
        {props.energy === null ? "--" : `${props.energy}%`}
      </Text>
      <LinearProgressIndicator
        progress={Math.min(1, Math.max(0, (props.energy ?? 0) / 100))}
        color={colors.energy}
        trackColor={colors.track}
        modifiers={[fillMaxWidth(), paddingAll(2)]}
      />
      <Text color={colors.subtle} style={{ fontSize: 11 }}>
        {props.charged === null || props.drained === null
          ? "No readings yet"
          : `+${props.charged} · −${props.drained}`}
      </Text>
      <Text color={colors.subtle} style={{ fontSize: 10 }}>
        {props.footer}
      </Text>
    </Column>
  );
};

export const energyWidget = createWidget<EnergyWidgetProps>(
  "AlloEnergy",
  EnergyWidget,
  EMPTY_ENERGY_WIDGET,
);
