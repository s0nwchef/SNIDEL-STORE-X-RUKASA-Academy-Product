import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Button, GarmentArtwork, StateView, TopBar } from "@/components/ui";
import {
  resolveProductImageSource,
  resolveProductTone,
} from "@/features/catalog";
import { useCheckoutSessionStore } from "@/features/orders";
import { formatVnd } from "@/lib/format";
import { colors, fontFamilies } from "@/theme";

export default function OrderSuccessScreen() {
  const router = useRouter();
  const order = useCheckoutSessionStore((s) => s.lastPlacedOrder);

  if (!order) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
        <TopBar title="SNIDEL" leftMode="back" bagCount={0} />
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Không tìm thấy thông tin đơn vừa đặt"
            actionLabel="Về trang chủ"
            onAction={() => router.replace("/")}
          />
        </View>
      </SafeAreaView>
    );
  }

  const firstItem = order.items[0];
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="SNIDEL" leftMode="back" bagCount={0} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          padding: 20,
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <View
          style={{
            marginTop: 12,
            borderRadius: 28,
            backgroundColor: "#F9EFF1",
            borderWidth: 1,
            borderColor: colors.border,
            padding: 20,
            alignItems: "center",
            justifyContent: "center",
            minHeight: 330,
            position: "relative",
          }}
        >
          <Text
            style={{
              fontFamily: fontFamilies.displayBold,
              fontSize: 52,
              lineHeight: 56,
              color: "#A4536A",
              textAlign: "center",
              letterSpacing: 1,
            }}
          >
            {"CẢM ƠN"}
          </Text>

          <View style={{ width: 170, marginTop: 12 }}>
            <GarmentArtwork
              source={
                firstItem
                  ? resolveProductImageSource(firstItem.productName, firstItem.imageUrl)
                  : undefined
              }
              tone={firstItem ? resolveProductTone(firstItem.productName) : "blush"}
              tag={order.orderCode}
              aspectRatio={3 / 3.4}
              borderRadius={22}
            />
          </View>
        </View>

        <View style={{ alignItems: "center", gap: 6 }}>
          {firstItem ? (
            <Text className="text-center font-sans text-sm text-charcoal">
              {firstItem.productName} — Size {firstItem.size} (×{totalQty} sản phẩm)
            </Text>
          ) : null}
          <Text className="font-display text-lg text-charcoal">
            Mã đơn hàng: {order.orderCode}
          </Text>
          <Text className="font-display text-base text-mocha">
            Tổng thanh toán: {formatVnd(order.totalAmount)}
          </Text>
          <Text className="text-center font-sans text-xs text-mocha">
            Thông tin chi tiết đơn hàng đã được lưu trên hệ thống SNIDEL.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          <Button
            label="Theo dõi đơn hàng"
            fullWidth
            onPress={() =>
              router.push({
                pathname: "/order/[code]",
                params: { code: order.orderCode },
              })
            }
          />
          <Button
            label="Tiếp tục mua sắm"
            variant="secondary"
            fullWidth
            onPress={() => router.replace("/")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
