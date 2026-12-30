import { type ReactNode } from "react";
import { Text, View } from "react-native";

/** A workout card's icon, title and optional trailing badge. */
export function CardTitle({
  icon,
  title,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  trailing?: ReactNode;
}) {
  return (
    <View className="flex-row items-center gap-sm">
      {icon}
      <Text className="type-subheading text-text flex-1">{title}</Text>
      {trailing}
    </View>
  );
}
