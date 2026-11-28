import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

// 1. تسجيل حساب جديد
export const registerUser = async (name: string, email: string, password: string) => {
  try {
    // إنشاء المستخدم في Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // تحديث اسم العرض
    await updateProfile(user, { displayName: name });

    // حفظ بيانات إضافية في Firestore (مثل الاسم والسيرة)
    await setDoc(doc(db, "users", user.uid), {
      name: name,
      email: email,
      bio: "",
      profileImage: null,
      createdAt: new Date().toISOString(),
    });

    return { user };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// 2. تسجيل الدخول
export const loginUser = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// 3. تسجيل الخروج
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// 4. جلب بيانات المستخدم الحالي (من Firestore)
export const getMe = async () => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("لا يوجد مستخدم مسجل الدخول");

    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists()) throw new Error("بيانات المستخدم غير موجودة");

    return { uid: user.uid, ...userDoc.data() };
  } catch (error: any) {
    throw new Error(error.message);
  }
};