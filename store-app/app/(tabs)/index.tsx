import React from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { Button, StateView } from "@/components/ui";

const LANDING_URL =
  process.env.EXPO_PUBLIC_LANDING_URL ?? "https://snidel-asa-ruka.vercel.app";

export default function StoreHomeScreen() {
  const handleOpenLookbook = () => {
    void Linking.openURL(LANDING_URL);
  };

  return (
    <ScrollView className="flex-1 bg-ivory" contentContainerStyle={{ padding: 20, gap: 20 }}>
      <View className="rounded-2xl border border-greige bg-cream p-6">
        <Text className="font-sans text-xs uppercase tracking-widest text-mocha">
          SNIDEL × ASA & RUKA
        </Text>
        <Text className="mt-2 font-display text-3xl text-charcoal">
          Street × Formal Store
        </Text>
        <Text className="mt-2 font-sans text-sm leading-5 text-mocha">
          Nền tảng mua sắm chính thức kết nối trực tiếp với API cửa hàng. Khám phá bộ sưu tập mới nhất và đặt hàng nhanh trên web lẫn ứng dụng di động.
        </Text>
        <View className="mt-5 flex-row flex-wrap gap-3">
          <Button
            label="Xem Lookbook"
            variant="secondary"
            onPress={handleOpenLookbook}
            accessibilityLabel="Mở trang Lookbook SNIDEL"
          />
        </View>
      </View>

      <StateView
        kind="empty"
        title="Danh mục sản phẩm đang chờ kết nối API"
        message="Không sử dụng dữ liệu giả. Danh sách sản phẩm thật sẽ hiển thị tại đây khi hoàn thành Slice Catalog và kết nối BE."
      />
    </ScrollView>
  );
}
