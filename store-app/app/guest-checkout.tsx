import React, { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Button,
  DashedDivider,
  LabeledInput,
  StateView,
  TopBar,
} from "@/components/ui";
import { useGuestCartStore } from "@/features/cart";
import {
  useCheckoutSessionStore,
  usePlaceGuestOrderMutation,
} from "@/features/orders";
import { formatVnd } from "@/lib/format";
import { generateIdempotencyKey } from "@/lib/idempotency";
import type { PaymentMethod } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

export default function GuestCheckoutScreen() {
  const router = useRouter();
  const guestItems = useGuestCartStore((s) => s.items);
  const clearGuestCart = useGuestCartStore((s) => s.clear);
  const placeGuestMutation = usePlaceGuestOrderMutation();
  const setPlacedOrderSession = useCheckoutSessionStore(
    (s) => s.setPlacedOrderSession,
  );

  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [streetLine, setStreetLine] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("SEPAY");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const subtotal = guestItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const shippingFee = subtotal >= 2000000 || subtotal === 0 ? 0 : 30000;
  const totalAmount = subtotal + shippingFee;

  const handlePlaceGuestOrder = async () => {
    setErrorMessage(null);
    setFieldErrors({});

    const nextFields: Record<string, string> = {};
    if (!email.trim() || !email.includes("@")) nextFields.guestEmail = "Email không đúng định dạng.";
    if (phone.trim().length < 8) nextFields.guestPhone = "Số điện thoại tối thiểu 8 ký tự.";
    if (!recipientName.trim()) nextFields.recipientName = "Vui lòng nhập tên người nhận.";
    if (!province.trim()) nextFields.province = "Vui lòng nhập Tỉnh / Thành phố.";
    if (!ward.trim()) nextFields.ward = "Vui lòng nhập Phường / Xã.";
    if (!streetLine.trim()) nextFields.streetLine = "Vui lòng nhập số nhà, tên đường.";
    if (Object.keys(nextFields).length > 0) {
      setFieldErrors(nextFields);
      return;
    }

    const fullAddress = [streetLine.trim(), ward.trim(), district.trim(), province.trim()]
      .filter(Boolean)
      .join(", ");

    try {
      const res = await placeGuestMutation.mutateAsync({
        body: {
          guestEmail: email.trim(),
          guestPhone: phone.trim(),
          recipientName: recipientName.trim(),
          recipientPhone: phone.trim(),
          shippingAddress: fullAddress,
          paymentMethod,
          note: note.trim() ? note.trim() : null,
          items: guestItems.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        },
        idempotencyKey: idempotencyKeyRef.current,
      });

      clearGuestCart();
      setPlacedOrderSession({
        order: res.order,
        payment: res.payment,
        guestContact: email.trim(),
      });
      idempotencyKeyRef.current = generateIdempotencyKey();

      if (res.payment.requiresRedirect) {
        router.replace("/sepay-payment");
      } else {
        router.replace("/order-success");
      }
    } catch (error) {
      if (isApiError(error)) {
        setErrorMessage(error.detail);
        const apiFields: Record<string, string> = {};
        if (error.field) apiFields[error.field] = error.detail;
        if (error.errors) Object.assign(apiFields, error.errors);
        setFieldErrors(apiFields);
      } else {
        setErrorMessage("Không thể đặt hàng. Vui lòng kiểm tra kết nối và thử lại.");
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="Đặt hàng nhanh (Khách)" leftMode="back" />

      {guestItems.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Giỏ hàng đang trống"
            message="Hãy thêm sản phẩm vào giỏ trước khi đặt hàng."
            actionLabel="Khám phá cửa hàng"
            onAction={() => router.replace("/")}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 14 }}
        >
          <View
            style={{
              backgroundColor: colors.cream,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 14,
            }}
          >
            <Text className="font-sans text-xs leading-5 text-charcoal">
              Bạn có thể đặt ngay không cần đăng nhập; đơn hàng sẽ tự động gộp nếu bạn đăng ký tài khoản cùng email này.
            </Text>
          </View>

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
              label="Email nhận xác nhận *"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="email@example.com"
              error={fieldErrors.guestEmail}
            />
            <LabeledInput
              label="Số điện thoại *"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="0901234567"
              error={fieldErrors.guestPhone}
            />
            <LabeledInput
              label="Họ và tên người nhận *"
              value={recipientName}
              onChangeText={setRecipientName}
              placeholder="Nguyễn Thảo Vy"
              error={fieldErrors.recipientName}
            />
            <LabeledInput
              label="Tỉnh / Thành phố *"
              value={province}
              onChangeText={setProvince}
              placeholder="TP. Hồ Chí Minh"
              error={fieldErrors.province}
            />
            <View className="flex-row gap-3">
              <View style={{ flex: 1 }}>
                <LabeledInput
                  label="Quận / Huyện"
                  value={district}
                  onChangeText={setDistrict}
                  placeholder="Quận 1"
                />
              </View>
              <View style={{ flex: 1 }}>
                <LabeledInput
                  label="Phường / Xã *"
                  value={ward}
                  onChangeText={setWard}
                  placeholder="Bến Nghé"
                  error={fieldErrors.ward}
                />
              </View>
            </View>
            <LabeledInput
              label="Số nhà, tên đường *"
              value={streetLine}
              onChangeText={setStreetLine}
              placeholder="12 Nguyễn Huệ"
              error={fieldErrors.streetLine ?? fieldErrors.shippingAddress}
            />
            <LabeledInput
              label="Ghi chú"
              value={note}
              onChangeText={setNote}
              placeholder="Giao giờ hành chính…"
            />
          </View>

          <View style={{ gap: 10 }}>
            <Text className="font-display text-base text-charcoal">
              Phương thức thanh toán
            </Text>
            {(["COD", "SEPAY"] as const).map((method) => {
              const active = paymentMethod === method;
              return (
                <Pressable
                  key={method}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => setPaymentMethod(method)}
                  style={{
                    borderRadius: 20,
                    borderWidth: active ? 1.5 : 1,
                    borderColor: active ? colors.charcoal : colors.border,
                    backgroundColor: "#FFFFFF",
                    padding: 14,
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
                  <Text className="font-sans text-sm text-charcoal">
                    {method === "COD"
                      ? "Thanh toán khi nhận hàng (COD)"
                      : "Chuyển khoản nhanh SePay (QR)"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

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
              <Text className="font-sans text-xs text-danger">{errorMessage}</Text>
            </View>
          ) : null}

          <DashedDivider verticalMargin={4} />

          <View className="flex-row items-center justify-between px-1">
            <Text className="font-sans text-sm text-mocha">
              Tổng cộng · {shippingFee === 0 ? "Miễn phí vận chuyển" : `Phí ship ${formatVnd(shippingFee)}`}
            </Text>
            <Text className="font-display text-xl text-charcoal">
              {formatVnd(totalAmount)}
            </Text>
          </View>

          <Button
            label={`Hoàn tất đặt hàng · ${formatVnd(totalAmount)}`}
            fullWidth
            loading={placeGuestMutation.isPending}
            onPress={() => void handlePlaceGuestOrder()}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
