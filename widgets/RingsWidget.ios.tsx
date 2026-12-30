import { Gauge, HStack, Link, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  minimumScaleFactor,
  monospacedDigit,
  privacySensitive,
  scaleEffect,
  tint,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_RINGS_WIDGET,
  type RingsWidgetProps,
} from "@/services/widgets/rings";

type RingsConfiguration = { metric?: "recovery" | "strain" | "sleep" };

// The "widget" directive turns this function into a string that runs in the
// widget extension, so it can't use anything declared outside its own body:
// helpers live inside it, and theme colors arrive in props. The small and
// circular sizes show the score picked in the widget's settings (Recovery by
// default); medium shows all three. Lock screen sizes are privacySensitive,
// so iOS shows placeholders there until the phone is unlocked.
const RingsWidget = (
  props: RingsWidgetProps,
  env: WidgetEnvironment<RingsConfiguration>,
) => {
  "widget";
  const colors =
    env.colorScheme === "light" ? props.colors.light : props.colors.dark;
  const { canvas, text, subtle } = colors;
  const rings = {
    recovery: {
      label: "Recovery",
      short: "Rec",
      value: props.recovery,
      shown: props.recovery === null ? "--" : `${props.recovery}`,
      max: 100,
      status: props.recoveryStatus,
      color: colors.recovery,
      url: "allohealth://recovery",
    },
    strain: {
      label: "Strain",
      short: "Str",
      value: props.strain,
      shown: props.strain === null ? "--" : props.strain.toFixed(1),
      max: 21,
      status: props.strainStatus,
      color: colors.strain,
      url: "allohealth://strain",
    },
    sleep: {
      label: "Sleep",
      short: "Slp",
      value: props.sleep,
      shown: props.sleep === null ? "--" : `${props.sleep}`,
      max: 100,
      status: props.sleepStatus,
      color: colors.sleep,
      url: "allohealth://sleep",
    },
  };
  const order = [rings.strain, rings.recovery, rings.sleep];
  const picked =
    rings[env.configuration?.metric ?? "recovery"] ?? rings.recovery;
  const background = containerBackground(canvas, "widget");
  const hidden = privacySensitive();

  function ring(metric: typeof picked, scale: number, box: number) {
    return (
      <Gauge
        value={metric.value ?? 0}
        min={0}
        max={metric.max}
        currentValueLabel={
          <Text
            modifiers={[
              font({ size: 15, weight: "bold", design: "rounded" }),
              monospacedDigit(),
              minimumScaleFactor(0.5),
            ]}
          >
            {metric.shown}
          </Text>
        }
        modifiers={[
          gaugeStyle("circularCapacity"),
          tint(metric.color),
          scaleEffect(scale),
          frame({ width: box, height: box }),
        ]}
      >
        <Text>{metric.label}</Text>
      </Gauge>
    );
  }

  if (env.widgetFamily === "accessoryInline") {
    return (
      <Text modifiers={[widgetURL("allohealth://"), background, hidden]}>
        {order.map((metric) => `${metric.short} ${metric.shown}`).join(" · ")}
      </Text>
    );
  }

  if (env.widgetFamily === "accessoryCircular") {
    return (
      <Gauge
        value={picked.value ?? 0}
        min={0}
        max={picked.max}
        currentValueLabel={
          <Text
            modifiers={[font({ size: 16, weight: "bold", design: "rounded" })]}
          >
            {picked.shown}
          </Text>
        }
        modifiers={[
          gaugeStyle("circularCapacity"),
          widgetURL(picked.url),
          background,
          hidden,
        ]}
      >
        <Text>{picked.short}</Text>
      </Gauge>
    );
  }

  if (env.widgetFamily === "accessoryRectangular") {
    return (
      <VStack
        alignment="leading"
        spacing={1}
        modifiers={[widgetURL("allohealth://"), background, hidden]}
      >
        <Text
          modifiers={[font({ size: 15, weight: "bold", design: "rounded" })]}
        >
          {`${picked.label} ${picked.shown}${picked.max === 100 && picked.value !== null ? "%" : ""}`}
        </Text>
        {order
          .filter((metric) => metric !== picked)
          .map((metric) => (
            <Text
              key={metric.label}
              modifiers={[font({ size: 13, design: "rounded" })]}
            >
              {`${metric.label} ${metric.shown}`}
            </Text>
          ))}
      </VStack>
    );
  }

  if (env.widgetFamily === "systemMedium") {
    return (
      <VStack spacing={8} modifiers={[widgetURL("allohealth://"), background]}>
        <HStack>
          <Text
            modifiers={[
              font({ size: 12, weight: "bold" }),
              foregroundStyle(text),
            ]}
          >
            {props.sample ? "ALLO · SAMPLE" : "ALLO"}
          </Text>
          <Spacer />
          <Text modifiers={[font({ size: 11 }), foregroundStyle(subtle)]}>
            {props.footer}
          </Text>
        </HStack>
        <HStack>
          {order.map((metric) => (
            <Link key={metric.label} destination={metric.url}>
              <VStack spacing={4} modifiers={[frame({ maxWidth: 400 })]}>
                {ring(metric, 1.15, 68)}
                <Text
                  modifiers={[
                    font({ size: 11, weight: "semibold" }),
                    foregroundStyle(subtle),
                  ]}
                >
                  {metric.label.toUpperCase()}
                </Text>
                <Text
                  modifiers={[
                    font({ size: 12, weight: "semibold" }),
                    foregroundStyle(metric.color),
                  ]}
                >
                  {metric.status}
                </Text>
              </VStack>
            </Link>
          ))}
        </HStack>
      </VStack>
    );
  }

  return (
    <VStack spacing={6} modifiers={[widgetURL(picked.url), background]}>
      {ring(picked, 1.35, 80)}
      <Text
        modifiers={[
          font({ size: 13, weight: "semibold" }),
          foregroundStyle(text),
        ]}
      >
        {`${picked.label} · ${picked.status}`}
      </Text>
      <Text modifiers={[font({ size: 10 }), foregroundStyle(subtle)]}>
        {props.footer}
      </Text>
    </VStack>
  );
};

export const ringsWidget = createWidget<RingsWidgetProps, RingsConfiguration>(
  "AlloRings",
  RingsWidget,
  EMPTY_RINGS_WIDGET,
);
