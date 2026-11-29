import { useEffect, useRef, useState, useCallback } from "react";
import {
  Text,
  View,
  ActivityIndicator,
  Pressable,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { Redirect, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
  limit,
  query,
  startAfter,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { Coffee, Salad, UtensilsCrossed } from "lucide-react-native";

import { auth, db } from "../../src/api/firebase";
import RecipeSkeleton from "../../components/RecipeSkeleton";
import {
  getLocalizedMealName,
  useAppLanguage,
} from "../../src/utils/localizedMeal";

const PAGE_SIZE = 20;
const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=500&q=80";

type Meal = {
  id?: string;
  _id?: string;
  idMeal?: string;
  name?:
    | {
        en: string;
        ar: string;
      }
    | string;
  title?: string;
  titleAr?: string;
  image?: string;
  imageUrl?: string;
  thumbUrl?: string;
  strMealThumb?: string;
  thumbnail?: string;
  category?: string;
};

const CATEGORY_LABEL_KEYS: Record<string, string> = {
  Chicken: "chicken",
  Seafood: "seafood",
  Beef: "beef",
  Lamb: "lamb",
};

const CATEGORIES = ["Chicken", "Seafood", "Beef", "Lamb"];

const getGreetingKey = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "greeting morning";
  if (hour < 18) return "greeting afternoon";
  return "greeting evening";
};

export default function Index() {
  const { t } = useTranslation();
  const { language, isRTL } = useAppLanguage();

  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState("Chicken");

  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);

  const lastDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthed(!!user);
      setAuthChecked(true);
    });
    return unsubscribe;
  }, []);

  const fetchCategoryPage = useCallback(
    async (category: string, cursor: QueryDocumentSnapshot<DocumentData> | null) => {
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
      const nextItems: Meal[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Meal),
      }));
      const nextLastDoc =
        snapshot.docs.length > 0
          ? snapshot.docs[snapshot.docs.length - 1]
          : null;

      return {
        items: nextItems,
        lastDoc: nextLastDoc,
        canLoadMore: snapshot.docs.length === PAGE_SIZE,
      };
    },
    []
  );

  useEffect(() => {
    if (!authChecked || !isAuthed) return;

    const currentRequestId = ++requestIdRef.current;
    let isMounted = true;

    const loadInitialMeals = async () => {
      try {
        setLoading(true);
        setHasMore(false);
        lastDocRef.current = null;

        const { items, lastDoc, canLoadMore } = await fetchCategoryPage(
          activeCategory,
          null
        );
        if (!isMounted || currentRequestId !== requestIdRef.current) return;

        setMeals(items);
        lastDocRef.current = lastDoc;
        setHasMore(canLoadMore);
      } catch (error) {
        console.error("Error fetching meals:", error);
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

    void loadInitialMeals();

    return () => {
      isMounted = false;
    };
  }, [activeCategory, authChecked, isAuthed, fetchCategoryPage]);

  const handleLoadMore = async () => {
    if (!hasMore || loadingMore || !lastDocRef.current) return;

    const currentRequestId = requestIdRef.current;
    try {
      setLoadingMore(true);
      const { items, lastDoc, canLoadMore } = await fetchCategoryPage(
        activeCategory,
        lastDocRef.current
      );
      if (currentRequestId !== requestIdRef.current) return;

      setMeals((prev) => {
        const seenIds = new Set(
          prev.map((m, idx) => String(m.id || m._id || m.idMeal || idx))
        );
        const uniqueIncoming = items.filter(
          (m, idx) => !seenIds.has(String(m.id || m._id || m.idMeal || idx))
        );
        return [...prev, ...uniqueIncoming];
      });
      lastDocRef.current = lastDoc ?? lastDocRef.current;
      setHasMore(canLoadMore);
    } catch (error) {
      console.error("Error loading more meals:", error);
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  };

  if (!authChecked) {
    return (
      <View className="flex-1 justify-center items-center bg-[#223D4D]">
        <ActivityIndicator size="large" color="#FD802E" />
      </View>
    );
  }

  if (!isAuthed) {
    return <Redirect href="/Auth/Login" />;
  }

  const greetingKey = getGreetingKey();

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-background dark:bg-darkBackground"
    >
      {/* Header */}
      <View
        className={`p-5 flex-row items-center gap-2 mt-2 ${
          isRTL ? "flex-row" : "flex-row-reverse"
        }`}
      >
        <View className="flex-1 mr-2">
          <Text
            className="text-primary"
            style={{
              fontSize: 14,
              fontWeight: "bold",
              textAlign: isRTL ? "right" : "left",
            }}
          >
            {t(greetingKey)}
          </Text>
        </View>
        {greetingKey === "greeting morning" ? (
          <Coffee color="#FD802E" size={24} />
        ) : greetingKey === "greeting afternoon" ? (
          <Salad color="#FD802E" size={24} />
        ) : (
          <UtensilsCrossed color="#FD802E" size={24} />
        )}
      </View>

      {/* Categories Header */}
      <View
        className={`justify-between items-center px-5 mt-2 ${
          isRTL ? "flex-row" : "flex-row-reverse"
        }`}
      >
        <Pressable onPress={() => router.push("/categories/cats")}>
          <Text className="text-primary text-md font-semibold dark:text-darkPrimary">
            {t("show all")}
          </Text>
        </Pressable>

        <Text className="text-text text-lg font-semibold dark:text-darkText">
          {t("categories")}
        </Text>
      </View>

      {/* Category Buttons */}
      <View className="flex-row gap-4 px-5 py-2 my-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setActiveCategory(cat)}
              className={`px-4 py-2 mr-2 rounded-full ${
                activeCategory === cat
                  ? "bg-primary dark:bg-darkPrimary"
                  : "bg-card dark:bg-darkCard"
              }`}
            >
              <Text
                className={`font-semibold ${
                  activeCategory === cat
                    ? "text-white dark:text-black"
                    : "text-text dark:text-darkText"
                }`}
              >
                {t(CATEGORY_LABEL_KEYS[cat] ?? cat)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Meals Content */}
      {loading ? (
        <RecipeSkeleton />
      ) : meals.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-text dark:text-darkText text-base">
            {t("no recipes in category")}
          </Text>
        </View>
      ) : (
        <View className="px-2 flex-1">
          <FlashList
            data={meals}
            numColumns={2}
            masonry
            contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) =>
              String(item.id || item._id || item.idMeal || index)
            }
            renderItem={({ item, index }: { item: Meal; index: number }) => {
              const imageUrl =
                item.image ||
                item.imageUrl ||
                item.thumbUrl ||
                item.strMealThumb ||
                item.thumbnail ||
                PLACEHOLDER_IMAGE;

              const mealName = getLocalizedMealName(item, language);
              const mealId = item.id || item._id || item.idMeal;
              const cardHeight = index % 2 === 0 ? 225 : 185;

              return (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => mealId && router.push(`/details/${mealId}`)}
                  className="m-1.5"
                >
                  <ImageBackground
                    source={{ uri: imageUrl }}
                    className="rounded-3xl overflow-hidden bg-gray-800"
                    style={{ height: cardHeight }}
                    imageStyle={{ resizeMode: "cover" }}
                  >
                    <LinearGradient
                      colors={["transparent", "rgba(0, 0, 0, 0.85)"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      className="flex-1 justify-end p-4"
                    >
                      <Text
                        numberOfLines={2}
                        className="text-white font-bold text-base leading-5"
                      >
                        {mealName || t("untitled recipe")}
                      </Text>
                    </LinearGradient>
                  </ImageBackground>
                </TouchableOpacity>
              );
            }}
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
                        {t("load more") === "load more"
                          ? isRTL
                            ? "عرض المزيد"
                            : "Load More"
                          : t("load more")}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              ) : null
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
}