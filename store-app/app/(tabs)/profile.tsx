import React from "react";
import { ScrollView, Text, View } from "react-native";
import { StateView } from "@/components/ui";

export default function ProfileScreen() {
  const apiUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "Chưa cấu hình (mặc định localhost:8080)";

  return (
    <ScrollView className="flex-1 bg-ivory" contentContainerStyle={{ padding: 20, gap: 16 }}>
      <StateView
        kind="empty"
        title="Chưa đăng nhập"
        message="Đăng nhập bằng tài khoản hoặc Google để đồng bộ giỏ hàng, sổ địa chỉ và theo dõi đơn hàng."
      />

      <View className="rounded-xl border border-greige bg-cream p-4">
        <Text className="font-sans text-xs uppercase tracking-wider text-mocha">
          Kết nối máy chủ
        </Text>
        <Text className="mt-1 font-sans text-sm text-charcoal">{apiUrl}</Text>
      </View>
    </ScrollView>
  );
}
