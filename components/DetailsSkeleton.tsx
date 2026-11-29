import React, { useEffect, useRef } from "react";
import { View, Animated, ScrollView } from "react-native";

export default function DetailsSkeleton() {
  const pulseAnim = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulseAnim]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-background dark:bg-darkBackground"
    >
      {/* صورة الوجبة العلوية */}
      <Animated.View
        style={{ opacity: pulseAnim }}
        className="w-full h-64 bg-neutral-300 dark:bg-neutral-800"
      />

      <View className="p-4">
        {/* عنوان الوصفة */}
        <Animated.View
          style={{ opacity: pulseAnim }}
          className="h-7 w-3/4 rounded-xl bg-neutral-300 dark:bg-neutral-800 mb-4 self-end"
        />

        {/* شبكة المربعات الأربعة */}
        <View className="flex-row flex-wrap justify-between gap-y-3 mb-5">
          {[1, 2, 3, 4].map((item) => (
            <Animated.View
              key={item}
              style={{ opacity: pulseAnim }}
              className="w-[48%] h-24 rounded-2xl bg-neutral-200 dark:bg-neutral-800 border border-neutral-300/50 dark:border-neutral-700/50"
            />
          ))}
        </View>

        {/* شريط تبديل اللغة */}
        <Animated.View
          style={{ opacity: pulseAnim }}
          className="h-14 w-full rounded-2xl bg-neutral-200 dark:bg-neutral-800 mb-5"
        />

        {/* عنوان المكونات */}
        <Animated.View
          style={{ opacity: pulseAnim }}
          className="h-6 w-28 rounded-lg bg-neutral-300 dark:bg-neutral-800 mb-3 self-end"
        />

        {/* قائمة المكونات */}
        <View className="mb-5 bg-primary/5 p-4 rounded-2xl gap-3">
          {[1, 2, 3, 4].map((row) => (
            <Animated.View
              key={row}
              style={{ opacity: pulseAnim }}
              className="h-4 w-full rounded-md bg-neutral-300 dark:bg-neutral-700"
            />
          ))}
        </View>

        {/* عنوان طريقة التحضير */}
        <Animated.View
          style={{ opacity: pulseAnim }}
          className="h-6 w-36 rounded-lg bg-neutral-300 dark:bg-neutral-800 mb-3 self-end"
        />

        {/* خطوات التحضير */}
        <View className="bg-primary/5 p-4 rounded-2xl gap-3 mb-8">
          {[1, 2, 3].map((step) => (
            <Animated.View
              key={step}
              style={{ opacity: pulseAnim }}
              className="h-4 w-full rounded-md bg-neutral-300 dark:bg-neutral-700"
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}