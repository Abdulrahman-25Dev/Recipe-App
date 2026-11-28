import { create } from "zustand";
import { db, auth } from "../src/api/firebase";
import { doc, setDoc, deleteDoc, collection, getDocs } from "firebase/firestore";

export type Meal = {
  _id?: string;
  id?: string;
  idMeal?: string;
  externalId?: string;
  title?: string;
  titleAr?: string;
  image?: string;
  strMealThumb?: string;
  category?: string;
  categoryAr?: string;
  [key: string]: any;
};

interface FavoriteState {
  favorites: Meal[];
  setFavorites: (meals: Meal[]) => void;
  toggleFavorite: (meal: Meal) => Promise<void>;
  clearFavorites: () => Promise<void>;
  loadFavorites: () => Promise<void>;
}

export const useFavorites = create<FavoriteState>((set, get) => ({
  favorites: [],
  setFavorites: (meals) => set({ favorites: meals }),

  // دالة تحميل المفضلة من Firebase
  loadFavorites: async () => {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      const favRef = collection(db, "users", user.uid, "favorites");
      const snapshot = await getDocs(favRef);
      const meals: Meal[] = [];
      snapshot.forEach((doc) => {
        meals.push(doc.data() as Meal);
      });
      set({ favorites: meals });
    } catch (error) {
      console.error("خطأ في تحميل المفضلة:", error);
    }
  },

  // دالة إضافة/حذف من المفضلة (وتحديث Firebase)
  toggleFavorite: async (meal) => {
    const user = auth.currentUser;
    if (!user) {
      console.error("يجب تسجيل الدخول أولاً");
      return;
    }

    const mealId = String(meal.id || meal._id || meal.idMeal || meal.externalId);
    const currentFavorites = get().favorites;
    const isFav = currentFavorites.some(
      (f) => String(f.id || f._id || f.idMeal || f.externalId) === mealId
    );

    try {
      const favDocRef = doc(db, "users", user.uid, "favorites", mealId);

      if (isFav) {
        // حذف من Firebase
        await deleteDoc(favDocRef);
        // تحديث الحالة المحلية
        set({
          favorites: currentFavorites.filter(
            (f) => String(f.id || f._id || f.idMeal || f.externalId) !== mealId
          ),
        });
      } else {
        // إضافة إلى Firebase
        await setDoc(favDocRef, meal);
        // تحديث الحالة المحلية
        set({ favorites: [...currentFavorites, meal] });
      }
    } catch (error) {
      console.error("خطأ في تحديث المفضلة:", error);
    }
  },

  // دالة مسح كل المفضلة
  clearFavorites: async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const favRef = collection(db, "users", user.uid, "favorites");
      const snapshot = await getDocs(favRef);
      
      // حذف كل وثيقة واحدة تلو الأخرى
      const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      set({ favorites: [] });
    } catch (error) {
      console.error("خطأ في مسح المفضلة:", error);
    }
  },
}));