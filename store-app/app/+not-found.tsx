import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-ivory p-6">
      <Text className="font-display text-3xl text-charcoal">
        Không tìm thấy trang
      </Text>
      <Text className="mt-2 text-center font-sans text-sm text-mocha">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
      </Text>
      <View className="mt-6">
        <Button label="Về trang chủ" onPress={() => router.replace("/")} />
      </View>
    </View>
  );
}
