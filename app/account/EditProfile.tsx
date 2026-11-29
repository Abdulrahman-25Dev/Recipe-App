import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import i18n from "../../i18next/i18n";
import * as ImagePicker from "expo-image-picker";
import { ChevronLeft, ChevronRight, User2, Camera } from "lucide-react-native";
import { useAlert } from "../../components/CustomAlert";
import { auth, db } from "../../src/api/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";

export default function EditProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { alert } = useAlert();
  const isRTL = i18n.language === "ar";

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // جلب البيانات من Firestore عند فتح الشاشة
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUsername(data.name || user.displayName || "");
          setBio(data.bio || t("welcome to your own kitchen"));
          setProfileImage(data.profileImage || null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUserData();
  }, [t]);

  // اختيار الصورة وتحويلها لـ Base64 مباشرة
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.4,
        base64: true,
      });

      if (!result.canceled && result.assets[0]?.base64) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setProfileImage(base64Image);
      }
    } catch {
      alert(t("error"), t("photo pick failed"));
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      alert(t("error"), t("please enter username"));
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      alert(t("error"), "يجب تسجيل الدخول أولاً");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProfile(user, { displayName: username.trim() });

      const userDocRef = doc(db, "users", user.uid);
      await setDoc(
        userDocRef,
        {
          name: username.trim(),
          bio: bio.trim(),
          profileImage,
        },
        { merge: true }
      );

      alert(t("edit profile"), t("profile updated"));
      router.back();
    } catch (error: any) {
      console.error(error);
      alert(t("error"), error?.message || "حدث خطأ أثناء الحفظ");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#fffdfa] dark:bg-darkBackground"
    >
      {/* الهيدر */}
      <View className="relative flex-row items-center justify-center py-4 mt-10">
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          className={`absolute ${isRTL ? "right-4" : "left-4"} w-10 h-10 items-center justify-center rounded-full bg-white dark:bg-darkCard border border-[#f0e6d6] dark:border-gray-800`}
        >
          {isRTL ? (
            <ChevronRight size={22} color="#FD802E" />
          ) : (
            <ChevronLeft size={22} color="#FD802E" />
          )}
        </Pressable>
        <Text className="text-lg font-bold text-[#4a2c11] dark:text-darkText">
          {t("edit profile")}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-10"
      >
        {/* قسم الصورة الشخصية */}
        <View className="items-center mt-6">
          <View className="w-32 h-32 rounded-full bg-white dark:bg-darkCard border-[3px] border-[#d97706]/30 items-center justify-center overflow-hidden">
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={150}
                onError={() => setProfileImage(null)}
              />
            ) : (
              <User2 size={52} color="#d97706" />
            )}
          </View>

          <TouchableOpacity
            onPress={pickImage}
            className="mt-4 flex-row items-center gap-2 bg-[#d97706]/10 px-4 py-2.5 rounded-full"
          >
            <Camera size={18} color="#d97706" />
            <Text className="text-[#d97706] font-semibold">
              {t("change photo")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* حقول النموذج */}
        <View className="px-6 mt-8 gap-5">
          <View className="gap-2">
            <Text
              className={`text-sm font-semibold text-[#4a2c11] dark:text-darkText ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("username")}
            </Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder={t("username")}
              placeholderTextColor="#b8a88f"
              className={`bg-white dark:bg-darkBackground rounded-2xl border border-[#ece2d2] dark:border-gray-800 p-4 text-base text-[#4a2c11] dark:text-darkText ${
                isRTL ? "text-right" : "text-left"
              }`}
            />
          </View>

          <View className="gap-2">
            <Text
              className={`text-sm font-semibold text-[#4a2c11] dark:text-darkText ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("kitchen motto")}
            </Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              maxLength={60}
              multiline
              numberOfLines={3}
              placeholder={t("welcome to your own kitchen")}
              placeholderTextColor="#b8a88f"
              className={`bg-white dark:bg-darkBackground rounded-2xl border border-[#ece2d2] dark:border-gray-800 p-4 text-base text-[#4a2c11] dark:text-darkText min-h-[100px] ${
                isRTL ? "text-right" : "text-left"
              }`}
              style={{ textAlignVertical: "top" }}
            />
            <Text
              className={`text-xs text-gray-400 dark:text-gray-500 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {bio.length}/60
            </Text>
          </View>
        </View>

        {/* زر الحفظ */}
        <View className="px-6 mt-8">
          <TouchableOpacity
            onPress={handleSave}
            disabled={isSubmitting}
            className="bg-[#d97706] py-4 rounded-2xl items-center justify-center"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-base font-bold">
                {t("save changes")}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}