import {
  Box,
  CircularProgressIndicator,
  Column,
  Row,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
  size,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_RINGS_WIDGET,
  type RingsWidgetProps,
} from "@/services/widgets/rings";

// The "widget" directive turns this function into a string that runs in the
// widget host, so it can't use anything declared outside its own body:
// helpers live inside it, and theme colors arrive in props. `openURL` is a
// modifier the Android widget host understands but @expo/ui does not export yet.
const RingsWidget = (props: RingsWidgetProps, env: WidgetEnvironment) => {
  "widget";
  const colors =
    env.colorScheme === "light" ? props.colors.light : props.colors.dark;
  const openURL = (url: string) => ({ $type: "openURL", url }) as never;
  const rings = [
    {
      label: "STRAIN",
      value: props.strain,
      shown: props.strain === null ? "--" : props.strain.toFixed(1),
      max: 21,
      status: props.strainStatus,
      color: colors.strain,
      url: "allohealth://strain",
    },
    {
      label: "RECOVERY",
      value: props.recovery,
      shown: props.recovery === null ? "--" : `${props.recovery}`,
      max: 100,
      status: props.recoveryStatus,
      color: colors.recovery,
      url: "allohealth://recovery",
    },
    {
      label: "SLEEP",
      value: props.sleep,
      shown: props.sleep === null ? "--" : `${props.sleep}`,
      max: 100,
      status: props.sleepStatus,
      color: colors.sleep,
      url: "allohealth://sleep",
    },
  ];

  return (
    <Column
      horizontalAlignment="center"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(colors.canvas),
        cornerRadius(20),
        paddingAll(12),
        openURL("allohealth://"),
      ]}
    >
      <Text
        color={colors.subtle}
        style={{ fontSize: 11 }}
        modifiers={[paddingAll(2)]}
      >
        {`ALLO · ${props.footer}`}
      </Text>
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[fillMaxWidth()]}
      >
        {rings.map((ring) => (
          <Column
            key={ring.label}
            horizontalAlignment="center"
            modifiers={[width(96), openURL(ring.url)]}
          >
            <Box contentAlignment="center" modifiers={[size(64, 64)]}>
              <CircularProgressIndicator
                progress={Math.min(
                  1,
                  Math.max(0, (ring.value ?? 0) / ring.max),
                )}
                color={ring.color}
                trackColor={colors.track}
                modifiers={[size(64, 64)]}
              />
              <Text
                color={colors.text}
                style={{ fontSize: 18, fontWeight: "bold" }}
              >
                {ring.shown}
              </Text>
            </Box>
            <Text color={colors.subtle} style={{ fontSize: 11 }}>
              {ring.label}
            </Text>
            <Text
              color={ring.color}
              style={{ fontSize: 12, fontWeight: "bold" }}
            >
              {ring.status}
            </Text>
          </Column>
        ))}
      </Row>
    </Column>
  );
};

export const ringsWidget = createWidget<RingsWidgetProps>(
  "AlloRings",
  RingsWidget,
  EMPTY_RINGS_WIDGET,
);
