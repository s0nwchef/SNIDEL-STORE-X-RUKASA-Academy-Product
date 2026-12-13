import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Package, Search } from "lucide-react-native";
import { Badge, Button, Chip, StateView, TopBar } from "@/components/ui";
import { useAuthStore } from "@/features/auth";
import {
  getOrderStatusMeta,
  getPaymentStatusMeta,
  useOrdersQuery,
} from "@/features/orders";
import { formatDateTimeVN, formatVnd } from "@/lib/format";
import type { OrderStatus } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

const STATUS_TABS: { key: "ALL" | OrderStatus; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "PENDING", label: "Chờ xác nhận" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "SHIPPING", label: "Đang giao" },
  { key: "COMPLETED", label: "Hoàn tất" },
  { key: "CANCELLED", label: "Đã hủy" },
];

export default function OrdersScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | OrderStatus>("ALL");

  const ordersQuery = useOrdersQuery(
    Boolean(profile),
    selectedStatus === "ALL" ? undefined : selectedStatus,
  );
  const orders = ordersQuery.data?.items ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar
        title="Đơn hàng"
        leftMode="none"
        rightSlot={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tra cứu đơn hàng Guest"
            onPress={() => router.push("/guest-lookup")}
            style={{
              minHeight: 44,
              paddingHorizontal: 12,
              borderRadius: 9999,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.cream,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Search size={14} color={colors.textPrimary} strokeWidth={1.8} />
            <Text className="font-sans text-xs text-charcoal">Tra cứu Guest</Text>
          </Pressable>
        }
      />

      {!profile ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16, gap: 12 }}>
          <StateView
            kind="empty"
            title="Đăng nhập để xem lịch sử đơn hàng"
            message="Nếu bạn đã đặt hàng với tư cách Khách, hãy dùng chức năng Tra cứu Guest."
            actionLabel="Đăng nhập"
            onAction={() => router.push("/auth")}
          />
          <Button
            label="Tra cứu đơn Guest"
            variant="secondary"
            fullWidth
            onPress={() => router.push("/guest-lookup")}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28, gap: 14 }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
          >
            {STATUS_TABS.map((tab) => (
              <Chip
                key={tab.key}
                label={tab.label}
                active={selectedStatus === tab.key}
                onPress={() => setSelectedStatus(tab.key)}
              />
            ))}
          </ScrollView>

          {ordersQuery.isLoading ? (
            <StateView kind="loading" title="Đang tải danh sách đơn hàng..." />
          ) : ordersQuery.isError ? (
            <StateView
              kind="error"
              title="Không tải được đơn hàng"
              message={
                isApiError(ordersQuery.error)
                  ? ordersQuery.error.detail
                  : "Không thể kết nối máy chủ. Vui lòng thử lại."
              }
              actionLabel="Thử lại"
              onAction={() => void ordersQuery.refetch()}
            />
          ) : orders.length === 0 ? (
            <StateView
              kind="empty"
              title="Chưa có đơn hàng nào"
              message="Các đơn hàng bạn đã đặt sẽ xuất hiện tại đây."
              actionLabel="Khám phá cửa hàng"
              onAction={() => router.push("/")}
            />
          ) : (
            orders.map((order) => {
              const statusMeta = getOrderStatusMeta(order.status);
              const paymentMeta = getPaymentStatusMeta(order.paymentStatus);
              return (
                <View
                  key={order.orderCode}
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: 24,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: 16,
                    gap: 12,
                  }}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View>
                      <Text className="font-display text-base text-charcoal">
                        #{order.orderCode}
                      </Text>
                      <Text className="font-sans text-xs text-mocha">
                        {formatDateTimeVN(order.createdAt)}
                      </Text>
                    </View>
                    <Badge label={statusMeta.label} tone={statusMeta.tone} />
                  </View>

                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-row items-center gap-3">
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          backgroundColor: colors.cream,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Package size={20} color={colors.charcoal} strokeWidth={1.7} />
                      </View>
                      <View style={{ gap: 2 }}>
                        <Text className="font-sans text-xs text-mocha">
                          {order.itemCount} sản phẩm · {order.paymentMethod}
                        </Text>
                        <Text className="font-display text-base text-charcoal">
                          {formatVnd(order.totalAmount)}
                        </Text>
                      </View>
                    </View>
                    <Badge label={paymentMeta.label} tone={paymentMeta.tone} />
                  </View>

                  <Button
                    label="Xem chi tiết đơn"
                    variant="secondary"
                    fullWidth
                    onPress={() =>
                      router.push({
                        pathname: "/order/[code]",
                        params: { code: order.orderCode },
                      })
                    }
                  />
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
