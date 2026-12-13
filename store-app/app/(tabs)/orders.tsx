import React from "react";
import { View } from "react-native";
import { StateView } from "@/components/ui";

export default function OrdersScreen() {
  return (
    <View className="flex-1 bg-ivory p-5">
      <StateView
        kind="empty"
        title="Chưa có đơn hàng nào"
        message="Lịch sử đơn hàng và trạng thái giao nhận (Chờ xác nhận, Đang giao, Hoàn tất) sẽ hiển thị tại đây khi bạn đặt đơn."
      />
    </View>
  );
}
