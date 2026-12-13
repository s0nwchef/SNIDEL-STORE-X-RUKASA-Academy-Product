import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { StateView } from "@/components/ui";

export default function CartScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-ivory p-5">
      <StateView
        kind="empty"
        title="Giỏ hàng của bạn đang trống"
        message="Chọn sản phẩm từ cửa hàng để thêm vào giỏ. Luồng giỏ hàng sẽ kết nối với API ở Slice Giỏ hàng."
        actionLabel="Khám phá cửa hàng"
        onAction={() => router.push("/")}
      />
    </View>
  );
}
