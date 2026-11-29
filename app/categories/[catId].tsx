import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  TouchableOpacity,
  ImageBackground,
  Text,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import i18n from "@/i18next/i18n";
// استبدلنا apiClient بـ Firebase
import { db } from "@/src/api/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  limit,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import RecipeSkeleton from "../../components/RecipeSkeleton";

const PAGE_SIZE = 20;
const DEFAULT_MEAL_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80";

export default function CategoryMealsScreen() {
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [categoryAr, setCategoryAr] = useState("");
  const router = useRouter();
  const params = useLocalSearchParams();
  const categoryName = params.catId as string;
  const isRTL = i18n.language === "ar";

  const lastDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const requestIdRef = useRef(0);

  const fetchCategoryPage = useCallback(
    async (
      category: string,
      cursor: QueryDocumentSnapshot<DocumentData> | null
    ) => {
      const recipesRef = collection(db, "recipes");
      const baseConstraints = [where("category", "==", category)];
      const q = cursor
        ? query(
            recipesRef,
            ...baseConstraints,
            startAfter(cursor),
            limit(PAGE_SIZE)
          )
        : query(recipesRef, ...baseConstraints, limit(PAGE_SIZE));

      const snapshot = await getDocs(q);
      const data: any[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      const nextLastDoc =
        snapshot.docs.length > 0
          ? snapshot.docs[snapshot.docs.length - 1]
          : null;

      return {
        data,
        lastDoc: nextLastDoc,
        canLoadMore: snapshot.docs.length === PAGE_SIZE,
      };
    },
    []
  );

  useEffect(() => {
    if (!categoryName) return;

    const currentRequestId = ++requestIdRef.current;
    let isMounted = true;

    const fetchMeals = async () => {
      try {
        setLoading(true);
        setHasMore(false);
        lastDocRef.current = null;
        setCategoryAr("");

        const { data, lastDoc, canLoadMore } = await fetchCategoryPage(
          categoryName,
          null
        );
        if (!isMounted || currentRequestId !== requestIdRef.current) return;

        setMeals(data);
        lastDocRef.current = lastDoc;
        setHasMore(canLoadMore);

        const first = data.length > 0 ? data[0] : null;
        setCategoryAr(first?.categoryAr || "");
      } catch (error) {
        console.error("Error fetching category meals:", error);
        if (isMounted && currentRequestId === requestIdRef.current) {
          setMeals([]);
          setHasMore(false);
        }
      } finally {
        if (isMounted && currentRequestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    void fetchMeals();

    return () => {
      isMounted = false;
    };
  }, [categoryName, fetchCategoryPage]);

  const handleLoadMore = async () => {
    if (!hasMore || loadingMore || !lastDocRef.current || !categoryName) return;

    const currentRequestId = requestIdRef.current;
    try {
      setLoadingMore(true);
      const { data, lastDoc, canLoadMore } = await fetchCategoryPage(
        categoryName,
        lastDocRef.current
      );
      if (currentRequestId !== requestIdRef.current) return;

      setMeals((prev) => {
        const seenIds = new Set(
          prev.map((m, idx) => String(m.id || m._id || m.idMeal || idx))
        );
        const uniqueIncoming = data.filter(
          (m, idx) => !seenIds.has(String(m.id || m._id || m.idMeal || idx))
        );
        return [...prev, ...uniqueIncoming];
      });
      lastDocRef.current = lastDoc ?? lastDocRef.current;
      setHasMore(canLoadMore);
    } catch (error) {
      console.error("Error loading more category meals:", error);
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  };

  const MealCard = ({ item, index }: { item: any; index: number }) => {
    const [imgError, setImgError] = useState(false);

    const mealTitle = isRTL
      ? item.titleAr || item.title || item.strMeal
      : item.title || item.strMeal || item.titleAr;

    const rawImage =
      item.image || item.imageUrl || item.thumbUrl || item.strMealThumb;

    const imageUrl =
      !imgError &&
      rawImage &&
      typeof rawImage === "string" &&
      rawImage.trim() !== ""
        ? rawImage
        : DEFAULT_MEAL_IMAGE;

    const mealId = item.id || item._id || item.idMeal;
    const cardHeight = index % 2 === 0 ? 195 : 165;

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() =>
          router.push({
            pathname: "/details/[mealId]",
            params: { mealId: String(mealId) },
          })
        }
        className="m-1.5"
      >
        <ImageBackground
          source={{ uri: imageUrl }}
          className="rounded-2xl overflow-hidden bg-gray-800"
          style={{ height: cardHeight }}
          imageStyle={{ resizeMode: "cover" }}
          onError={() => setImgError(true)}
        >
          <LinearGradient
            colors={["transparent", "rgba(0, 0, 0, 0.85)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            className="flex-1 justify-end p-4"
          >
            <Text
              numberOfLines={2}
              className={`text-white font-bold text-base leading-5 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {mealTitle}
            </Text>
          </LinearGradient>
        </ImageBackground>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-background dark:bg-darkBackground"
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View className="items-center justify-center px-4 py-4 bg-background dark:bg-darkBackground">
        <TouchableOpacity
          onPress={() => router.back()}
          className={`absolute ${isRTL ? "right-4" : "left-4"} p-2 rounded-full bg-black`}
        >
          {isRTL ? (
            <Ionicons name="arrow-forward" size={24} color="#FD802E" />
          ) : (
            <Ionicons name="arrow-back" size={24} color="#FD802E" />
          )}
        </TouchableOpacity>
        <Text className="text-2xl font-bold truncate text-center text-primary dark:text-darkPrimary">
          {isRTL ? categoryAr || categoryName : categoryName}
        </Text>
      </View>

      {/* Content */}
      {loading ? (
        <RecipeSkeleton />
      ) : meals.length > 0 ? (
        <FlashList
          data={meals}
          renderItem={({ item, index }) => <MealCard item={item} index={index} />}
          keyExtractor={(item, index) =>
            item.id || item._id || String(index)
          }
          numColumns={2}
          masonry
          contentContainerStyle={{ paddingVertical: 8, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            hasMore ? (
              <View className="items-center mt-4 mb-6">
                <TouchableOpacity
                  onPress={() => void handleLoadMore()}
                  disabled={loadingMore}
                  activeOpacity={0.8}
                  className="px-6 py-3 rounded-full bg-primary dark:bg-darkPrimary min-w-[150px] items-center justify-center"
                >
                  {loadingMore ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text className="text-white dark:text-black font-bold text-sm">
                      {isRTL ? "عرض المزيد" : "Load More"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-gray-500 dark:text-gray-300 text-lg font-semibold text-center">
            {isRTL ? "لا توجد وجبات في هذا التصنيف" : "No meals found"}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}