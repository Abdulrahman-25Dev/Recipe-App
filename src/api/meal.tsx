import { db } from "./firebase";
import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";

// دالة لجلب الوصفات حسب التصنيف
export const getMealsByCategory = async (category: string) => {
  try {
    const recipesRef = collection(db, "recipes");
    // نبحث عن الوصفات التي تطابق التصنيف
    const q = query(recipesRef, where("category", "==", category));
    const querySnapshot = await getDocs(q);
    
    const meals: any[] = [];
    querySnapshot.forEach((doc) => {
      meals.push({ id: doc.id, ...doc.data() });
    });
    
    return meals;
  } catch (error) {
    console.error("خطأ في جلب الوصفات:", error);
    return [];
  }
};

// دالة لجلب وصفة واحدة بواسطة الـ ID
export const getMealById = async (id: string) => {
  try {
    const docRef = doc(db, "recipes", id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("لا توجد وصفة بهذا المعرف");
      return null;
    }
  } catch (error) {
    console.error("خطأ في جلب تفاصيل الوصفة:", error);
    return null;
  }
};