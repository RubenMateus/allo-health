import { Gauge, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  monospacedDigit,
  privacySensitive,
  tint,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_ENERGY_WIDGET,
  type EnergyWidgetProps,
} from "@/services/widgets/energy";

// Runs in the widget extension as a string (see RingsWidget.ios.tsx): no
// imports or outside values inside the function. Lock screen sizes are
// privacySensitive, so iOS shows placeholders there until the phone is unlocked.
const EnergyWidget = (props: EnergyWidgetProps, env: WidgetEnvironment) => {
  "widget";
  const colors =
    env.colorScheme === "light" ? props.colors.light : props.colors.dark;
  const shown = props.energy === null ? "--" : `${props.energy}%`;
  const url = "allohealth://energy";
  const background = containerBackground(colors.canvas, "widget");
  const fill = {
    type: "linearGradient" as const,
    colors: [colors.recovery, colors.energy],
    startPoint: { x: 0, y: 0.5 },
    endPoint: { x: 1, y: 0.5 },
  };
  const bar = (
    <Gauge
      value={props.energy ?? 0}
      min={0}
      max={100}
      modifiers={[gaugeStyle("linearCapacity"), tint(fill)]}
    >
      <Text>Energy</Text>
    </Gauge>
  );

  if (env.widgetFamily === "accessoryCircular") {
    return (
      <Gauge
        value={props.energy ?? 0}
        min={0}
        max={100}
        currentValueLabel={
          <Text
            modifiers={[font({ size: 15, weight: "bold", design: "rounded" })]}
          >
            {props.energy === null ? "--" : `${props.energy}`}
          </Text>
        }
        modifiers={[
          gaugeStyle("circularCapacity"),
          widgetURL(url),
          background,
          privacySensitive(),
        ]}
      >
        <Text>Energy</Text>
      </Gauge>
    );
  }

  if (env.widgetFamily === "accessoryRectangular") {
    return (
      <VStack
        alignment="leading"
        spacing={3}
        modifiers={[widgetURL(url), background, privacySensitive()]}
      >
        <Text
          modifiers={[font({ size: 15, weight: "bold", design: "rounded" })]}
        >
          {`Energy ${shown}`}
        </Text>
        {bar}
        <Text modifiers={[font({ size: 12 })]}>
          {props.lastCharged ?? props.footer}
        </Text>
      </VStack>
    );
  }

  return (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        frame({ maxWidth: 400, maxHeight: 400, alignment: "topLeading" }),
        widgetURL(url),
        background,
      ]}
    >
      <Text
        modifiers={[
          font({ size: 11, weight: "semibold" }),
          foregroundStyle(colors.subtle),
        ]}
      >
        {props.sample ? "ENERGY BANK · SAMPLE" : "ENERGY BANK"}
      </Text>
      <Spacer />
      <Text
        modifiers={[
          font({ size: 40, weight: "bold", design: "rounded" }),
          monospacedDigit(),
          foregroundStyle(colors.text),
        ]}
      >
        {shown}
      </Text>
      {bar}
      <Text modifiers={[font({ size: 11 }), foregroundStyle(colors.subtle)]}>
        {props.charged === null || props.drained === null
          ? "No readings yet"
          : `+${props.charged} · −${props.drained} today`}
      </Text>
      <Text modifiers={[font({ size: 10 }), foregroundStyle(colors.subtle)]}>
        {props.footer}
      </Text>
    </VStack>
  );
};

export const energyWidget = createWidget<EnergyWidgetProps>(
  "AlloEnergy",
  EnergyWidget,
  EMPTY_ENERGY_WIDGET,
);
