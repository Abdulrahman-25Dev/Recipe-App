import { initializeApp } from "firebase/app";
// @ts-ignore - الدالة موجودة في حزمة React Native لكن تعريفات TypeScript لا تصدّرها
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBhrl5ioteGHeV0Se-g6ag1otxNMbW47yg",
  authDomain: "maqadeer-3ec57.firebaseapp.com",
  projectId: "maqadeer-3ec57",
  storageBucket: "maqadeer-3ec57.firebasestorage.app",
  messagingSenderId: "184785318280",
  appId: "1:184785318280:android:4593dc5e03093916884a3d"
};

const app = initializeApp(firebaseConfig);

// التعديل الجوهري: تخزين جلسة الدخول في AsyncStorage
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);