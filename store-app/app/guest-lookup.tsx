import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Badge, Button, LabeledInput, TopBar } from "@/components/ui";
import {
  getOrderStatusMeta,
  getPaymentStatusMeta,
  useCheckoutSessionStore,
  useGuestLookupMutation,
} from "@/features/orders";
import { formatDateTimeVN, formatVnd } from "@/lib/format";
import type { Order } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

export default function GuestOrderLookupScreen() {
  const router = useRouter();
  const lookupMutation = useGuestLookupMutation();
  const setLookedUpGuestOrder = useCheckoutSessionStore(
    (s) => s.setLookedUpGuestOrder,
  );

  const [orderCode, setOrderCode] = useState("");
  const [contact, setContact] = useState("");
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLookup = async () => {
    setErrorMessage(null);
    setFoundOrder(null);
    if (!orderCode.trim() || contact.trim().length < 5) {
      setErrorMessage("Vui lòng nhập mã đơn hàng và Email hoặc SĐT đặt hàng.");
      return;
    }

    try {
      const order = await lookupMutation.mutateAsync({
        orderCode: orderCode.trim().toUpperCase(),
        contact: contact.trim(),
      });
      setFoundOrder(order);
      setLookedUpGuestOrder(order, contact.trim());
    } catch (error) {
      setErrorMessage(
        isApiError(error)
          ? error.detail
          : "Không tìm thấy đơn hàng khớp với thông tin đã nhập.",
      );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="Tra cứu đơn hàng" leftMode="back" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}
      >
        <Text className="font-sans text-xs leading-5 text-mocha">
          Nhập mã đơn hàng và email hoặc số điện thoại dùng khi đặt hàng để theo dõi trạng thái vận chuyển.
        </Text>

        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            gap: 12,
          }}
        >
          <LabeledInput
            label="Mã đơn hàng *"
            value={orderCode}
            onChangeText={setOrderCode}
            autoCapitalize="characters"
            placeholder="SO-2026-000123"
          />
          <LabeledInput
            label="Email hoặc Số điện thoại *"
            value={contact}
            onChangeText={setContact}
            autoCapitalize="none"
            placeholder="email@example.com hoặc 0901234567"
          />
          {errorMessage ? (
            <Text className="font-sans text-xs text-danger">{errorMessage}</Text>
          ) : null}
          <Button
            label="Tra cứu đơn hàng"
            fullWidth
            loading={lookupMutation.isPending}
            onPress={() => void handleLookup()}
          />
        </View>

        {foundOrder ? (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 10,
            }}
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-display text-base text-charcoal">
                #{foundOrder.orderCode}
              </Text>
              <Badge
                label={getOrderStatusMeta(foundOrder.status).label}
                tone={getOrderStatusMeta(foundOrder.status).tone}
              />
            </View>
            <Text className="font-sans text-xs text-mocha">
              Ngày đặt: {formatDateTimeVN(foundOrder.createdAt)}
            </Text>
            <Text className="font-sans text-xs text-mocha">
              Thanh toán: {getPaymentStatusMeta(foundOrder.paymentStatus).label} ({foundOrder.paymentMethod})
            </Text>
            <Text className="font-display text-base text-charcoal">
              Tổng tiền: {formatVnd(foundOrder.totalAmount)}
            </Text>
            <Button
              label="Xem chi tiết đơn hàng"
              variant="secondary"
              fullWidth
              onPress={() =>
                router.push({
                  pathname: "/order/[code]",
                  params: { code: foundOrder.orderCode },
                })
              }
            />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
