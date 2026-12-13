import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mail } from "lucide-react-native";
import { Badge, Button, LabeledInput, TopBar } from "@/components/ui";
import {
  mapFirebaseAuthError,
  resendVerificationEmail,
  sendPasswordReset,
  useAuthStore,
} from "@/features/auth";
import { colors } from "@/theme";

export default function AuthRecoveryScreen() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser);
  const [email, setEmail] = useState(firebaseUser?.email ?? "");
  const [sendingReset, setSendingReset] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const handleResetPassword = async () => {
    setStatusMessage(null);
    if (!email.trim() || !email.includes("@")) {
      setStatusMessage({ kind: "error", text: "Vui lòng nhập địa chỉ email hợp lệ." });
      return;
    }

    setSendingReset(true);
    try {
      await sendPasswordReset(email);
      setStatusMessage({
        kind: "success",
        text: `Đã gửi liên kết đặt lại mật khẩu tới ${email.trim()}. Vui lòng kiểm tra hộp thư.`,
      });
    } catch (error) {
      setStatusMessage({ kind: "error", text: mapFirebaseAuthError(error) });
    } finally {
      setSendingReset(false);
    }
  };

  const handleResendVerification = async () => {
    setStatusMessage(null);
    setSendingVerify(true);
    try {
      await resendVerificationEmail();
      setStatusMessage({
        kind: "success",
        text: "Đã gửi lại email xác thực tài khoản. Sau khi bấm xác nhận, hãy đăng nhập lại để đồng bộ đơn Guest.",
      });
    } catch (error) {
      setStatusMessage({ kind: "error", text: mapFirebaseAuthError(error) });
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="Khôi phục mật khẩu" leftMode="back" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}
      >
        <View style={{ alignItems: "center", gap: 10, paddingTop: 8 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 9999,
              backgroundColor: colors.cream,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Mail size={26} color={colors.charcoal} strokeWidth={1.6} />
          </View>

          <Text className="font-display text-2xl text-charcoal">
            Đặt lại mật khẩu
          </Text>
          <Text className="text-center font-sans text-xs leading-5 text-mocha">
            Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu an toàn qua Firebase.
          </Text>
        </View>

        {statusMessage ? (
          <View
            style={{
              borderRadius: 16,
              backgroundColor: statusMessage.kind === "success" ? "#EDF7F1" : "#FDF2F3",
              borderWidth: 1,
              borderColor:
                statusMessage.kind === "success" ? colors.success : colors.error,
              padding: 12,
            }}
          >
            <Text
              className={`font-sans text-xs leading-5 ${
                statusMessage.kind === "success" ? "text-success" : "text-danger"
              }`}
            >
              {statusMessage.text}
            </Text>
          </View>
        ) : null}

        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            gap: 14,
          }}
        >
          <LabeledInput
            label="Email đã đăng ký *"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="email@example.com"
          />
          <Button
            label="Gửi liên kết khôi phục"
            fullWidth
            loading={sendingReset}
            onPress={() => void handleResetPassword()}
          />
        </View>

        <View
          style={{
            backgroundColor: colors.cream,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            gap: 10,
          }}
        >
          <Badge
            label={
              firebaseUser?.emailVerified
                ? "Email đã xác thực"
                : "Xác thực tài khoản"
            }
            tone="mint"
          />
          <Text className="font-display text-base text-charcoal">
            Gộp đơn hàng Guest cùng Email
          </Text>
          <Text className="font-sans text-xs leading-5 text-mocha">
            Xác thực email{firebaseUser?.email ? ` (${firebaseUser.email})` : ""} để tự động gộp toàn bộ đơn hàng Guest cũ vào tài khoản của bạn khi đăng nhập.
          </Text>
          <Button
            label="Gửi lại email xác thực"
            variant="secondary"
            fullWidth
            loading={sendingVerify}
            onPress={() => void handleResendVerification()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
