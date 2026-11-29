import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const SEARCH_SKELETON_ITEMS = [
  { id: 1, height: 228 },
  { id: 2, height: 196 },
  { id: 3, height: 196 },
  { id: 4, height: 228 },
  { id: 5, height: 228 },
  { id: 6, height: 196 },
];

export default function SearchSkeleton() {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const leftColumn = SEARCH_SKELETON_ITEMS.filter((_, idx) => idx % 2 === 0);
  const rightColumn = SEARCH_SKELETON_ITEMS.filter((_, idx) => idx % 2 !== 0);

  const renderCard = (item: { id: number; height: number }) => (
    <View key={item.id} className="p-1.5" style={{ height: item.height }}>
      <Animated.View
        style={{ opacity }}
        className="relative bg-neutral-300 dark:bg-neutral-800 rounded-3xl w-full h-full overflow-hidden border border-neutral-200/60 dark:border-neutral-700/60"
      >
        {/* محاكاة شارة التصنيف أعلى البطاقة */}
        <View className="absolute top-3 right-3 w-14 h-7 rounded-full bg-white/30 dark:bg-black/30" />

        {/* التدرج السفلي ومحاكاة عنوان الوصفة والمنطقة */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.22)"]}
          className="absolute bottom-0 left-0 right-0 p-3 pt-10 justify-end"
        >
          <View className="w-4/5 h-3.5 rounded-full bg-white/60 dark:bg-neutral-400/60 mb-1.5" />
          <View className="w-3/5 h-3 rounded-full bg-white/45 dark:bg-neutral-500/50 mb-1.5" />
          <View className="w-16 h-2.5 rounded-full bg-white/40 dark:bg-neutral-500/50" />
        </LinearGradient>
      </Animated.View>
    </View>
  );

  return (
    <View className="flex-row px-2 flex-1 pt-2">
      <View className="flex-1">{leftColumn.map(renderCard)}</View>
      <View className="flex-1">{rightColumn.map(renderCard)}</View>
    </View>
  );
}