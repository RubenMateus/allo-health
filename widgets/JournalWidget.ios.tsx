import {
  AccessoryWidgetBackground,
  Image,
  Spacer,
  Text,
  VStack,
  ZStack,
} from "@expo/ui/swift-ui";
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  privacySensitive,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_JOURNAL_WIDGET,
  type JournalWidgetProps,
} from "@/services/widgets/journal";

// Runs in the widget extension as a string (see RingsWidget.ios.tsx): no
// imports or outside values inside the function. Lock screen sizes are
// privacySensitive, so iOS shows placeholders there until the phone is unlocked.
const JournalWidget = (props: JournalWidgetProps, env: WidgetEnvironment) => {
  "widget";
  const colors =
    env.colorScheme === "light" ? props.colors.light : props.colors.dark;
  const url = "allohealth://journal";
  const background = containerBackground(colors.canvas, "widget");
  const symbol = props.checkedIn
    ? "checkmark.circle.fill"
    : "square.and.pencil";

  if (env.widgetFamily === "accessoryInline") {
    return (
      <Text modifiers={[widgetURL(url), background, privacySensitive()]}>
        {props.checkedIn
          ? `Journal ✓ ${props.summary ?? ""}`
          : "Journal · not checked in"}
      </Text>
    );
  }

  if (env.widgetFamily === "accessoryCircular") {
    return (
      <ZStack modifiers={[widgetURL(url), background]}>
        <AccessoryWidgetBackground />
        <VStack spacing={2}>
          <Image systemName={symbol} size={22} />
          <Text modifiers={[font({ size: 10, weight: "semibold" })]}>
            {props.checkedIn ? "Done" : "Journal"}
          </Text>
        </VStack>
      </ZStack>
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
        JOURNAL
      </Text>
      <Spacer />
      <Image
        systemName={symbol}
        size={30}
        color={props.checkedIn ? colors.recovery : colors.text}
      />
      <Text
        modifiers={[
          font({ size: 16, weight: "semibold" }),
          foregroundStyle(colors.text),
        ]}
      >
        {props.checkedIn ? "Checked in" : "No check-in yet"}
      </Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(colors.subtle)]}>
        {props.checkedIn
          ? `${props.summary ?? ""}${props.tags ? ` · ${props.tags}` : ""}`
          : "Tap to check in"}
      </Text>
    </VStack>
  );
};

export const journalWidget = createWidget<JournalWidgetProps>(
  "AlloJournal",
  JournalWidget,
  EMPTY_JOURNAL_WIDGET,
);
