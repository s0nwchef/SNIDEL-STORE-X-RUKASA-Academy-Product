import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import {
  Button,
  DashedDivider,
  LabeledInput,
  TopBar,
} from "@/components/ui";
import {
  mapFirebaseAuthError,
  registerWithEmail,
  signInWithEmail,
  signInWithGoogle,
  useAuthStore,
} from "@/features/auth";
import { colors } from "@/theme";

export default function AuthScreen() {
  const router = useRouter();
  const lockedMessage = useAuthStore((s) => s.lockedMessage);
  const setLockedMessage = useAuthStore((s) => s.setLockedMessage);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const nextErrors: { fullName?: string; email?: string; password?: string } = {};
    if (mode === "register" && fullName.trim().length < 2) {
      nextErrors.fullName = "Vui lòng nhập họ và tên.";
    }
    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Email không đúng định dạng.";
    }
    if (password.length < 6) {
      nextErrors.password = "Mật khẩu cần tối thiểu 6 ký tự.";
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleComplete = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/profile");
    }
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setLockedMessage(null);
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await registerWithEmail(fullName, email, password);
      }
      handleComplete();
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setLockedMessage(null);
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle();
      handleComplete();
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="SNIDEL" leftMode="back" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 32, gap: 18 }}
      >
        <View>
          <Text className="font-display text-[28px] leading-9 text-charcoal">
            {mode === "login" ? "Chào mừng trở lại" : "Tạo tài khoản mới"}
          </Text>
          <Text className="mt-1 font-sans text-sm text-mocha">
            Đăng nhập để đồng bộ giỏ hàng & đơn Guest của bạn
          </Text>
        </View>

        {lockedMessage ? (
          <View
            style={{
              borderRadius: 16,
              backgroundColor: "#FDF2F3",
              borderWidth: 1,
              borderColor: colors.error,
              padding: 12,
            }}
          >
            <Text className="font-sans text-xs leading-5 text-danger">{lockedMessage}</Text>
          </View>
        ) : null}

        <View
          style={{
            flexDirection: "row",
            borderRadius: 9999,
            backgroundColor: colors.cream,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 4,
          }}
        >
          {(["login", "register"] as const).map((tab) => {
            const active = mode === tab;
            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  setMode(tab);
                  setErrorMessage(null);
                  setFieldErrors({});
                }}
                style={{
                  flex: 1,
                  minHeight: 42,
                  borderRadius: 9999,
                  backgroundColor: active ? colors.charcoal : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  className={`font-sans text-xs ${active ? "text-ivory" : "text-mocha"}`}
                >
                  {tab === "login" ? "Đăng nhập" : "Đăng ký"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 12 }}>
          {mode === "register" ? (
            <LabeledInput
              label="Họ và tên *"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Nguyễn Minh Anh"
              error={fieldErrors.fullName}
            />
          ) : null}

          <LabeledInput
            label="Email *"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="email@example.com"
            error={fieldErrors.email}
          />

          <LabeledInput
            label="Mật khẩu *"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
            }}
            secureTextEntry={!showPassword}
            placeholder="Tối thiểu 6 ký tự"
            error={fieldErrors.password}
            rightElement={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onPress={() => setShowPassword((prev) => !prev)}
                style={{ minWidth: 36, minHeight: 36, alignItems: "center", justifyContent: "center" }}
              >
                {showPassword ? (
                  <EyeOff size={18} color={colors.mocha} />
                ) : (
                  <Eye size={18} color={colors.mocha} />
                )}
              </Pressable>
            }
          />

          {mode === "login" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quên mật khẩu"
              onPress={() => router.push("/auth/recovery")}
              style={{ alignSelf: "flex-end", minHeight: 36, justifyContent: "center" }}
            >
              <Text className="font-sans text-xs text-mocha underline">
                Quên mật khẩu?
              </Text>
            </Pressable>
          ) : null}
        </View>

        {errorMessage ? (
          <View
            style={{
              borderRadius: 16,
              backgroundColor: "#FDF2F3",
              borderWidth: 1,
              borderColor: colors.error,
              padding: 12,
            }}
          >
            <Text className="font-sans text-xs leading-5 text-danger">{errorMessage}</Text>
          </View>
        ) : null}

        <Button
          label={mode === "login" ? "Đăng nhập" : "Đăng ký tài khoản"}
          fullWidth
          loading={submitting}
          disabled={googleSubmitting}
          onPress={() => void handleSubmit()}
        />

        <View className="flex-row items-center gap-3">
          <View style={{ flex: 1 }}>
            <DashedDivider verticalMargin={0} />
          </View>
          <Text className="font-sans text-xs text-mocha">Hoặc</Text>
          <View style={{ flex: 1 }}>
            <DashedDivider verticalMargin={0} />
          </View>
        </View>

        <Button
          label="Tiếp tục với Google"
          variant="secondary"
          fullWidth
          loading={googleSubmitting}
          disabled={submitting}
          onPress={() => void handleGoogleLogin()}
        />

        <View
          style={{
            borderRadius: 20,
            backgroundColor: colors.cream,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
          }}
        >
          <Text className="text-center font-sans text-xs leading-5 text-mocha">
            Đơn hàng Guest cùng email đã xác thực sẽ tự động gộp vào tài khoản của bạn.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
