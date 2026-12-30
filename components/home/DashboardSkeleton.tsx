import { View } from "react-native";

import { Card, SectionHeader } from "@/components/ui/primitives";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

/** Home's placeholder while the first dashboard load runs. */
export function DashboardSkeleton() {
  return (
    <View className="gap-md">
      <SectionHeader title="Daily readiness" eyebrow="SYNCING SIGNALS" />
      <Card>
        <View className="flex-row justify-between py-md">
          {[0, 1, 2].map((item) => (
            <SkeletonBlock
              key={item}
              className="w-[84px] h-[84px] rounded-full bg-surface-high"
            />
          ))}
        </View>
        <SkeletonBlock className="w-[70%] h-3 rounded-full bg-surface-high mt-lg self-center" />
      </Card>
      <View className="gap-md">
        <SectionHeader title="Stress & energy" />
        <Card>
          <SkeletonBlock className="w-[58%] h-[18px] rounded-full bg-surface-high" />
          <SkeletonBlock className="w-full h-[76px] rounded-md bg-surface-high mt-lg" />
          <SkeletonBlock className="w-[70%] h-3 rounded-full bg-surface-high mt-lg self-center" />
        </Card>
      </View>
      <View className="gap-md">
        <SectionHeader title="Nutrition & glucose" />
        <Card>
          <SkeletonBlock className="w-[58%] h-[18px] rounded-full bg-surface-high" />
          <SkeletonBlock className="w-full h-[76px] rounded-md bg-surface-high mt-lg" />
        </Card>
      </View>
    </View>
  );
}
