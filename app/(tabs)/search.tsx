import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { useState, useEffect } from "react";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Filter, SearchX } from "lucide-react-native";
import i18n from "../../i18next/i18n";
import FilterBottomSheet, {
  RecipeFilters,
  CategoryOption,
} from "../../src/components/FilterBottomSheet";
import {
  getLocalizedMealName,
  useAppLanguage,
} from "../../src/utils/localizedMeal";
import SearchSkeleton from "../../components/SearchSkeleton";

// استبدلنا apiClient بـ Firebase
import { db } from "../../src/api/firebase";
import { collection, getDocs } from "firebase/firestore";

const EMPTY_FILTERS: RecipeFilters = {
  calorie: null,
  category: null,
  ingredients: null,
};

export default function Search() {
  const { t } = useTranslation();
  const { language } = useAppLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<RecipeFilters>(EMPTY_FILTERS);
  const [isFilterVisible, setFilterVisible] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  const isArabic = i18n.language === "ar";

  // 1. جلب التصنيفات من Firebase (للفلتر)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "recipes"));
        const uniqueCategories = new Map();

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const catName = data.category || "Other";
          const catNameAr = data.categoryAr || catName;

          if (!uniqueCategories.has(catName) && catName.toLowerCase() !== "pork") {
            uniqueCategories.set(catName, {
              key: catName,
              label: catName,
              labelAr: catNameAr,
            });
          }
        });
        setCategories(Array.from(uniqueCategories.values()));
      } catch (error) {
        console.error("Error fetching categories:", error);
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  // 2. البحث والفلترة من Firebase
  useEffect(() => {
    const hasActiveFilters =
      filters.calorie !== null ||
      filters.category !== null ||
      filters.ingredients !== null;

    const fetchMeals = async () => {
      if (!query.trim() && !hasActiveFilters) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, "recipes"));
        let allRecipes: any[] = [];
        querySnapshot.forEach((doc) => {
          allRecipes.push({ id: doc.id, ...doc.data() });
        });

        // فلترة النتائج محلياً
        const filteredResults = allRecipes.filter((recipe) => {
          let match = true;

          // فلترة النص (تدور في الاسم بالعربي والإنجليزي)
          if (query.trim()) {
            const q = query.toLowerCase();
            const title = (recipe.title || "").toLowerCase();
            const titleAr = (recipe.titleAr || "").toLowerCase();
            if (!title.includes(q) && !titleAr.includes(q)) {
              match = false;
            }
          }

          // فلترة التصنيف
          if (filters.category && recipe.category !== filters.category) {
            match = false;
          }

          // فلترة السعرات
          if (filters.calorie) {
            const cat = recipe.calorieCategory || recipe.calorieCategoryAr;
            if (cat !== filters.calorie) match = false;
          }

          // فلترة عدد المكونات
          if (filters.ingredients) {
            const count =
              recipe.ingredients?.length ?? recipe.ingredientsAr?.length ?? 0;
            if (filters.ingredients === "0-5" && count > 5) match = false;
            if (filters.ingredients === "6-10" && (count < 6 || count > 10))
              match = false;
            if (filters.ingredients === "11-15" && (count < 11 || count > 15))
              match = false;
            if (filters.ingredients === "16+" && count < 16) match = false;
          }

          return match;
        });

        setResults(filteredResults);
      } catch (err) {
        console.log("خطأ أثناء جلب الوصفات:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const delay = setTimeout(() => {
      fetchMeals();
    }, 400); // تأخير بسيط عشان ما يبحثش مع كل حرف

    return () => clearTimeout(delay);
  }, [query, filters]);

  const hasActiveFilters =
    filters.calorie !== null ||
    filters.category !== null ||
    filters.ingredients !== null;

  const activeFiltersCount = hasActiveFilters
    ? [filters.calorie, filters.category, filters.ingredients].filter(
        (f) => f !== null,
      ).length
    : 0;

  const handleApplyFilters = (f: RecipeFilters) => {
    setFilters(f);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-white dark:bg-darkBackground px-4 pt-2"
    >
      {/* 1. Header: زر العودة + حقل البحث + زر الفلترة */}
      <View className="flex-row items-center gap-2 mb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-darkCard"
        >
          <Feather name="chevron-left" size={22} color="#FD802E" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center bg-neutral-100 dark:bg-neutral-800 rounded-full px-3 py-2">
          <Feather name="search" size={20} color="#9CA3AF" className="mr-2" />
          <TextInput
            placeholder={t("search for a recipe")}
            placeholderTextColor={"#9CA3AF"}
            className="flex-1 text-neutral-800 dark:text-neutral-100 text-base py-1 px-1"
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery("")}
              className="bg-neutral-600 rounded-full p-1"
            >
              <Ionicons name="close" size={14} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          className="w-10 h-10 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-darkCard"
        >
          <Filter size={18} color="#FD802E" />
          {activeFiltersCount > 0 && (
            <View className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-primary items-center justify-center px-1">
              <Text className="text-white text-[10px] font-bold">
                {activeFiltersCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active filters bar */}
      {hasActiveFilters && (
        <View className="flex-row items-center justify-between mb-2 px-1">
          <Text className="text-sm font-medium text-primary dark:text-primary ml-1">
            {[
              filters.calorie,
              filters.category
                ? categories.find((c) => c.key === filters.category)?.labelAr ||
                  filters.category
                : null,
              filters.ingredients
                ? t(
                    filters.ingredients === "0-5"
                      ? "5 or fewer"
                      : filters.ingredients === "6-10"
                        ? "6 - 10"
                        : filters.ingredients === "11-15"
                          ? "11 - 15"
                          : "16+",
                  )
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          <TouchableOpacity onPress={clearFilters} activeOpacity={0.8}>
            <Text className="text-xs font-semibold text-red-500">
              {t("clear all")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. شريط النتيجة وعداد النتائج */}
      <View
        className={`items-center justify-between my-3 px-1 ${
          isArabic ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <Text className="text-xl font-bold text-neutral-900 dark:text-white">
          {t("results")}
        </Text>
        <Text className="text-sm font-medium text-neutral-400">
          {results.length > 0 ? ` ${t("results")} ${results.length}` : ""}
        </Text>
      </View>

      {/* حالة الانتظار وتحذير عدم وجود نتائج */}
      {!loading &&
        results.length === 0 &&
        query.length === 0 &&
        !hasActiveFilters && (
          <View className="items-center px-6 mt-10">
            <View className="w-28 h-28 rounded-full bg-background dark:bg-darkCard items-center justify-center mb-6 shadow-lg">
              <Feather name="search" size={44} color="#FD802E" />
            </View>
            <Text className="text-lg font-bold text-text dark:text-white text-center mb-2">
              {t("what are you looking for")}
            </Text>
            <Text className="text-sm text-[#94A3B8] text-center leading-6 mb-6 px-2">
              {t("search subtitle")}
            </Text>
          </View>
        )}

      {loading && <SearchSkeleton />}

      {!loading &&
        (query.length > 0 || hasActiveFilters) &&
        results.length === 0 && (
          <View className="items-center px-6 mt-10">
            <View className="w-28 h-28 rounded-full bg-background dark:bg-darkCard items-center justify-center mb-6 shadow-lg">
              <SearchX size={44} color="#FD802E" />
            </View>
            <Text className="text-lg font-bold text-text dark:text-white text-center mb-2">
              {t("no results title")}
            </Text>
            <Text className="text-sm text-[#94A3B8] text-center leading-6 mb-6 px-2">
              {t("no results subtitle")}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setQuery("");
                clearFilters();
              }}
              activeOpacity={0.8}
              className="bg-[#FD802E] rounded-full px-8 py-3"
            >
              <Text className="text-white font-semibold text-base">
                {t("clear search")}
              </Text>
            </TouchableOpacity>
          </View>
        )}

      {/* 3. القائمة بالتنسيق الموحد */}
      <FlashList
        data={results}
        numColumns={2}
        masonry
        keyExtractor={(item, index) => item.id || String(index)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item, index }) => {
          const id = item.id; // معرف Firebase
          const title = getLocalizedMealName(item, language);
          const image = item.image || item.imageUrl || item.strMealThumb;
          const area =
            item.countryAr || item.country || item.strArea || "الشيف";
          const categoryLabel = isArabic ? item.categoryAr : item.category;
          const cardHeight = index % 2 === 0 ? 228 : 196;

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              className="m-1.5"
              onPress={() => router.push(`/details/${id}`)}
            >
              <View
                style={{ height: cardHeight }}
                className="rounded-3xl overflow-hidden bg-neutral-800 relative shadow-sm"
              >
                <ImageBackground
                  source={{ uri: image }}
                  className="w-full h-full justify-between p-3"
                  resizeMode="cover"
                >
                  <View className="flex-row justify-end">
                    {categoryLabel ? (
                      <View className="bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                        <Text className="text-white font-bold text-xs">
                          {categoryLabel}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <LinearGradient
                    colors={["transparent", "rgba(0, 0, 0, 0.85)"]}
                    className="absolute bottom-0 left-0 right-0 p-3 pt-6"
                  >
                    <Text
                      className="text-white font-bold text-sm leading-5 mb-0.5"
                      numberOfLines={2}
                    >
                      {title}
                    </Text>
                    <Text
                      className="text-[#FD802E] text-[11px] font-bold"
                      numberOfLines={1}
                    >
                      {area}
                    </Text>
                  </LinearGradient>
                </ImageBackground>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Filter BottomSheet */}
      <FilterBottomSheet
        isVisible={isFilterVisible}
        onClose={() => setFilterVisible(false)}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
        categories={categories}
      />
    </SafeAreaView>
  );
}