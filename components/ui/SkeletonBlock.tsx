import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

/** A pulsing placeholder shape; size, radius and color come from `className`. */
export function SkeletonBlock({ className }: { className: string }) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withRepeat(withTiming(0.42, { duration: 900 }), -1, true),
  }));
  return <Animated.View className={className} style={animatedStyle} />;
}
