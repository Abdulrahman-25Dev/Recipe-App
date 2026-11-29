import React, { useState } from "react";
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
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, KeyRound, ChevronLeft, ChevronRight } from "lucide-react-native";
import i18n from "../../i18next/i18n";
import { useAlert } from "../../components/CustomAlert";
import { useTheme } from "../../store/useTheme";
// استبدلنا authService القديم بـ Firebase
import { auth } from "../../src/api/firebase";
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";


export default function ChangePasswordScreen() {
  const { isDark } = useTheme();
  const router = useRouter();
  const { alert } = useAlert();
  const { t } = useTranslation();
  const isRTL = i18n.language === "ar";

  const COLORS = {
    accent: "#FD802E",
    white: "#FFFFFF",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334B5B" : "#E2E8F0",
  };

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpdate = async () => {
    // 1. التحقق من المدخلات
    if (!currentPassword) {
      alert(t("notice"), t("enter current password"));
      return;
    }
    if (newPassword.length < 6) {
      alert(t("notice"), t("password min length"));
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(t("notice"), t("passwords not match"));
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      alert(t("error"), "لم يتم العثور على المستخدم");
      return;
    }

    setSaving(true);
    try {
      // 2. Firebase يتطلب إعادة المصادقة قبل تغيير كلمة المرور
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // 3. تحديث كلمة المرور
      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      alert(t("success"), t("password changed"), [
        { text: t("ok"), onPress: () => router.back() },
      ]);
    } catch (error: any) {
      // ترجمة أخطاء Firebase
      let errorMsg = error.message;
      if (error.code === "auth/wrong-password") {
        errorMsg = t("current password is incorrect");
      } else if (error.code === "auth/too-many-requests") {
        errorMsg = "محاولات كثيرة، يرجى المحاولة لاحقاً";
      }
      alert(t("error"), errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const inputBase = {
    backgroundColor: isDark ? "#1A303D" : "#FFFFFF",
    color: isDark ? "#FFFFFF" : "#223D4D",
    borderColor: COLORS.border,
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background dark:bg-darkBackground"
    >
      {/* الهيدر */}
      <View className="relative flex-row items-center justify-center py-4 mt-10">
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          className={`absolute ${isRTL ? "right-4" : "left-4"} w-10 h-10 items-center justify-center rounded-full bg-white dark:bg-darkCard border border-neutral-200 dark:border-neutral-700`}
        >
          {isRTL ? (
            <ChevronRight size={22} color="#FD802E" />
          ) : (
            <ChevronLeft size={22} color="#FD802E" />
          )}
        </Pressable>
        <Text className="text-lg font-bold text-text dark:text-darkText">{t("change password")}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="flex-1"
      >
        <View className="px-6 pt-10">
          {/* الترويسة */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 rounded-full bg-card dark:bg-darkCard border border-neutral-200 dark:border-neutral-700 items-center justify-center mb-5">
              <KeyRound size={36} color="#FD802E" />
            </View>
            <Text className="text-2xl font-bold text-text dark:text-darkText mb-2">
              {t("change password")}
            </Text>
            <Text className="text-base text-center text-textLight dark:text-darkTextLight">
              {t("password change subtitle")}
            </Text>
          </View>

          {/* الحقول */}
          <View className="gap-5 mb-6">
            <View className="gap-2">
              <Text className={`text-sm font-semibold text-text dark:text-darkText ${isRTL ? "text-right" : "text-left"}`}>
                {t("current password")}
              </Text>
              <View className="flex-row items-center rounded-2xl border px-4" style={inputBase}>
                <TextInput
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.muted}
                  secureTextEntry={!showCurrent}
                  className={`flex-1 py-4 pr-3 text-base ${isRTL ? "text-right" : "text-left"}`}
                  style={{ color: inputBase.color }}
                />
                <Pressable onPress={() => setShowCurrent(!showCurrent)} hitSlop={8}>
                  {showCurrent ? (
                    <EyeOff size={20} color={COLORS.muted} />
                  ) : (
                    <Eye size={20} color={COLORS.muted} />
                  )}
                </Pressable>
              </View>
            </View>

            <View className="gap-2">
              <Text className={`text-sm font-semibold text-text dark:text-darkText ${isRTL ? "text-right" : "text-left"}`}>
                {t("new password")}
              </Text>
              <View className="flex-row items-center rounded-2xl border px-4" style={inputBase}>
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.muted}
                  secureTextEntry={!showNew}
                  className={`flex-1 py-4 pr-3 text-base ${isRTL ? "text-right" : "text-left"}`}
                  style={{ color: inputBase.color }}
                />
                <Pressable onPress={() => setShowNew(!showNew)} hitSlop={8}>
                  {showNew ? (
                    <EyeOff size={20} color={COLORS.muted} />
                  ) : (
                    <Eye size={20} color={COLORS.muted} />
                  )}
                </Pressable>
              </View>
            </View>

            <View className="gap-2">
              <Text className={`text-sm font-semibold text-text dark:text-darkText ${isRTL ? "text-right" : "text-left"}`}>
                {t("confirm new password")}
              </Text>
              <View
                className="flex-row items-center rounded-2xl border px-4"
                style={{
                  backgroundColor: inputBase.backgroundColor,
                  borderColor:
                    confirmPassword && confirmPassword !== newPassword
                      ? "#EF4444"
                      : COLORS.border,
                }}
              >
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.muted}
                  secureTextEntry={!showConfirm}
                  className={`flex-1 py-4 pr-3 text-base ${isRTL ? "text-right" : "text-left"}`}
                  style={{ color: inputBase.color }}
                />
                <Pressable onPress={() => setShowConfirm(!showConfirm)} hitSlop={8}>
                  {showConfirm ? (
                    <EyeOff size={20} color={COLORS.muted} />
                  ) : (
                    <Eye size={20} color={COLORS.muted} />
                  )}
                </Pressable>
              </View>
              {confirmPassword && confirmPassword !== newPassword && (
                <Text className={`text-xs mt-1 ${isRTL ? "text-right" : "text-left"}`} style={{ color: "#EF4444" }}>
                  {t("passwords not match")}
                </Text>
              )}
            </View>
          </View>

          {/* زر التحديث */}
          <TouchableOpacity
            onPress={handleUpdate}
            disabled={saving}
            className="rounded-2xl py-4 items-center justify-center"
            style={{ backgroundColor: COLORS.accent }}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text className="text-white text-base font-bold">
                {t("update password")}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}