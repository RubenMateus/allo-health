import { Column, Text } from "@expo/ui/jetpack-compose";
import {
  background,
  cornerRadius,
  fillMaxSize,
  paddingAll,
} from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import {
  EMPTY_JOURNAL_WIDGET,
  type JournalWidgetProps,
} from "@/services/widgets/journal";

// Runs in the widget host as a string (see RingsWidget.android.tsx): no
// imports or outside values inside the function.
const JournalWidget = (props: JournalWidgetProps, env: WidgetEnvironment) => {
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
        openURL("allohealth://journal"),
      ]}
    >
      <Text color={colors.subtle} style={{ fontSize: 11 }}>
        JOURNAL
      </Text>
      <Text
        color={props.checkedIn ? colors.recovery : colors.text}
        style={{ fontSize: 28, fontWeight: "bold" }}
      >
        {props.checkedIn ? "✓" : "+"}
      </Text>
      <Text color={colors.text} style={{ fontSize: 15, fontWeight: "bold" }}>
        {props.checkedIn ? "Checked in" : "No check-in yet"}
      </Text>
      <Text color={colors.subtle} style={{ fontSize: 12 }}>
        {props.checkedIn ? (props.summary ?? "") : "Tap to check in"}
      </Text>
    </Column>
  );
};

export const journalWidget = createWidget<JournalWidgetProps>(
  "AlloJournal",
  JournalWidget,
  EMPTY_JOURNAL_WIDGET,
);
