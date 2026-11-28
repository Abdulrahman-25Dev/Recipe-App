import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function RecipeSkeleton() {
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
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <View key={item} className="w-1/2 p-1.5" style={{ height: 225 }}>
          <Animated.View
            style={{ opacity }}
            className="relative bg-neutral-300 dark:bg-neutral-800 rounded-3xl w-full h-full overflow-hidden border border-neutral-200/60 dark:border-neutral-700/60"
          >
            {/* محاكاة زر المفضلة في أعلى البطاقة */}
            {/* <View className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/30 dark:bg-black/30" /> */}

            {/* التدرج السفلي ومحاكاة نص التصنيف والعنوان */}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.22)"]}
              className="absolute bottom-0 left-0 right-0 p-3 pt-10 justify-end"
            >
              {/* سطر صغير للتصنيف */}
              <View className="w-16 h-2.5 rounded-full bg-white/40 dark:bg-neutral-500/50 mb-2" />
              {/* سطران لعنوان الوصفة */}
              <View className="w-4/5 h-3.5 rounded-full bg-white/60 dark:bg-neutral-400/60 mb-1.5" />
              <View className="w-3/5 h-3.5 rounded-full bg-white/50 dark:bg-neutral-500/50" />
            </LinearGradient>
          </Animated.View>
        </View>
      ))}
    </View>
  );
}