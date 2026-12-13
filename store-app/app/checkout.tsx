import React, { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MapPin } from "lucide-react-native";
import {
  Badge,
  Button,
  DashedDivider,
  LabeledInput,
  StateView,
  TopBar,
} from "@/components/ui";
import { useAddressesQuery, useAuthStore } from "@/features/auth";
import { useCartQuery } from "@/features/cart";
import {
  useCheckoutSessionStore,
  usePlaceOrderMutation,
} from "@/features/orders";
import { formatVnd } from "@/lib/format";
import { generateIdempotencyKey } from "@/lib/idempotency";
import type { PaymentMethod } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

export default function CheckoutScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const addressesQuery = useAddressesQuery(Boolean(profile));
  const cartQuery = useCartQuery(Boolean(profile));
  const placeOrderMutation = usePlaceOrderMutation();
  const setPlacedOrderSession = useCheckoutSessionStore(
    (s) => s.setPlacedOrderSession,
  );

  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [useManualAddress, setUseManualAddress] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("SEPAY");
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const addresses = addressesQuery.data ?? [];

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === null && !useManualAddress) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId, useManualAddress]);

  const cart = cartQuery.data;
  const subtotal = cart?.subtotal ?? 0;
  const shippingFee = subtotal >= 2000000 || subtotal === 0 ? 0 : 30000;
  const totalAmount = subtotal + shippingFee;

  const handlePlaceOrder = async () => {
    setErrorMessage(null);
    if (!cart || cart.items.length === 0) {
      setErrorMessage("Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt.");
      return;
    }

    const shouldSendManual = useManualAddress || addresses.length === 0;
    if (shouldSendManual) {
      if (!recipientName.trim() || recipientPhone.trim().length < 8 || shippingAddress.trim().length < 5) {
        setErrorMessage("Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.");
        return;
      }
    } else if (!selectedAddressId) {
      setErrorMessage("Vui lòng chọn địa chỉ giao hàng.");
      return;
    }

    try {
      const res = await placeOrderMutation.mutateAsync({
        body: shouldSendManual
          ? {
              recipientName: recipientName.trim(),
              recipientPhone: recipientPhone.trim(),
              shippingAddress: shippingAddress.trim(),
              paymentMethod,
              note: note.trim() ? note.trim() : null,
            }
          : {
              addressId: selectedAddressId,
              paymentMethod,
              note: note.trim() ? note.trim() : null,
            },
        idempotencyKey: idempotencyKeyRef.current,
      });

      setPlacedOrderSession({
        order: res.order,
        payment: res.payment,
      });
      idempotencyKeyRef.current = generateIdempotencyKey();

      if (res.payment.requiresRedirect) {
        router.replace("/sepay-payment");
      } else {
        router.replace("/order-success");
      }
    } catch (error) {
      setErrorMessage(
        isApiError(error)
          ? error.detail
          : "Không thể tạo đơn hàng. Vui lòng thử lại.",
      );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="Thanh toán" leftMode="back" />

      {!profile ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16, gap: 12 }}>
          <StateView
            kind="empty"
            title="Chưa đăng nhập tài khoản"
            message="Đăng nhập để dùng sổ địa chỉ hoặc chuyển sang đặt hàng nhanh không cần tài khoản."
            actionLabel="Đặt không cần tài khoản"
            onAction={() => router.replace("/guest-checkout")}
          />
          <Button
            label="Đăng nhập"
            variant="secondary"
            fullWidth
            onPress={() => router.push("/auth")}
          />
        </View>
      ) : cartQuery.isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView kind="loading" title="Đang tải thông tin thanh toán..." />
        </View>
      ) : !cart || cart.items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Giỏ hàng đang trống"
            message="Vui lòng chọn sản phẩm trước khi tiến hành thanh toán."
            actionLabel="Quay lại cửa hàng"
            onAction={() => router.replace("/")}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}
        >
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
            <View
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: 9999,
                backgroundColor: colors.charcoal,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text className="font-sans text-xs text-ivory">Thành viên</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chuyển sang đặt không cần tài khoản"
              onPress={() => router.push("/guest-checkout")}
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: 9999,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text className="font-sans text-xs text-mocha">
                Đặt không cần tài khoản
              </Text>
            </Pressable>
          </View>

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
              <View className="flex-row items-center gap-2">
                <MapPin size={16} color={colors.charcoal} />
                <Text className="font-display text-base text-charcoal">
                  Địa chỉ giao hàng
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quản lý địa chỉ"
                onPress={() => router.push("/addresses")}
                style={{ minHeight: 36, justifyContent: "center" }}
              >
                <Text className="font-sans text-xs text-mocha underline">
                  Sổ địa chỉ
                </Text>
              </Pressable>
            </View>

            {addressesQuery.isLoading ? (
              <Text className="font-sans text-xs text-mocha">
                Đang tải sổ địa chỉ...
              </Text>
            ) : addresses.length > 0 && !useManualAddress ? (
              <View style={{ gap: 8 }}>
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <Pressable
                      key={addr.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      onPress={() => setSelectedAddressId(addr.id)}
                      style={{
                        borderRadius: 16,
                        borderWidth: active ? 1.5 : 1,
                        borderColor: active ? colors.charcoal : colors.border,
                        backgroundColor: active ? colors.cream : "#FFFFFF",
                        padding: 12,
                        gap: 4,
                      }}
                    >
                      <View className="flex-row items-center justify-between gap-2">
                        <Text className="flex-1 font-sans text-sm text-charcoal">
                          {addr.recipientName} · {addr.phone}
                        </Text>
                        {addr.isDefault ? <Badge label="Mặc định" tone="mint" /> : null}
                      </View>
                      <Text className="font-sans text-xs leading-5 text-mocha">
                        {addr.streetLine}, {addr.ward}
                        {addr.district ? `, ${addr.district}` : ""}, {addr.province}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Nhập địa chỉ giao hàng khác"
                  onPress={() => setUseManualAddress(true)}
                  style={{ minHeight: 36, justifyContent: "center" }}
                >
                  <Text className="font-sans text-xs text-charcoal underline">
                    + Giao đến địa chỉ khác
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                {addresses.length > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Chọn từ sổ địa chỉ đã lưu"
                    onPress={() => setUseManualAddress(false)}
                    style={{ minHeight: 32, justifyContent: "center" }}
                  >
                    <Text className="font-sans text-xs text-mocha underline">
                      ← Chọn từ sổ địa chỉ đã lưu
                    </Text>
                  </Pressable>
                ) : null}
                <LabeledInput
                  label="Tên người nhận *"
                  value={recipientName}
                  onChangeText={setRecipientName}
                  placeholder={profile.fullName}
                />
                <LabeledInput
                  label="Số điện thoại *"
                  value={recipientPhone}
                  onChangeText={setRecipientPhone}
                  keyboardType="phone-pad"
                  placeholder={profile.phone ?? "0901234567"}
                />
                <LabeledInput
                  label="Địa chỉ nhận hàng *"
                  value={shippingAddress}
                  onChangeText={setShippingAddress}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                />
              </View>
            )}
          </View>

          <View style={{ gap: 10 }}>
            <Text className="font-display text-base text-charcoal">
              Phương thức thanh toán
            </Text>

            {[
              {
                key: "COD" as const,
                title: "Thanh toán khi nhận hàng (COD)",
                subtitle: "Kiểm tra hàng trước khi thanh toán",
              },
              {
                key: "SEPAY" as const,
                title: "Chuyển khoản nhanh SePay (QR)",
                subtitle: "Xác nhận tự động tức thì",
              },
            ].map((option) => {
              const active = paymentMethod === option.key;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={option.title}
                  onPress={() => setPaymentMethod(option.key)}
                  style={{
                    borderRadius: 20,
                    borderWidth: active ? 1.5 : 1,
                    borderColor: active ? colors.charcoal : colors.border,
                    backgroundColor: "#FFFFFF",
                    padding: 16,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 9999,
                      borderWidth: 2,
                      borderColor: active ? colors.charcoal : colors.border,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {active ? (
                      <View
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 9999,
                          backgroundColor: colors.charcoal,
                        }}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text className="font-sans text-sm text-charcoal">{option.title}</Text>
                    <Text className="font-sans text-xs text-mocha">{option.subtitle}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <LabeledInput
            label="Ghi chú đơn hàng"
            value={note}
            onChangeText={setNote}
            placeholder="Giao giờ hành chính…"
          />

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

          <DashedDivider verticalMargin={4} />

          <View
            style={{
              backgroundColor: colors.cream,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 8,
            }}
          >
            <View className="flex-row justify-between">
              <Text className="font-sans text-sm text-mocha">
                Tạm tính ({cart.totalQuantity} sản phẩm)
              </Text>
              <Text className="font-sans text-sm text-charcoal">
                {formatVnd(subtotal)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="font-sans text-sm text-mocha">Phí vận chuyển ước tính</Text>
              <Text className="font-sans text-sm text-success">
                {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
              </Text>
            </View>
            <DashedDivider verticalMargin={4} />
            <View className="flex-row items-center justify-between">
              <Text className="font-display text-lg text-charcoal">Tổng thanh toán</Text>
              <Text className="font-display text-xl text-charcoal">
                {formatVnd(totalAmount)}
              </Text>
            </View>
          </View>

          <Button
            label={`Đặt hàng ngay · ${formatVnd(totalAmount)}`}
            fullWidth
            loading={placeOrderMutation.isPending}
            onPress={() => void handlePlaceOrder()}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
