import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function CategoriesSkeleton() {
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

  return (
    <View className="flex-row flex-wrap px-2 flex-1 pt-2">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
        <View key={item} className="w-1/2 p-1.5" style={{ height: 170 }}>
          <Animated.View
            style={{ opacity }}
            className="relative bg-neutral-300 dark:bg-neutral-800 rounded-2xl w-full h-full overflow-hidden border border-neutral-200/60 dark:border-neutral-700/60"
          >
            {/* محاكاة أيقونة ChefHat في الزاوية اليسرى العليا */}
            <View className="absolute top-3 left-3 z-10">
              <View className="bg-black/30 dark:bg-black/50 rounded-full w-9 h-9" />
            </View>

            {/* التدرج السفلي ومحاكاة اسم التصنيف */}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.3)"]}
              className="absolute bottom-0 left-0 right-0 p-4 pt-10 justify-end"
            >
              {/* اسم التصنيف */}
              <View className="w-3/4 h-4 rounded-md bg-white/40 dark:bg-neutral-500/50 mb-2" />
              {/* عدد الوصفات */}
              <View className="w-1/3 h-3 rounded-md bg-white/30 dark:bg-neutral-500/40" />
            </LinearGradient>
          </Animated.View>
        </View>
      ))}
    </View>
  );
}