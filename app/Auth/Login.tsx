import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { loginUser } from "../../src/api/authService";
import { useTheme } from "../../store/useTheme";
import { useAlert } from "../../components/CustomAlert";
import { useFavorites } from "../../store/useFavoriteStore";

export default function LoginScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { alert } = useAlert();
  const loadFavorites = useFavorites((state) => state.loadFavorites);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert("تنبيه", "يرجى كتابة البريد الإلكتروني وكلمة المرور");
      return;
    }

    setLoading(true);
    try {
      await loginUser(email, password);
      await loadFavorites();
      router.replace("/(tabs)");
    } catch (error: any) {
      alert("خطأ في الدخول", error.message);
    } finally {
      setLoading(false);
    }
  };

  const activeOutlineColor = "#FD802E";
  const textColor = isDark ? "#FFFFFF" : "#223D4D";
  const inputBgColor = isDark ? "#1A303D" : "#FFFFFF";

  return (
    <ImageBackground
      source={
        isDark
          ? require("../../assets/images/AuthBackgroundDark.png")
          : require("../../assets/images/AuthBackground.png")
      }
      className="flex-1"
      resizeMode="cover"
    >
      <SafeAreaView className="flex-1 bg-transparent">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
            }}
            className="p-6"
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-3">
              <TextInput
                mode="outlined"
                label="البريد الإلكتروني"
                placeholder="example@domain.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                textColor={textColor}
                outlineColor={isDark ? "#334B5B" : "#E2E8F0"}
                activeOutlineColor={activeOutlineColor}
                style={{ backgroundColor: inputBgColor }}
                right={
                  <TextInput.Icon
                    icon="email-outline"
                    color={isDark ? "#94A3B8" : "#64748B"}
                  />
                }
              />

              <TextInput
                mode="outlined"
                label="كلمة المرور"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                textColor={textColor}
                outlineColor={isDark ? "#334B5B" : "#E2E8F0"}
                activeOutlineColor={activeOutlineColor}
                style={{ backgroundColor: inputBgColor }}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off-outline" : "eye-outline"}
                    onPress={() => setShowPassword(!showPassword)}
                    color={isDark ? "#94A3B8" : "#64748B"}
                  />
                }
              />

              <TouchableOpacity
                onPress={handleLogin}
                disabled={loading}
                className="bg-[#FD802E] py-3.5 rounded-xl items-center mt-3"
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white text-base font-bold">
                    تسجيل الدخول
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <View className="flex-row justify-center mt-6 gap-1.5">
              <TouchableOpacity onPress={() => router.push("./Register")}>
                <Text className="text-[#FD802E] font-bold text-md">
                  إنشاء حساب جديد
                </Text>
              </TouchableOpacity>
              <Text className="text-slate-500 dark:text-slate-400 text-md">
                ليس لديك حساب؟
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}